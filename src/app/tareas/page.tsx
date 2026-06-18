'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TASK_PRIORITY } from '@/lib/utils'
import {
  Plus, Trash2, CheckCircle2, Clock, AlertTriangle, Zap,
  Layers, Building2, Shield, Search, ListTodo,
} from 'lucide-react'

interface Task {
  id: string
  title: string
  description: string | null
  completed: boolean
  priority: string
  dueDate: string | null
  label: string | null
  project: { id: string; name: string } | null
}

type View = 'all' | 'today' | 'week' | 'inbox'
type SourceSegment = 'all' | 'scai' | 'smnyl'

const PRIORITY_CONFIG: Record<string, { color: string; bg: string; border: string; dot: string; label: string }> = {
  urgent: { color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/20',    dot: 'bg-red-400',    label: 'Urgente' },
  high:   { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', dot: 'bg-orange-400', label: 'Alta' },
  medium: { color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', dot: 'bg-indigo-400', label: 'Media' },
  low:    { color: 'text-slate-400',  bg: 'bg-slate-500/10',  border: 'border-slate-500/20',  dot: 'bg-slate-400',  label: 'Baja' },
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 95, damping: 18 } },
}

export default function TareasPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [view, setView] = useState<View>('all')
  const [segment, setSegment] = useState<SourceSegment>('all')
  const [newTitle, setNewTitle] = useState('')
  const [newPriority, setNewPriority] = useState('medium')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const loadTasks = useCallback(async () => {
    const url = view === 'all' ? '/api/tasks' : `/api/tasks?view=${view}`
    const res = await fetch(url)
    setTasks(await res.json())
    setLoading(false)
  }, [view])

  useEffect(() => { loadTasks() }, [loadTasks])

  const toggle = async (task: Task) => {
    const updated = { ...task, completed: !task.completed }
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)))
    await fetch(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: updated.completed }),
    })
  }

  const addTask = async () => {
    if (!newTitle.trim()) return
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        priority: newPriority,
        label: segment === 'smnyl' ? 'seguros' : undefined,
      }),
    })
    const task = await res.json()
    setTasks((prev) => [task, ...prev])
    setNewTitle('')
  }

  const deleteTask = async (id: string) => {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const filteredBySegment = tasks.filter((t) => {
    if (segment === 'scai') return t.label !== 'seguros'
    if (segment === 'smnyl') return t.label === 'seguros'
    return true
  })

  const filteredTasks = filteredBySegment.filter((t) =>
    search.trim() === '' ||
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    (t.project?.name ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const pending = filteredTasks.filter((t) => !t.completed)
  const done = filteredTasks.filter((t) => t.completed)
  const priorityOrder: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 }
  const sortedPending = [...pending].sort(
    (a, b) => (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3)
  )

  const urgentCount = filteredBySegment.filter((t) => !t.completed && t.priority === 'urgent').length
  const totalPending = filteredBySegment.filter((t) => !t.completed).length
  const totalDone = filteredBySegment.filter((t) => t.completed).length

  const viewLabels: Record<View, string> = { all: 'Todas', today: 'Hoy', week: 'Esta semana', inbox: 'Sin fecha' }
  const segmentLabels: Record<SourceSegment, string> = { all: 'Todas las Fuentes', scai: 'SCAI (Agencia)', smnyl: 'SMNYL (Seguros)' }

  return (
    <div>
      <Header title="Tareas" subtitle={`${totalPending} pendientes`} />
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="p-6 space-y-5 max-w-4xl mx-auto relative"
      >
        {/* Background glows */}
        <div className="absolute top-0 left-1/4 w-[300px] h-[300px] bg-indigo-600/5 rounded-full blur-[80px] pointer-events-none" />

        {/* ── KPI Strip ──────────────────────────────────── */}
        <motion.div variants={containerVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: ListTodo,     label: 'Pendientes',  value: totalPending.toString(), color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20' },
            { icon: AlertTriangle,label: 'Urgentes',    value: urgentCount.toString(),  color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/20' },
            { icon: CheckCircle2, label: 'Completadas', value: totalDone.toString(),    color: 'text-emerald-400',bg: 'bg-emerald-500/10',border: 'border-emerald-500/20' },
            { icon: Clock,        label: 'Hoy / Semana',value: view === 'today' ? filteredTasks.filter(t=>!t.completed).length.toString() : `${filteredBySegment.length} total`, color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
          ].map((k) => (
            <motion.div
              key={k.label}
              variants={itemVariants}
              className="relative overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-4 hover:border-white/15 transition-all duration-300 group"
            >
              <div className={`inline-flex p-2 rounded-xl border ${k.bg} ${k.border} mb-3 group-hover:scale-110 transition-transform duration-300`}>
                <k.icon className={`size-4 ${k.color}`} />
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-0.5">{k.label}</p>
              <p className={`text-2xl font-extrabold ${k.color} leading-none`}>{k.value}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Segment Tabs ─────────────────────────────── */}
        <motion.div variants={itemVariants} className="flex gap-1 p-1 rounded-2xl border border-white/8 bg-white/3 backdrop-blur-sm">
          {(['all', 'scai', 'smnyl'] as SourceSegment[]).map((seg) => {
            const icons = { all: Layers, scai: Building2, smnyl: Shield }
            const Icon = icons[seg]
            return (
              <button
                key={seg}
                onClick={() => setSegment(seg)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
                  segment === seg
                    ? 'bg-card text-foreground shadow-md border border-white/8'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}
              >
                <Icon className="size-3.5" />
                {segmentLabels[seg]}
              </button>
            )
          })}
        </motion.div>

        {/* ── View Pills + Search ──────────────────────── */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="flex gap-1.5 flex-wrap">
            {(['all', 'today', 'week', 'inbox'] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                  view === v
                    ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                    : 'bg-white/4 border-white/8 text-muted-foreground hover:text-foreground hover:bg-white/8'
                }`}
              >
                {viewLabels[v]}
              </button>
            ))}
          </div>

          <div className="relative flex-1 w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar tareas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-4 text-sm bg-white/5 border border-white/8 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/40 transition-all"
            />
          </div>
        </motion.div>

        {/* ── Add Task Bar ─────────────────────────────── */}
        <motion.div variants={itemVariants} className="flex gap-2 p-3 rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md">
          <div className="flex-1 relative">
            <Plus className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={
                segment === 'smnyl' ? 'Agregar tarea SMNYL...' :
                segment === 'scai' ? 'Agregar tarea SCAI...' :
                'Agregar nueva tarea...'
              }
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
              className="w-full h-9 pl-9 pr-4 text-sm bg-white/5 border border-white/8 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          <Select value={newPriority} onValueChange={(v) => v != null && setNewPriority(v)}>
            <SelectTrigger className="w-28 h-9 bg-white/5 border-white/8 rounded-xl text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="urgent">🔴 Urgente</SelectItem>
              <SelectItem value="high">🟠 Alta</SelectItem>
              <SelectItem value="medium">🔵 Media</SelectItem>
              <SelectItem value="low">⚪ Baja</SelectItem>
            </SelectContent>
          </Select>
          <button
            onClick={addTask}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:scale-105 shrink-0"
          >
            <Plus className="size-4" />
          </button>
        </motion.div>

        {/* ── Task List ────────────────────────────────── */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-indigo-500/40 border-t-indigo-500 rounded-full animate-spin" />
          </div>
        ) : (
          <motion.div variants={containerVariants} className="space-y-5">
            {/* Pending */}
            <div className="space-y-2">
              {sortedPending.length === 0 && (
                <motion.div
                  variants={itemVariants}
                  className="flex flex-col items-center justify-center py-14 text-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                    <CheckCircle2 className="size-7 text-emerald-400/60" />
                  </div>
                  <p className="text-base font-bold text-foreground">¡Todo al día! 🎉</p>
                  <p className="text-sm text-muted-foreground mt-1">Sin tareas pendientes para esta vista</p>
                </motion.div>
              )}
              <AnimatePresence>
                {sortedPending.map((task) => {
                  const pcfg = PRIORITY_CONFIG[task.priority] ?? PRIORITY_CONFIG.low
                  return (
                    <motion.div
                      key={task.id}
                      variants={itemVariants}
                      exit={{ opacity: 0, x: -20, height: 0 }}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border bg-card/60 backdrop-blur-sm transition-all duration-300 hover:border-white/15 hover:bg-white/5 group border-white/8`}
                    >
                      <div className={`w-2 h-2 rounded-full shrink-0 ${pcfg.dot} ${task.priority === 'urgent' ? 'animate-pulse' : ''}`} />
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={() => toggle(task)}
                        className="shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-100 group-hover:text-primary transition-colors truncate">{task.title}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          {task.project && (
                            <span className="text-[10px] text-muted-foreground/80 font-medium">{task.project.name}</span>
                          )}
                          {task.label && (
                            <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md border ${
                              task.label === 'seguros' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                            }`}>{task.label}</span>
                          )}
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${pcfg.bg} ${pcfg.border} ${pcfg.color}`}>
                            {TASK_PRIORITY[task.priority]}
                          </span>
                        </div>
                      </div>
                      <button
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
                        onClick={() => deleteTask(task.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>

            {/* Completed */}
            {done.length > 0 && (
              <motion.div variants={itemVariants} className="border-t border-white/5 pt-4 space-y-2">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="size-3.5 text-emerald-400/60" />
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Completadas ({done.length})
                  </p>
                </div>
                {done.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-white/4 bg-white/2 opacity-50 hover:opacity-75 transition-opacity group"
                  >
                    <div className="w-2 h-2 rounded-full shrink-0 bg-slate-600" />
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={() => toggle(task)}
                      className="shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm line-through text-muted-foreground truncate">{task.title}</p>
                      {task.project && (
                        <span className="text-[10px] text-muted-foreground/60 line-through">{task.project.name}</span>
                      )}
                    </div>
                    <button
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
                      onClick={() => deleteTask(task.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Count */}
        {!loading && filteredTasks.length > 0 && (
          <motion.p variants={itemVariants} className="text-center text-xs text-muted-foreground/50 pt-2">
            {pending.length} pendiente{pending.length !== 1 ? 's' : ''} · {done.length} completada{done.length !== 1 ? 's' : ''}
          </motion.p>
        )}
      </motion.div>
    </div>
  )
}
