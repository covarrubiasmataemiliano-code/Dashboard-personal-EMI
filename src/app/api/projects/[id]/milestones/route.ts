import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { MilestoneSchema } from '@/lib/validations'
import { revalidatePath } from 'next/cache'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const milestones = await db.milestone.findMany({
      where: { projectId: params.id },
      orderBy: { order: 'asc' },
    })
    return NextResponse.json(milestones)
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const data = MilestoneSchema.parse(body)
    const milestone = await db.milestone.create({
      data: { ...data, projectId: params.id, dueDate: data.dueDate ? new Date(data.dueDate) : undefined },
    })
    return NextResponse.json(milestone, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const { milestoneId, ...data } = body
    const milestone = await db.milestone.update({
      where: { id: milestoneId, projectId: params.id },
      data: { ...data, dueDate: data.dueDate ? new Date(data.dueDate) : undefined },
    })
    return NextResponse.json(milestone)
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { milestoneId } = await req.json()
    await db.milestone.delete({ where: { id: milestoneId, projectId: params.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const milestones = body.milestones as { id?: string; title?: string; completed?: boolean; dueDate?: string }[]

    if (!Array.isArray(milestones)) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 })
    }

    await db.$transaction(async (tx) => {
      // 1. Get existing milestones
      const existing = await tx.milestone.findMany({
        where: { projectId: params.id },
      })

      const existingIds = existing.map((m) => m.id)
      const incomingIds = milestones
        .map((m) => m.id)
        .filter((id): id is string => !!id && !id.startsWith('temp-'))

      // 2. Delete those that are not in the incoming list
      const toDelete = existingIds.filter((id) => !incomingIds.includes(id))
      if (toDelete.length > 0) {
        await tx.milestone.deleteMany({
          where: { id: { in: toDelete }, projectId: params.id },
        })
      }

      // 3. Create or update incoming milestones
      for (let i = 0; i < milestones.length; i++) {
        const m = milestones[i]
        const orderValue = i + 1

        if (!m.id || m.id.startsWith('temp-')) {
          // Create new milestone
          await tx.milestone.create({
            data: {
              projectId: params.id,
              title: m.title || 'Paso sin título',
              completed: !!m.completed,
              dueDate: m.dueDate ? new Date(m.dueDate) : null,
              order: orderValue,
            },
          })
        } else {
          // Update existing milestone
          await tx.milestone.update({
            where: { id: m.id, projectId: params.id },
            data: {
              title: m.title,
              completed: !!m.completed,
              dueDate: m.dueDate ? new Date(m.dueDate) : null,
              order: orderValue,
            },
          })
        }
      }

      // 4. Calculate progress based on milestones and update the Project
      const finalMilestones = await tx.milestone.findMany({
        where: { projectId: params.id },
      })
      const total = finalMilestones.length
      const completed = finalMilestones.filter((m) => m.completed).length
      const progress = total > 0 ? Math.round((completed / total) * 100) : 0

      await tx.project.update({
        where: { id: params.id },
        data: { progress },
      })
    })

    revalidatePath('/proyectos')
    revalidatePath('/')
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al guardar el plan de trabajo' }, { status: 500 })
  }
}

