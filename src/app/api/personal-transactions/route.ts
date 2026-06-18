import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { PersonalTransactionSchema } from '@/lib/validations'

const DEFAULT_PAGE_SIZE = 50

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const take = Math.min(200, parseInt(searchParams.get('take') ?? String(DEFAULT_PAGE_SIZE)))
    const skip = (page - 1) * take

    const [transactions, total, settings] = await Promise.all([
      db.personalTransaction.findMany({
        take,
        skip,
        orderBy: { date: 'desc' },
      }),
      db.personalTransaction.count(),
      db.settings.findUnique({ where: { id: 'settings' } }),
    ])

    // Aggregates over ALL records (not just this page)
    const [incomeAgg, expenseAgg] = await Promise.all([
      db.personalTransaction.aggregate({ _sum: { amount: true }, where: { type: 'income' } }),
      db.personalTransaction.aggregate({ _sum: { amount: true }, where: { type: 'expense' } }),
    ])
    const income = incomeAgg._sum.amount ?? 0
    const expense = expenseAgg._sum.amount ?? 0
    const balance = (settings?.personalInitialBalance ?? 0) + income - expense

    return NextResponse.json({
      transactions,
      pagination: { page, take, total, pages: Math.ceil(total / take) },
      balance,
      income,
      expense,
      initialBalance: settings?.personalInitialBalance ?? 0,
    })
  } catch {
    return NextResponse.json({ error: 'Error fetching personal transactions' }, { status: 500 })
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
    return NextResponse.json({ error: 'Error creating transaction' }, { status: 500 })
  }
}
