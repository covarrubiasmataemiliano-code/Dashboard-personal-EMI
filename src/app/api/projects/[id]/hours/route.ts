import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ProjectHourSchema } from '@/lib/validations'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const hours = await db.projectHour.findMany({
      where: { projectId: params.id },
      orderBy: { date: 'desc' },
    })
    const total = hours.reduce((s, h) => s + h.hours, 0)
    return NextResponse.json({ hours, total })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const data = ProjectHourSchema.parse(body)
    const hour = await db.projectHour.create({
      data: { ...data, projectId: params.id, date: data.date ? new Date(data.date) : new Date() },
    })
    return NextResponse.json(hour, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { hourId } = await req.json()
    await db.projectHour.delete({ where: { id: hourId, projectId: params.id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}
