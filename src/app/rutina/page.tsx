'use client'
import { useState, useEffect } from 'react'
import { motion, type Variants } from 'framer-motion'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Moon, Droplet, Coffee, Calendar, Sparkles, Flame, Clock,
  CheckCircle2, ChevronLeft, ChevronRight, Save,
} from 'lucide-react'

interface Routine {
  id: string; date: string; focusSessions: number; focusMinutes: number
  sleepHours: number | null; sleepQuality: number | null; energyLevel: number | null
  mood: number | null; exercised: boolean; readOrLearned: boolean
  reviewedFinances: boolean; dayNote: string | null; mainWin: string | null
  wakeUpTime: string | null; sleepTime: string | null; waterLiters: number
  ateClean: boolean; noSocialMedia: boolean; intention: string | null
}

const todayStr = new Date().toISOString().split('T')[0]

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 90, damping: 18 } },
}

const RatingDots = ({ value, onChange, max = 5 }: { value: number; onChange: (v: number) => void; max?: number }) => (
  <div className="flex gap-2">
    {Array.from({ length: max }, (_, i) => (
      <button
        key={i} onClick={() => onChange(i + 1)} type="button"
        className={`h-7 w-7 rounded-full border-2 transition-all duration-200 ${
          i < value
            ? 'bg-indigo-500 border-indigo-500 scale-110 shadow-md shadow-indigo-500/30'
            : 'border-white/15 hover:border-indigo-500/50 bg-white/3'
        }`}
      />
    ))}
  </div>
)

const dateToTimeString = (dateStr: string | null | undefined) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function RutinaPage() {
  const [saving, setSaving] = useState(false)
  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [selectedDayHours, setSelectedDayHours] = useState({ stratum: 0, seguros: 0, total: 0 })
  const [routines, setRoutines] = useState<Routine[]>([])

  const [form, setForm] = useState({
    date: todayStr, focusSessions: 0, focusMinutes: 0,
    sleepHours: 0, sleepQuality: 0, energyLevel: 0, mood: 0,
    exercised: false, readOrLearned: false, reviewedFinances: false,
    dayNote: '', mainWin: '', wakeUpTime: '', sleepTime: '',
    waterLiters: 0, ateClean: false, noSocialMedia: false, intention: '',
  })

  const loadRoutinesList = async () => {
    try { const res = await fetch('/api/routine?days=90'); setRoutines(await res.json()) } catch {}
  }

  const loadDayData = async (dateStr: string) => {
    try {
      const res = await fetch(`/api/routine?date=${dateStr}`)
      const data = await res.json()
      if (data.routine) {
        const r = data.routine
        setForm({
          date: dateStr, focusSessions: r.focusSessions, focusMinutes: r.focusMinutes,
          sleepHours: r.sleepHours ?? 0, sleepQuality: r.sleepQuality ?? 0,
          energyLevel: r.energyLevel ?? 0, mood: r.mood ?? 0,
          exercised: r.exercised, readOrLearned: r.readOrLearned, reviewedFinances: r.reviewedFinances,
          dayNote: r.dayNote ?? '', mainWin: r.mainWin ?? '',
          wakeUpTime: dateToTimeString(r.wakeUpTime), sleepTime: dateToTimeString(r.sleepTime),
          waterLiters: r.waterLiters ?? 0, ateClean: r.ateClean, noSocialMedia: r.noSocialMedia,
          intention: r.intention ?? '',
        })
      } else {
        setForm({
          date: dateStr, focusSessions: 0, focusMinutes: 0, sleepHours: 0,
          sleepQuality: 0, energyLevel: 0, mood: 0, exercised: false,
          readOrLearned: false, reviewedFinances: false, dayNote: '', mainWin: '',
          wakeUpTime: '', sleepTime: '', waterLiters: 0, ateClean: false,
          noSocialMedia: false, intention: '',
        })
      }
      setSelectedDayHours(data.projectHours ?? { stratum: 0, seguros: 0, total: 0 })
    } catch {}
  }

  useEffect(() => { loadRoutinesList() }, [])
  useEffect(() => { loadDayData(selectedDate) }, [selectedDate])

  const save = async () => {
    setSaving(true)
    try {
      const convertTimeToIso = (timeStr: string) => {
        if (!timeStr) return null
        const [h, m] = timeStr.split(':')
        const [year, month, day] = selectedDate.split('-').map(Number)
        return new Date(year, month - 1, day, parseInt(h), parseInt(m), 0, 0).toISOString()
      }
      await fetch('/api/routine', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, date: selectedDate, wakeUpTime: convertTimeToIso(form.wakeUpTime), sleepTime: convertTimeToIso(form.sleepTime) }),
      })
      await loadRoutinesList(); await loadDayData(selectedDate)
    } catch {} finally { setSaving(false) }
  }

  const getHabitsListStatus = () => {
    const awakeBefore7 = form.wakeUpTime ? (parseInt(form.wakeUpTime.split(':')[0]) < 7) : false
    return [
      { name: 'Desperté antes de las 7am', done: awakeBefore7, auto: true },
      { name: 'Entrenamiento', done: form.exercised, key: 'exercised' },
      { name: 'Sin redes antes de las 10am', done: form.noSocialMedia, key: 'noSocialMedia' },
      { name: 'Comida limpia', done: form.ateClean, key: 'ateClean' },
      { name: 'Lectura / Aprendizaje', done: form.readOrLearned, key: 'readOrLearned' },
      { name: 'Revisión de finanzas', done: form.reviewedFinances, key: 'reviewedFinances' },
    ]
  }

  const habitsStatus = getHabitsListStatus()
  const habitsDone = habitsStatus.filter((h) => h.done).length
  const habitsPercent = Math.round((habitsDone / 6) * 100)

  useEffect(() => {
    if (form.wakeUpTime) {
      const [year, month, day] = selectedDate.split('-').map(Number)
      const prevDay = new Date(year, month - 1, day); prevDay.setDate(prevDay.getDate() - 1)
      const prevDayStr = prevDay.toISOString().split('T')[0]
      const yesterdayRoutine = routines.find((r) => r.date.startsWith(prevDayStr))
      if (yesterdayRoutine && yesterdayRoutine.sleepTime) {
        const sleepTime = new Date(yesterdayRoutine.sleepTime)
        const [h, m] = form.wakeUpTime.split(':')
        const wakeTime = new Date(year, month - 1, day, parseInt(h), parseInt(m), 0, 0)
        if (wakeTime.getTime() > sleepTime.getTime()) {
          const hours = parseFloat(((wakeTime.getTime() - sleepTime.getTime()) / 3600000).toFixed(1))
          if (hours > 0 && hours < 24 && hours !== form.sleepHours) setForm((prev) => ({ ...prev, sleepHours: hours }))
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.wakeUpTime, selectedDate, routines])

  const getHabitsCountForRoutine = (r: Routine) => {
    let count = 0
    if (r.exercised) count++; if (r.readOrLearned) count++; if (r.reviewedFinances) count++
    if (r.ateClean) count++; if (r.noSocialMedia) count++
    if (r.wakeUpTime) { const d = new Date(r.wakeUpTime); if (d.getHours() + d.getMinutes() / 60 < 7) count++ }
    return count
  }

  const calculateStreak = () => {
    let streak = 0
    const sorted = [...routines].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    let expected = new Date(); expected.setHours(0, 0, 0, 0)
    for (let i = 0; i < sorted.length; i++) {
      const rDate = new Date(sorted[i].date); rDate.setHours(0, 0, 0, 0)
      const diff = Math.round((expected.getTime() - rDate.getTime()) / 86400000)
      if (i === 0 && diff > 1) break
      if (diff <= 1) {
        if (getHabitsCountForRoutine(sorted[i]) >= 4) { streak++; expected = new Date(rDate); expected.setDate(expected.getDate() - 1) }
        else break
      } else break
    }
    return streak
  }

  const calculateAverageWakeTime = () => {
    const times = routines.slice(0, 7).map((r) => {
      if (!r.wakeUpTime) return null
      const d = new Date(r.wakeUpTime); return d.getHours() * 60 + d.getMinutes()
    }).filter((v): v is number => v !== null)
    if (!times.length) return '—'
    const avg = times.reduce((s, v) => s + v, 0) / times.length
    return `${String(Math.floor(avg / 60)).padStart(2, '0')}:${String(Math.round(avg % 60)).padStart(2, '0')}`
  }

  const getWeekDaysStatus = () => {
    const [year, month, day] = selectedDate.split('-').map(Number)
    const current = new Date(year, month - 1, day)
    const dow = current.getDay(), dist = dow === 0 ? 6 : dow - 1
    const monday = new Date(current); monday.setDate(current.getDate() - dist); monday.setHours(0, 0, 0, 0)
    return ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((label, i) => {
      const date = new Date(monday); date.setDate(monday.getDate() + i)
      const dateStr = date.toISOString().split('T')[0]
      const r = routines.find((x) => x.date.startsWith(dateStr))
      return { label, isComplete: r ? getHabitsCountForRoutine(r) >= 4 : false, hasRecord: !!r, dateStr }
    })
  }

  const isWakeUpLate = () => {
    if (!form.wakeUpTime) return false
    const [h, m] = form.wakeUpTime.split(':')
    return parseInt(h) * 60 + parseInt(m) > 6 * 60
  }

  const wakeUpDifferenceText = () => {
    if (!form.wakeUpTime) return ''
    const [h, m] = form.wakeUpTime.split(':')
    const diff = parseInt(h) * 60 + parseInt(m) - 360
    if (diff <= 0) return '¡A tiempo o antes de la meta!'
    const dh = Math.floor(diff / 60), dm = diff % 60
    return `${dh > 0 ? `${dh}h ` : ''}${dm} min después de la meta (06:00)`
  }

  const getSelectedDateLabel = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    const label = new Date(year, month - 1, day).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })
    return dateStr === todayStr ? `Hoy — ${label}` : label
  }

  const streak = calculateStreak()
  const avgWakeTime = calculateAverageWakeTime()
  const weekDays = getWeekDaysStatus()
  const stratumDeepWork = selectedDayHours.stratum
  const segurosDeepWork = selectedDayHours.seguros
  const totalDeepWork = selectedDayHours.total

  const habitMappingKeys = ['', 'exercised', 'noSocialMedia', 'ateClean', 'readOrLearned', 'reviewedFinances']

  return (
    <div className="pb-10">
      <Header title="Rutina Diaria" subtitle={getSelectedDateLabel(selectedDate)} />

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="p-6 space-y-5 max-w-4xl mx-auto relative">
        <div className="absolute top-0 left-1/4 w-[350px] h-[350px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-violet-600/5 rounded-full blur-[100px] pointer-events-none" />

        {/* ── Date Navigation ────────────────────────────── */}
        <motion.div variants={itemVariants} className="relative overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                <Calendar className="size-4 text-indigo-400" />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Viendo rutina del día</p>
                <p className="text-sm font-bold capitalize">{getSelectedDateLabel(selectedDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => {
                  const [y, m, d] = selectedDate.split('-').map(Number)
                  const date = new Date(y, m - 1, d); date.setDate(date.getDate() - 1)
                  setSelectedDate(date.toISOString().split('T')[0])
                }}
                className="flex items-center gap-1.5 h-8 px-3 rounded-xl bg-white/5 border border-white/8 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all"
              >
                <ChevronLeft className="size-3.5" /> Anterior
              </button>
              <Input
                type="date" value={selectedDate} max={todayStr}
                onChange={(e) => { if (e.target.value) setSelectedDate(e.target.value) }}
                className="h-8 w-36 text-center text-xs bg-white/5 border-white/8 rounded-xl"
              />
              <button
                disabled={selectedDate === todayStr}
                onClick={() => {
                  const [y, m, d] = selectedDate.split('-').map(Number)
                  const date = new Date(y, m - 1, d); date.setDate(date.getDate() + 1)
                  setSelectedDate(date.toISOString().split('T')[0])
                }}
                className="flex items-center gap-1.5 h-8 px-3 rounded-xl bg-white/5 border border-white/8 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Siguiente <ChevronRight className="size-3.5" />
              </button>
              {selectedDate !== todayStr && (
                <button onClick={() => setSelectedDate(todayStr)} className="h-8 px-3 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-xs font-bold text-indigo-300 hover:bg-indigo-500/25 transition-all">
                  Hoy
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* ── Hero Banner ──────────────────────────────────── */}
        <motion.div variants={itemVariants} className="relative overflow-hidden rounded-2xl border border-white/8 bg-gradient-to-r from-indigo-500/10 via-primary/5 to-transparent p-6">
          <div className="absolute -top-8 -right-8 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                ¡Hola, Emiliano! <Sparkles className="size-5 text-amber-400 animate-pulse" />
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Completa tus hábitos y mantén el control de tus mañanas.</p>
            </div>
            <div className="flex items-center gap-4 bg-white/5 border border-white/8 backdrop-blur-sm px-5 py-3 rounded-2xl shrink-0">
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{selectedDate === todayStr ? 'Progreso hoy' : 'Progreso del día'}</p>
                <p className="text-2xl font-extrabold text-indigo-400">{habitsPercent}%</p>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Hábitos</p>
                <p className="text-xl font-bold">{habitsDone}<span className="text-muted-foreground text-sm font-normal"> / 6</span></p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Stats + Week Calendar ─────────────────────────── */}
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Flame className="size-4 text-orange-400 animate-bounce" />
            <h4 className="text-sm font-semibold">Estadísticas y Consistencia</h4>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center justify-center p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl text-center">
              <Flame className="size-6 text-orange-500 mb-1.5" />
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Racha Activa</p>
              <p className="text-2xl font-black text-orange-500">{streak} <span className="text-sm font-semibold">{streak === 1 ? 'Día' : 'Días'}</span></p>
              <p className="text-[9px] text-muted-foreground mt-0.5">≥ 4 hábitos al día</p>
            </div>
            <div className="flex flex-col items-center justify-center p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-center">
              <Clock className="size-6 text-indigo-400 mb-1.5" />
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Despertar Prom.</p>
              <p className="text-2xl font-black text-indigo-400">{avgWakeTime}</p>
              <p className="text-[9px] text-muted-foreground mt-0.5">Últimos 7 días</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] text-muted-foreground text-center uppercase tracking-wider font-semibold">Historial de Hábitos (Semana)</p>
            <div className="flex justify-between items-center gap-1.5 p-3 rounded-xl bg-white/3 border border-white/5">
              {weekDays.map((day, idx) => (
                <button
                  key={idx} onClick={() => setSelectedDate(day.dateStr)}
                  className={`flex flex-col items-center gap-1.5 flex-1 p-1.5 rounded-xl transition-all duration-200 hover:bg-white/8 ${day.dateStr === selectedDate ? 'bg-white/8 border border-white/10 shadow-inner' : ''}`}
                >
                  <span className="text-[10px] text-muted-foreground font-bold">{day.label}</span>
                  <div className={`h-7 w-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                    day.hasRecord
                      ? day.isComplete
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20'
                        : 'bg-amber-500/20 border-amber-500 text-amber-400'
                      : 'border-white/10 text-muted-foreground/30'
                  }`}>
                    {day.hasRecord ? (day.isComplete ? '✓' : '!') : '—'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Morning Check-in ──────────────────────────────── */}
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-500/10 border border-amber-500/20 rounded-xl"><Coffee className="size-4 text-amber-400" /></div>
            <div>
              <h4 className="text-sm font-semibold">Morning Check-in</h4>
              <p className="text-[10px] text-muted-foreground">Registro matutino y mentalidad</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Hora de despertar</Label>
              <Input type="time" value={form.wakeUpTime} onChange={(e) => setForm({ ...form, wakeUpTime: e.target.value })} className="bg-white/5 border-white/10 h-9 rounded-xl text-sm" />
              {form.wakeUpTime && (
                <p className={`text-[11px] font-semibold ${isWakeUpLate() ? 'text-amber-400' : 'text-emerald-400'}`}>{wakeUpDifferenceText()}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Horas de sueño estimadas</Label>
              <div className={`h-9 flex items-center px-3 rounded-xl border text-sm font-medium ${form.sleepHours > 0 ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300' : 'bg-white/5 border-white/8 text-muted-foreground'}`}>
                {form.sleepHours > 0 ? `😴 ${form.sleepHours} horas de sueño` : '— Calculado de ayer'}
              </div>
              <p className="text-[10px] text-muted-foreground">Calculado de la hora de dormir de ayer</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Nivel de energía inicial</Label>
              <RatingDots value={form.energyLevel} onChange={(v) => setForm({ ...form, energyLevel: v })} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Estado de ánimo matutino</Label>
              <RatingDots value={form.mood} onChange={(v) => setForm({ ...form, mood: v })} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Intención del Día</Label>
            <Textarea value={form.intention} onChange={(e) => setForm({ ...form, intention: e.target.value })} placeholder="Una sola cosa que si logras hoy, el día habrá sido exitoso..." rows={2} className="bg-white/5 border-white/10 text-sm resize-none rounded-xl" />
          </div>
        </motion.div>

        {/* ── Hábitos del Día ───────────────────────────────── */}
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl"><CheckCircle2 className="size-4 text-emerald-400" /></div>
            <div>
              <h4 className="text-sm font-semibold">Hábitos del Día</h4>
              <p className="text-[10px] text-muted-foreground">Registro y seguimiento de rutinas</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {habitsStatus.map((habit, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 ${
                  habit.done
                    ? 'bg-emerald-500/8 border-emerald-500/20'
                    : 'bg-white/3 border-white/8 hover:bg-white/6'
                }`}
              >
                {habit.auto ? (
                  <Checkbox checked={habit.done} disabled className="border-white/20 data-[state=checked]:bg-emerald-500/60 data-[state=checked]:border-emerald-500" />
                ) : (
                  <Checkbox
                    checked={habit.done}
                    onCheckedChange={(checked) => {
                      const key = habitMappingKeys[idx]
                      setForm({ ...form, [key]: !!checked })
                    }}
                    className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                  />
                )}
                <Label className={`text-xs font-medium cursor-pointer flex-1 ${habit.done ? 'text-emerald-300' : 'text-muted-foreground'}`}>
                  {habit.name}
                  {habit.auto && <span className="text-[9px] text-muted-foreground ml-1">(auto)</span>}
                </Label>
                {habit.done && <span className="text-emerald-400 text-xs">✓</span>}
              </div>
            ))}
          </div>

          {/* Water tracker */}
          <div className="pt-3 border-t border-white/5 space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Droplet className="size-3.5 text-sky-400" />
                Agua: <span className="text-sky-400 ml-1">{form.waterLiters}L</span> / 2.5L
              </Label>
              <button
                onClick={() => setForm((prev) => ({ ...prev, waterLiters: Math.min(prev.waterLiters + 0.5, 5) }))}
                className="h-7 px-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold hover:bg-sky-500/20 transition-all"
              >
                +0.5 L
              </button>
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 5 }, (_, i) => {
                const limit = (i + 1) * 0.5
                const active = form.waterLiters >= limit
                return (
                  <button
                    key={i} onClick={() => setForm({ ...form, waterLiters: limit })} type="button"
                    className={`flex-1 h-9 rounded-xl border-2 flex items-center justify-center transition-all ${
                      active
                        ? 'bg-sky-500/20 border-sky-500 scale-105 shadow-sm shadow-sky-500/20'
                        : 'border-white/8 text-muted-foreground/40 hover:border-sky-500/30'
                    }`}
                  >
                    <Droplet className={`size-4 ${active ? 'fill-sky-500 text-sky-500' : ''}`} />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Habits progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] text-muted-foreground font-semibold">
              <span>Hábitos completados</span><span>{habitsPercent}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div
                animate={{ width: `${habitsPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
              />
            </div>
          </div>
        </motion.div>

        {/* ── Deep Work ─────────────────────────────────────── */}
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl"><Clock className="size-4 text-indigo-400" /></div>
            <div>
              <h4 className="text-sm font-semibold">Deep Work</h4>
              <p className="text-[10px] text-muted-foreground">Tiempo enfocado en proyectos (solo lectura)</p>
            </div>
          </div>

          <div className="space-y-2">
            {[
              { label: 'Stratum Company', value: stratumDeepWork, color: 'from-violet-500 to-indigo-500', dot: 'bg-violet-500' },
              { label: 'Seguros Monterrey', value: segurosDeepWork, color: 'from-emerald-500 to-teal-500', dot: 'bg-emerald-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/5">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                  <span className="text-xs font-semibold">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{item.value}h</span>
                  <span className="text-[9px] text-muted-foreground bg-white/5 px-2 py-0.5 rounded-lg border border-white/8 uppercase font-semibold tracking-wider">Reflejado</span>
                </div>
              </div>
            ))}
            <div className="flex justify-between items-center pt-2 border-t border-white/5">
              <span className="text-xs font-bold">Total Deep Work</span>
              <span className="text-base font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-violet-400">{totalDeepWork} horas</span>
            </div>
          </div>
        </motion.div>

        {/* ── Evening Check-out ─────────────────────────────── */}
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl"><Moon className="size-4 text-indigo-400" /></div>
            <div>
              <h4 className="text-sm font-semibold">Evening Check-out</h4>
              <p className="text-[10px] text-muted-foreground">Cierre del día y reflexión</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Hora de dormir</Label>
              <Input type="time" value={form.sleepTime} onChange={(e) => setForm({ ...form, sleepTime: e.target.value })} className="bg-white/5 border-white/10 h-9 rounded-xl text-sm" />
              <p className="text-[10px] text-muted-foreground">Meta recomendada: 11:30 PM (23:30)</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Calidad de hábitos</Label>
              <div className={`h-9 flex items-center px-3 rounded-xl border text-sm font-medium ${habitsDone >= 4 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-white/5 border-white/8 text-muted-foreground'}`}>
                ⭐ {habitsDone} de 6 hábitos completados
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Energía final del día</Label>
            <RatingDots value={form.sleepQuality} onChange={(v) => setForm({ ...form, sleepQuality: v })} />
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Logro Principal del Día</Label>
              <Input value={form.mainWin} onChange={(e) => setForm({ ...form, mainWin: e.target.value })} placeholder="¿Cuál fue tu victoria más importante hoy?" className="bg-white/5 border-white/10 h-9 rounded-xl text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Reflexión / Notas del Día</Label>
              <Textarea value={form.dayNote} onChange={(e) => setForm({ ...form, dayNote: e.target.value })} placeholder="Reflexiones libres, aprendizajes o notas del día..." rows={3} className="bg-white/5 border-white/10 text-sm resize-none rounded-xl" />
            </div>
          </div>
        </motion.div>

        {/* ── Save Button ───────────────────────────────────── */}
        <motion.div variants={itemVariants}>
          <button
            onClick={save} disabled={saving}
            className="w-full h-12 rounded-2xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xl shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
              <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Guardando día...</>
            ) : (
              <><Save className="size-4" />Guardar Día y Cerrar Rutina</>
            )}
          </button>
        </motion.div>
      </motion.div>
    </div>
  )
}
