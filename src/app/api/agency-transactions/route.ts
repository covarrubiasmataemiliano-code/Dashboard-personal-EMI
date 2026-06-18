import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { AgencyTransactionSchema } from '@/lib/validations'

const DEFAULT_PAGE_SIZE = 50

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const take = Math.min(200, parseInt(searchParams.get('take') ?? String(DEFAULT_PAGE_SIZE)))
    const skip = (page - 1) * take

    const [transactions, total] = await Promise.all([
      db.agencyTransaction.findMany({
        take,
        skip,
        include: { project: { select: { id: true, name: true } } },
        orderBy: { date: 'desc' },
      }),
      db.agencyTransaction.count(),
    ])

    // Aggregates across ALL records
    const [incomeAgg, pendingAgg, expensesAgg] = await Promise.all([
      db.agencyTransaction.aggregate({
        _sum: { amount: true },
        where: { type: 'income', isPending: false },
      }),
      db.agencyTransaction.aggregate({
        _sum: { amount: true },
        where: { type: 'income', isPending: true },
      }),
      db.agencyTransaction.aggregate({
        _sum: { amount: true },
        where: { type: 'expense' },
      }),
    ])

    const income = incomeAgg._sum.amount ?? 0
    const pending = pendingAgg._sum.amount ?? 0
    const expenses = expensesAgg._sum.amount ?? 0
    const total_income = income + pending

    return NextResponse.json({
      transactions,
      pagination: { page, take, total, pages: Math.ceil(total / take) },
      total: total_income,
      income,
      pending,
      expenses,
    })
  } catch {
    return NextResponse.json({ error: 'Error fetching agency transactions' }, { status: 500 })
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
    return NextResponse.json({ error: 'Error creating agency transaction' }, { status: 500 })
  }
}
