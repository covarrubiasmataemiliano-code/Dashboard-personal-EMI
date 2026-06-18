import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const range = searchParams.get('range') ?? 'dia' // 'dia' | 'semana' | 'mes' | 'año'

    let daysLimit = 7
    if (range === 'semana') daysLimit = 28
    else if (range === 'mes') daysLimit = 90 // 3 meses
    else if (range === 'año') daysLimit = 365 // 1 año

    const since = new Date()
    since.setDate(since.getDate() - daysLimit)
    since.setHours(0, 0, 0, 0)

    // Obtener rutinas y horas de proyecto
    const [routines, projectHours] = await Promise.all([
      db.dailyRoutine.findMany({
        where: { date: { gte: since } },
        orderBy: { date: 'asc' },
      }),
      db.projectHour.findMany({
        where: { date: { gte: since } },
        include: {
          project: {
            select: { name: true }
          }
        }
      })
    ])

    // Lógica de ayuda para calcular hábitos completados hoy (de 6 posibles)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const getHabitsCount = (r: any) => {
      let count = 0
      if (r.exercised) count++
      if (r.readOrLearned) count++
      if (r.reviewedFinances) count++
      if (r.ateClean) count++
      if (r.noSocialMedia) count++
      
      if (r.wakeUpTime) {
        const wakeDate = new Date(r.wakeUpTime)
        const hour = wakeDate.getHours() + wakeDate.getMinutes() / 60
        if (hour < 7) count++
      }
      return count
    }

    const getWakeHourDecimal = (wakeUpTime: Date | null) => {
      if (!wakeUpTime) return null
      const date = new Date(wakeUpTime)
      return date.getHours() + date.getMinutes() / 60
    }

    // Si es "dia", devolvemos cada día individualmente del calendario
    if (range === 'dia') {
      const stats = []
      for (let i = daysLimit - 1; i >= 0; i--) {
        const targetDate = new Date()
        targetDate.setDate(targetDate.getDate() - i)
        const dateStr = targetDate.toISOString().split('T')[0]

        // Buscar rutina para ese día
        const r = routines.find(x => new Date(x.date).toISOString().split('T')[0] === dateStr)

        // Buscar horas del día
        const hoursOfToday = projectHours.filter(h => new Date(h.date).toISOString().split('T')[0] === dateStr)
        const stratumHours = hoursOfToday
          .filter(h => h.project.name.toLowerCase().includes('stratum'))
          .reduce((sum, h) => sum + h.hours, 0)
        const segurosHours = hoursOfToday
          .filter(h => h.project.name.toLowerCase().includes('seguros'))
          .reduce((sum, h) => sum + h.hours, 0)

        const wakeHour = r ? getWakeHourDecimal(r.wakeUpTime) : null
        const habitsCount = r ? getHabitsCount(r) : 0
        const sleepHours = r ? (r.sleepHours ?? 0) : 0
        const energy = r ? (r.energyLevel ?? 0) : 0
        const habitsPercent = r ? Math.round((habitsCount / 6) * 100) : 0

        stats.push({
          label: targetDate.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' }),
          dateStr,
          wakeHour,
          sleepHours,
          energy,
          habitsPercent,
          stratumHours,
          segurosHours
        })
      }
      return NextResponse.json(stats)
    }

    // Agrupar
    const statsMap: Record<string, {
      wakeHours: number[]
      sleepHoursList: number[]
      energyList: number[]
      habitsPercents: number[]
      stratumHours: number
      segurosHours: number
    }> = {}

    const getGroupLabel = (date: Date) => {
      if (range === 'semana') {
        const d = new Date(date)
        const oneJan = new Date(d.getFullYear(), 0, 1)
        const numberOfDays = Math.floor((d.getTime() - oneJan.getTime()) / (24 * 60 * 60 * 1000))
        const weekNumber = Math.ceil((d.getDay() + 1 + numberOfDays) / 7)
        return `Sem. ${weekNumber}`
      } else if (range === 'mes') {
        return date.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' })
      } else {
        return date.toLocaleDateString('es-MX', { year: 'numeric' })
      }
    }

    routines.forEach(r => {
      const label = getGroupLabel(new Date(r.date))
      if (!statsMap[label]) {
        statsMap[label] = {
          wakeHours: [],
          sleepHoursList: [],
          energyList: [],
          habitsPercents: [],
          stratumHours: 0,
          segurosHours: 0
        }
      }

      const wake = getWakeHourDecimal(r.wakeUpTime)
      if (wake !== null) statsMap[label].wakeHours.push(wake)
      if (r.sleepHours !== null) statsMap[label].sleepHoursList.push(r.sleepHours)
      if (r.energyLevel !== null) statsMap[label].energyList.push(r.energyLevel)
      
      const habitsCount = getHabitsCount(r)
      statsMap[label].habitsPercents.push(Math.round((habitsCount / 6) * 100))
    })

    projectHours.forEach(h => {
      const label = getGroupLabel(new Date(h.date))
      if (statsMap[label]) {
        if (h.project.name.toLowerCase().includes('stratum')) {
          statsMap[label].stratumHours += h.hours
        } else if (h.project.name.toLowerCase().includes('seguros')) {
          statsMap[label].segurosHours += h.hours
        }
      }
    })

    const aggregatedStats = Object.entries(statsMap).map(([label, data]) => {
      const avg = (arr: number[]) => arr.length > 0 ? arr.reduce((sum, v) => sum + v, 0) / arr.length : 0;
      return {
        label,
        wakeHour: data.wakeHours.length > 0 ? avg(data.wakeHours) : null,
        sleepHours: avg(data.sleepHoursList),
        energy: avg(data.energyList),
        habitsPercent: Math.round(avg(data.habitsPercents)),
        stratumHours: data.stratumHours,
        segurosHours: data.segurosHours
      }
    })

    return NextResponse.json(aggregatedStats)
  } catch (error) {
    console.error('Error generating stats:', error)
    return NextResponse.json({ error: 'Error calculating statistics' }, { status: 500 })
  }
}
