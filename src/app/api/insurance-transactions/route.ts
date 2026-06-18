import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'

const InsuranceTransactionSchema = z.object({
  amount: z.number().positive(),
  description: z.string().min(1),
  category: z.string().min(1),
  date: z.string().optional(),
  contactId: z.string().optional(),
  policyNumber: z.string().optional(),
  notes: z.string().optional(),
})

const DEFAULT_PAGE_SIZE = 50

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const take = Math.min(200, parseInt(searchParams.get('take') ?? String(DEFAULT_PAGE_SIZE)))
    const skip = (page - 1) * take

    const [transactions, total] = await Promise.all([
      db.insuranceTransaction.findMany({
        take,
        skip,
        orderBy: { date: 'desc' },
      }),
      db.insuranceTransaction.count(),
    ])

    // Aggregates across ALL records
    const totalIncomeAgg = await db.insuranceTransaction.aggregate({
      _sum: { amount: true },
    })
    const totalIncome = totalIncomeAgg._sum.amount ?? 0

    // Category breakdown across ALL records (not just this page)
    const allForCategory = await db.insuranceTransaction.findMany({
      select: { category: true, amount: true },
    })
    const byCategory = allForCategory.reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + t.amount
      return acc
    }, {})

    return NextResponse.json({
      transactions,
      pagination: { page, take, total, pages: Math.ceil(total / take) },
      totalIncome,
      byCategory,
    })
  } catch {
    return NextResponse.json({ error: 'Error fetching insurance transactions' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = InsuranceTransactionSchema.parse(body)
    const tx = await db.insuranceTransaction.create({
      data: { ...data, date: data.date ? new Date(data.date) : new Date() },
    })
    return NextResponse.json(tx, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Error creating insurance transaction' }, { status: 500 })
  }
}
