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

export async function GET() {
  try {
    const transactions = await db.insuranceTransaction.findMany({
      orderBy: { date: 'desc' },
    })
    const totalIncome = transactions.reduce((s, t) => s + t.amount, 0)
    const byCategory = transactions.reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + t.amount
      return acc
    }, {})
    return NextResponse.json({ transactions, totalIncome, byCategory })
  } catch {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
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
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}
