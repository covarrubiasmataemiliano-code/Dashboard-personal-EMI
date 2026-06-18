import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const [projects, tasks, agencyTx, personalTx, settings, insurance, routine] = await Promise.all([
      db.project.findMany({ where: { status: { not: 'completed' } } }),
      db.task.findMany({ where: { completed: false } }),
      db.agencyTransaction.findMany(),
      db.personalTransaction.findMany(),
      db.settings.findUnique({ where: { id: 'settings' } }),
      db.insuranceContact.findMany({ where: { status: 'closed' } }),
      db.dailyRoutine.findFirst({ orderBy: { date: 'desc' } }),
    ])

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayTasks = tasks.filter((t) => {
      if (!t.dueDate) return false
      const d = new Date(t.dueDate)
      return d >= today && d < tomorrow
    })

    const totalRevenue = agencyTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const totalPaid = agencyTx.filter((t) => t.type === 'income' && !t.isPending).reduce((s, t) => s + t.amount, 0)
    const totalPending = agencyTx.filter((t) => t.type === 'income' && t.isPending).reduce((s, t) => s + t.amount, 0)

    const personalIncome = personalTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const personalExpense = personalTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const personalBalance = (settings?.personalInitialBalance ?? 0) + personalIncome - personalExpense

    return NextResponse.json({
      activeProjects: projects.length,
      todayTasks: todayTasks.length,
      pendingTasks: tasks.length,
      personalBalance,
      totalRevenue,
      totalPaid,
      totalPending,
      insuranceClosed: insurance.length,
      lastRoutine: routine,
    })
  } catch {
    return NextResponse.json({ error: 'Error fetching dashboard data' }, { status: 500 })
  }
}
