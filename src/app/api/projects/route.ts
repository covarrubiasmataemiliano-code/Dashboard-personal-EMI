import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ProjectSchema } from '@/lib/validations'
import { revalidatePath } from 'next/cache'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const projects = await db.project.findMany({
      where: status ? { status } : undefined,
      include: { milestones: { orderBy: { order: 'asc' } }, hours: true, _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(projects)
  } catch {
    return NextResponse.json({ error: 'Error fetching projects' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = ProjectSchema.parse(body)
    const project = await db.project.create({
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        deadline: data.deadline ? new Date(data.deadline) : undefined,
      },
    })
    revalidatePath('/proyectos')
    revalidatePath('/')
    return NextResponse.json(project, { status: 201 })
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'errors' in e) return NextResponse.json({ error: e }, { status: 400 })
    return NextResponse.json({ error: 'Error creating project' }, { status: 500 })
  }
}
