import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { TaskUpdateSchema } from '@/lib/validations'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const data = TaskUpdateSchema.parse(body)
    const task = await db.task.update({
      where: { id: params.id },
      data: { ...data, dueDate: data.dueDate ? new Date(data.dueDate) : undefined },
      include: { project: { select: { id: true, name: true } } },
    })
    return NextResponse.json(task)
  } catch {
    return NextResponse.json({ error: 'Error updating task' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await db.task.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Error deleting task' }, { status: 500 })
  }
}
