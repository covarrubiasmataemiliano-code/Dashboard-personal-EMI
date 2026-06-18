import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { DailyRoutineSchema } from '@/lib/validations'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const dateParam = searchParams.get('date')

    if (dateParam) {
      // Normalizar la fecha de consulta de forma independiente de la zona horaria local
      const [year, month, day] = dateParam.split('-').map(Number)
      const dateKey = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0))

      // Buscar rango de 3 días para filtrar de manera eficiente y segura en memoria
      const dateMin = new Date(dateKey)
      dateMin.setDate(dateMin.getDate() - 1)
      const dateMax = new Date(dateKey)
      dateMax.setDate(dateMax.getDate() + 1)

      const [routine, projectHours] = await Promise.all([
        db.dailyRoutine.findUnique({
          where: { date: dateKey },
        }),
        db.projectHour.findMany({
          where: {
            date: {
              gte: dateMin,
              lte: dateMax,
            },
          },
          include: {
            project: {
              select: { name: true }
            }
          }
        })
      ])

      // Filtrar exactamente en memoria por la fecha en formato YYYY-MM-DD
      const hoursOfToday = projectHours.filter(
        h => new Date(h.date).toISOString().split('T')[0] === dateParam
      )

      const stratumHours = hoursOfToday
        .filter(h => h.project.name.toLowerCase().includes('stratum'))
        .reduce((sum, h) => sum + h.hours, 0)
      const segurosHours = hoursOfToday
        .filter(h => h.project.name.toLowerCase().includes('seguros'))
        .reduce((sum, h) => sum + h.hours, 0)

      return NextResponse.json({
        routine,
        projectHours: {
          stratum: stratumHours,
          seguros: segurosHours,
          total: stratumHours + segurosHours
        }
      })
    }

    const range = searchParams.get('range')
    let days = parseInt(searchParams.get('days') ?? '30')
    if (range === 'semana') days = 7
    else if (range === 'mes') days = 30
    else if (range === 'año') days = 365

    const since = new Date()
    since.setDate(since.getDate() - days)
    since.setHours(0, 0, 0, 0)

    const routines = await db.dailyRoutine.findMany({
      where: { date: { gte: since } },
      orderBy: { date: 'desc' },
    })
    return NextResponse.json(routines)
  } catch (error) {
    console.error('Error fetching routine(s):', error)
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = DailyRoutineSchema.parse(body)
    
    // Normalizar la fecha de forma independiente de la zona horaria local
    const [year, month, day] = data.date.split('-').map(Number)
    const dateKey = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0))

    const updateData = {
      ...data,
      date: dateKey,
      wakeUpTime: data.wakeUpTime ? new Date(data.wakeUpTime) : null,
      sleepTime: data.sleepTime ? new Date(data.sleepTime) : null,
    }

    const routine = await db.dailyRoutine.upsert({
      where: { date: dateKey },
      update: updateData,
      create: updateData,
    })
    return NextResponse.json(routine)
  } catch (error) {
    console.error('Error saving routine:', error)
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}
