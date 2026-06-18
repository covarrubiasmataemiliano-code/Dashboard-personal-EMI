import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ProjectSchema } from '@/lib/validations'
import { revalidatePath } from 'next/cache'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const project = await db.project.findUnique({
      where: { id: params.id },
      include: {
        milestones: { orderBy: { order: 'asc' } },
        team: true,
        documents: { orderBy: { createdAt: 'desc' } },
        hours: { orderBy: { date: 'desc' } },
        tasks: { orderBy: { order: 'asc' } },
        agencyTransactions: { orderBy: { date: 'desc' } },
      },
    })
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(project)
  } catch {
    return NextResponse.json({ error: 'Error fetching project' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const data = ProjectSchema.partial().parse(body)
    const project = await db.project.update({
      where: { id: params.id },
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        deadline: data.deadline ? new Date(data.deadline) : undefined,
      },
    })
    revalidatePath('/proyectos')
    revalidatePath('/')
    return NextResponse.json(project)
  } catch {
    return NextResponse.json({ error: 'Error updating project' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await db.$transaction(async (tx) => {
      // 1. Delete all tasks associated with this project
      await tx.task.deleteMany({
        where: { projectId: params.id },
      })

      // 2. Disassociate all agency transactions
      await tx.agencyTransaction.updateMany({
        where: { projectId: params.id },
        data: { projectId: null },
      })

      // 3. Delete the project (cascades milestones, team, documents, hours)
      await tx.project.delete({
        where: { id: params.id },
      })
    })
    revalidatePath('/proyectos')
    revalidatePath('/')
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Error deleting project:', error)
    return NextResponse.json({ error: 'Error deleting project' }, { status: 500 })
  }
}
