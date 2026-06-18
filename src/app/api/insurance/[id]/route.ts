import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { InsuranceUpdateSchema } from '@/lib/validations'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const data = InsuranceUpdateSchema.parse(body)
    const contact = await db.insuranceContact.update({
      where: { id: params.id },
      data: {
        ...data,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined,
        closedAt: data.status === 'closed' ? new Date() : undefined,
      },
    })
    return NextResponse.json(contact)
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await db.insuranceContact.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}
