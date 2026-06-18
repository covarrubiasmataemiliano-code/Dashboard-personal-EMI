import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { PersonalTransactionSchema } from '@/lib/validations'

export async function GET() {
  try {
    const [transactions, settings] = await Promise.all([
      db.personalTransaction.findMany({ orderBy: { date: 'desc' } }),
      db.settings.findUnique({ where: { id: 'settings' } }),
    ])
    const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const balance = (settings?.personalInitialBalance ?? 0) + income - expense
    return NextResponse.json({ transactions, balance, income, expense, initialBalance: settings?.personalInitialBalance ?? 0 })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = PersonalTransactionSchema.parse(body)
    const tx = await db.personalTransaction.create({
      data: { ...data, date: data.date ? new Date(data.date) : new Date() },
    })
    return NextResponse.json(tx, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}
