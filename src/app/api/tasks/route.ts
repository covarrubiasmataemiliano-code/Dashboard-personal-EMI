import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { TaskSchema } from '@/lib/validations'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const view = searchParams.get('view')
    const projectId = searchParams.get('projectId')

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const nextWeek = new Date(today)
    nextWeek.setDate(nextWeek.getDate() + 7)

    const where: Record<string, unknown> = {}
    if (projectId) where.projectId = projectId
    if (view === 'today') where.dueDate = { gte: today, lt: tomorrow }
    if (view === 'week') where.dueDate = { gte: today, lt: nextWeek }
    if (view === 'inbox') where.dueDate = null

    const tasks = await db.task.findMany({
      where,
      include: { project: { select: { id: true, name: true } } },
      orderBy: [{ completed: 'asc' }, { order: 'asc' }, { createdAt: 'desc' }],
    })
    return NextResponse.json(tasks)
  } catch {
    return NextResponse.json({ error: 'Error fetching tasks' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = TaskSchema.parse(body)
    const task = await db.task.create({
      data: { ...data, dueDate: data.dueDate ? new Date(data.dueDate) : undefined },
      include: { project: { select: { id: true, name: true } } },
    })
    return NextResponse.json(task, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error creating task' }, { status: 500 })
  }
}
