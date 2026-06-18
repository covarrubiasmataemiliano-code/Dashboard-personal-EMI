import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { AgencyTransactionSchema } from '@/lib/validations'

export async function GET() {
  try {
    const transactions = await db.agencyTransaction.findMany({
      include: { project: { select: { id: true, name: true } } },
      orderBy: { date: 'desc' },
    })
    const income = transactions.filter((t) => t.type === 'income' && !t.isPending).reduce((s, t) => s + t.amount, 0)
    const pending = transactions.filter((t) => t.type === 'income' && t.isPending).reduce((s, t) => s + t.amount, 0)
    const total = income + pending
    const expenses = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return NextResponse.json({ transactions, total, income, pending, expenses })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = AgencyTransactionSchema.parse(body)
    const tx = await db.agencyTransaction.create({
      data: { ...data, date: data.date ? new Date(data.date) : new Date() },
      include: { project: { select: { id: true, name: true } } },
    })
    return NextResponse.json(tx, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}
