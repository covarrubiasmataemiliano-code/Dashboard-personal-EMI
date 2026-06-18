export const dynamic = 'force-dynamic'

import { db } from '@/lib/db'
import { Header } from '@/components/layout/Header'
import DashboardClient from '@/components/dashboard/DashboardClient'

async function getDashboardData() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [projects, tasks, agencyTx, personalTx, settings, insurance] = await Promise.all([
    db.project.findMany({ 
      where: { status: { not: 'completed' } }, 
      include: { milestones: true }, 
      orderBy: { updatedAt: 'desc' }, 
      take: 5 
    }),
    db.task.findMany({ 
      where: { completed: false }, 
      include: { project: { select: { name: true } } }, 
      orderBy: [{ createdAt: 'desc' }], 
      take: 6 
    }),
    db.agencyTransaction.findMany(),
    db.personalTransaction.findMany(),
    db.settings.findUnique({ where: { id: 'settings' } }),
    db.insuranceContact.findMany(),
  ])

  const todayTasks = tasks.filter((t) => {
    if (!t.dueDate) return false
    const d = new Date(t.dueDate)
    return d >= today && d < tomorrow
  })

  const totalPaid = agencyTx.filter((t) => t.type === 'income' && !t.isPending).reduce((s, t) => s + t.amount, 0)
  const totalPending = agencyTx.filter((t) => t.type === 'income' && t.isPending).reduce((s, t) => s + t.amount, 0)

  const personalIncome = personalTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const personalExpense = personalTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const personalBalance = (settings?.personalInitialBalance ?? 0) + personalIncome - personalExpense

  const insuranceClosed = insurance.filter((c) => c.status === 'closed').length

  return { projects, tasks, todayTasks, totalPaid, totalPending, personalBalance, insuranceClosed }
}

export default async function Home() {
  const { projects, tasks, todayTasks, totalPaid, totalPending, personalBalance, insuranceClosed } =
    await getDashboardData()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="min-h-screen bg-background relative overflow-hidden animate-grid-bg">
      <Header title={`${greeting}, Emiliano`} subtitle="Stratum Company IA · Seguros Monterrey" />
      <DashboardClient 
        projects={projects}
        tasks={tasks}
        todayTasks={todayTasks}
        totalPaid={totalPaid}
        totalPending={totalPending}
        personalBalance={personalBalance}
        insuranceClosed={insuranceClosed}
        greeting={greeting}
      />
    </div>
  )
}
