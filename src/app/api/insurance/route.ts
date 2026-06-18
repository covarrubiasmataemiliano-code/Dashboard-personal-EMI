import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { InsuranceContactSchema } from '@/lib/validations'

export async function GET() {
  try {
    const contacts = await db.insuranceContact.findMany({ orderBy: { createdAt: 'desc' } })
    const closed = contacts.filter((c) => c.status === 'closed').length
    const pipeline = contacts.filter((c) => c.status !== 'closed').length
    const commissions = contacts
      .filter((c) => c.status === 'closed' && c.potentialCommission)
      .reduce((s, c) => s + (c.potentialCommission ?? 0), 0)
    const totalPremium = contacts
      .filter((c) => c.status === 'closed' && c.premium)
      .reduce((s, c) => s + (c.premium ?? 0), 0)
    const totalMeetings = contacts.reduce((s, c) => s + (c.meetingsCount ?? 0), 0)
    const conversionRate = contacts.length > 0 ? Math.round((closed / contacts.length) * 100) : 0
    return NextResponse.json({ contacts, closed, pipeline, commissions, totalPremium, totalMeetings, conversionRate })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = InsuranceContactSchema.parse(body)
    const contact = await db.insuranceContact.create({
      data: { ...data, followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined },
    })
    return NextResponse.json(contact, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}
