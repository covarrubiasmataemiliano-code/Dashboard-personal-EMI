'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { formatMXN, formatDate } from '@/lib/utils'
import {
  TrendingUp,
  DollarSign,
  Clock,
  AlertCircle,
  CheckCircle2,
  Pencil,
  Save,
  X,
  ArrowUpRight,
  Banknote,
  BarChart3,
  CalendarDays,
  FileText,
  Zap,
  Target,
  Receipt,
} from 'lucide-react'

interface Project {
  id: string
  name: string
  clientName: string | null
  description: string | null
  status: string
  progress: number
  budget: number | null
  amountPaid: number | null
  operatingCosts: number | null
  notes: string | null
  deadline: Date | null
  startDate: Date | null
  agencyTransactions: { id: string; amount: number; description: string; isPending: boolean; date: Date }[]
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  active:         { label: 'Activo',          color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', dot: 'bg-emerald-400' },
  'pre-production': { label: 'Pre-producción',  color: 'text-sky-400',    bg: 'bg-sky-500/10 border-sky-500/20',         dot: 'bg-sky-400' },
  'in-production':  { label: 'En producción',   color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/20',   dot: 'bg-indigo-400' },
  completed:      { label: 'Completado',       color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20',   dot: 'bg-purple-400' },
  paused:         { label: 'Pausado',          color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/20',     dot: 'bg-amber-400' },
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 90, damping: 18 } },
}

// Circular SVG progress ring
function ProgressRing({ progress }: { progress: number }) {
  const radius = 44
  const circ = 2 * Math.PI * radius
  const offset = circ - (progress / 100) * circ

  return (
    <div className="relative flex items-center justify-center w-28 h-28">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        {/* Track */}
        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        {/* Progress */}
        <motion.circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke="url(#progressGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
        />
        <defs>
          <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-white leading-none">{progress}%</span>
        <span className="text-[10px] text-muted-foreground font-medium mt-0.5 tracking-wider uppercase">progreso</span>
      </div>
    </div>
  )
}

export function ProjectSummaryTab({ project }: { project: Project }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    status: project.status,
    progress: project.progress,
    notes: project.notes ?? '',
    amountPaid: project.amountPaid?.toString() ?? '0',
    operatingCosts: project.operatingCosts?.toString() ?? '0',
  })

  useEffect(() => {
    if (!editing) {
      setForm({
        status: project.status,
        progress: project.progress,
        notes: project.notes ?? '',
        amountPaid: project.amountPaid?.toString() ?? '0',
        operatingCosts: project.operatingCosts?.toString() ?? '0',
      })
    }
  }, [project, editing])

  const save = async () => {
    setSaving(true)
    await fetch(`/api/projects/${project.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: form.status,
        progress: form.progress,
        notes: form.notes,
        amountPaid: parseFloat(form.amountPaid || '0'),
        operatingCosts: parseFloat(form.operatingCosts || '0'),
      }),
    })
    setSaving(false)
    setEditing(false)
    router.refresh()
  }

  const pending = (project.budget ?? 0) - (project.amountPaid ?? 0)
  const profit = (project.amountPaid ?? 0) - (project.operatingCosts ?? 0)
  const projectedProfit = (project.budget ?? 0) - (project.operatingCosts ?? 0)
  const statusCfg = STATUS_CONFIG[project.status] ?? STATUS_CONFIG['active']
  const hasBudget = (project.budget ?? 0) > 0

  // Days remaining
  let daysRemaining: number | null = null
  if (project.deadline) {
    const ms = new Date(project.deadline).getTime() - Date.now()
    daysRemaining = Math.ceil(ms / (1000 * 60 * 60 * 24))
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-5"
    >
      {/* ─── Hero Header Card ─────────────────────────────── */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md shadow-xl p-6"
      >
        {/* Glow blobs */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-6 -left-6 w-40 h-40 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Progress Ring */}
          <div className="shrink-0">
            <ProgressRing progress={project.progress} />
          </div>

          {/* Project Info */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Status Badge */}
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusCfg.bg} ${statusCfg.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} animate-pulse`} />
                {statusCfg.label}
              </span>
              {daysRemaining !== null && (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  daysRemaining < 0 ? 'text-red-400 bg-red-500/10 border-red-500/20' :
                  daysRemaining <= 7 ? 'text-orange-400 bg-orange-500/10 border-orange-500/20' :
                  'text-slate-400 bg-white/5 border-white/8'
                }`}>
                  <Clock className="size-3" />
                  {daysRemaining < 0 ? `${Math.abs(daysRemaining)}d vencido` : `${daysRemaining}d restantes`}
                </span>
              )}
            </div>

            {project.description && (
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                {project.description}
              </p>
            )}

            {/* Animated progress bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Avance del proyecto</span>
                <span className="font-semibold text-indigo-400">{project.progress}%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut', delay: 0.4 }}
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                />
              </div>
            </div>
          </div>

          {/* Edit Button */}
          <button
            onClick={() => setEditing(!editing)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
              editing
                ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                : 'bg-white/5 border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10'
            }`}
          >
            {editing ? <><X className="size-3.5" /> Cancelar</> : <><Pencil className="size-3.5" /> Editar</>}
          </button>
        </div>
      </motion.div>

      {/* ─── Edit Form ─────────────────────────────────────── */}
      <AnimatePresence>
        {editing && (
          <motion.div
            key="edit-form"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 backdrop-blur-sm p-5 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="size-4 text-indigo-400" />
                <span className="text-sm font-semibold text-indigo-300">Editar Proyecto</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Estado</Label>
                  <Select value={form.status} onValueChange={(v) => v != null && setForm({ ...form, status: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Activo</SelectItem>
                      <SelectItem value="pre-production">Pre-producción</SelectItem>
                      <SelectItem value="in-production">En producción</SelectItem>
                      <SelectItem value="completed">Completado</SelectItem>
                      <SelectItem value="paused">Pausado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Monto cobrado (MXN)</Label>
                  <Input
                    type="number"
                    value={form.amountPaid}
                    onChange={(e) => setForm({ ...form, amountPaid: e.target.value })}
                    className="bg-white/5 border-white/10 h-9 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Costos operativos (MXN)</Label>
                  <Input
                    type="number"
                    value={form.operatingCosts}
                    onChange={(e) => setForm({ ...form, operatingCosts: e.target.value })}
                    className="bg-white/5 border-white/10 h-9 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Progreso: <span className="text-indigo-400 font-bold">{form.progress}%</span>
                </Label>
                <Slider
                  value={form.progress}
                  onValueChange={(v) => setForm({ ...form, progress: v as number })}
                  min={0} max={100} step={5}
                  className="py-1"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Notas internas</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  placeholder="Agrega notas sobre el estado del proyecto..."
                  className="bg-white/5 border-white/10 text-sm resize-none"
                />
              </div>
              <Button
                onClick={save}
                disabled={saving}
                className="h-9 px-5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                {saving ? (
                  <><span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />Guardando...</>
                ) : (
                  <><Save className="size-3.5" />Guardar cambios</>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── KPI Cards ─────────────────────────────────────── */}
      {hasBudget && (
        <motion.div variants={containerVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Budget */}
          <motion.div variants={itemVariants} className="relative overflow-hidden rounded-xl border border-white/8 bg-card/60 backdrop-blur-sm p-4 group hover:border-sky-500/30 hover:bg-sky-500/5 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="p-1.5 bg-sky-500/10 rounded-lg">
                <Target className="size-3.5 text-sky-400" />
              </div>
              <ArrowUpRight className="size-3.5 text-muted-foreground/40 group-hover:text-sky-400 transition-colors" />
            </div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Presupuesto</p>
            <p className="text-lg font-extrabold text-sky-400 leading-none">{formatMXN(project.budget ?? 0)}</p>
          </motion.div>

          {/* Cobrado */}
          <motion.div variants={itemVariants} className="relative overflow-hidden rounded-xl border border-white/8 bg-card/60 backdrop-blur-sm p-4 group hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="p-1.5 bg-emerald-500/10 rounded-lg">
                <CheckCircle2 className="size-3.5 text-emerald-400" />
              </div>
              <span className="text-[10px] text-emerald-400 font-bold">
                {project.budget ? Math.round(((project.amountPaid ?? 0) / project.budget) * 100) : 0}%
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Cobrado</p>
            <p className="text-lg font-extrabold text-emerald-400 leading-none">{formatMXN(project.amountPaid ?? 0)}</p>
          </motion.div>

          {/* Pendiente */}
          <motion.div variants={itemVariants} className="relative overflow-hidden rounded-xl border border-white/8 bg-card/60 backdrop-blur-sm p-4 group hover:border-orange-500/30 hover:bg-orange-500/5 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="p-1.5 bg-orange-500/10 rounded-lg">
                <AlertCircle className="size-3.5 text-orange-400" />
              </div>
              {pending > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
              )}
            </div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Por cobrar</p>
            <p className={`text-lg font-extrabold leading-none ${pending > 0 ? 'text-orange-400' : 'text-emerald-400'}`}>
              {formatMXN(Math.max(0, pending))}
            </p>
          </motion.div>

          {/* Utilidad */}
          <motion.div variants={itemVariants} className="relative overflow-hidden rounded-xl border border-white/8 bg-card/60 backdrop-blur-sm p-4 group hover:border-violet-500/30 hover:bg-violet-500/5 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="p-1.5 bg-violet-500/10 rounded-lg">
                <TrendingUp className="size-3.5 text-violet-400" />
              </div>
              <ArrowUpRight className="size-3.5 text-muted-foreground/40 group-hover:text-violet-400 transition-colors" />
            </div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Utilidad actual</p>
            <p className={`text-lg font-extrabold leading-none ${profit >= 0 ? 'text-violet-400' : 'text-red-400'}`}>
              {formatMXN(profit)}
            </p>
          </motion.div>
        </motion.div>
      )}

      {/* ─── Financial Breakdown & Dates ────────────────────── */}
      <motion.div variants={containerVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Financial Detail */}
        {hasBudget && (
          <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-500/10 rounded-lg">
                <BarChart3 className="size-4 text-emerald-400" />
              </div>
              <h4 className="text-sm font-semibold">Desglose Financiero</h4>
            </div>

            <div className="space-y-3">
              {/* Collection progress bar */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Cobrado vs Presupuesto</span>
                  <span className="text-emerald-400 font-bold">
                    {Math.round(((project.amountPaid ?? 0) / (project.budget ?? 1)) * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, ((project.amountPaid ?? 0) / (project.budget ?? 1)) * 100)}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.5 }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                  />
                </div>
              </div>

              <div className="divide-y divide-white/5">
                <div className="flex justify-between items-center py-2">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Banknote className="size-3.5" /> Presupuesto total
                  </span>
                  <span className="text-xs font-semibold text-sky-400">{formatMXN(project.budget ?? 0)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <DollarSign className="size-3.5" /> Monto cobrado
                  </span>
                  <span className="text-xs font-semibold text-emerald-400">{formatMXN(project.amountPaid ?? 0)}</span>
                </div>
                {(project.operatingCosts ?? 0) > 0 && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Receipt className="size-3.5" /> Costos operativos
                    </span>
                    <span className="text-xs font-semibold text-red-400">- {formatMXN(project.operatingCosts ?? 0)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center py-2">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <TrendingUp className="size-3.5" /> Utilidad actual
                  </span>
                  <span className={`text-xs font-bold ${profit >= 0 ? 'text-violet-400' : 'text-red-400'}`}>{formatMXN(profit)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5">
                  <span className="text-xs font-semibold text-foreground/80 flex items-center gap-1.5">
                    <Zap className="size-3.5 text-amber-400" /> Utilidad proyectada
                  </span>
                  <span className="text-sm font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-400">
                    {formatMXN(projectedProfit)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Dates & Notes */}
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/10 rounded-lg">
              <CalendarDays className="size-4 text-indigo-400" />
            </div>
            <h4 className="text-sm font-semibold">Fechas y Notas</h4>
          </div>

          <div className="space-y-3">
            {project.startDate && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0">
                  <CalendarDays className="size-3.5 text-indigo-400" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Inicio</p>
                  <p className="text-sm font-semibold text-foreground">{formatDate(project.startDate)}</p>
                </div>
              </div>
            )}
            {project.deadline && (
              <div className={`flex items-center gap-3 p-3 rounded-xl border ${
                daysRemaining !== null && daysRemaining < 0
                  ? 'bg-red-500/5 border-red-500/20'
                  : daysRemaining !== null && daysRemaining <= 7
                    ? 'bg-orange-500/5 border-orange-500/20'
                    : 'bg-white/3 border-white/5'
              }`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  daysRemaining !== null && daysRemaining < 0
                    ? 'bg-red-500/20'
                    : daysRemaining !== null && daysRemaining <= 7
                      ? 'bg-orange-500/20'
                      : 'bg-violet-500/10'
                }`}>
                  <Clock className={`size-3.5 ${
                    daysRemaining !== null && daysRemaining < 0
                      ? 'text-red-400'
                      : daysRemaining !== null && daysRemaining <= 7
                        ? 'text-orange-400'
                        : 'text-violet-400'
                  }`} />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Fecha límite</p>
                  <p className="text-sm font-semibold text-foreground">{formatDate(project.deadline)}</p>
                  {daysRemaining !== null && (
                    <p className={`text-[10px] font-medium mt-0.5 ${
                      daysRemaining < 0 ? 'text-red-400' : daysRemaining <= 7 ? 'text-orange-400' : 'text-muted-foreground'
                    }`}>
                      {daysRemaining < 0 ? `Venció hace ${Math.abs(daysRemaining)} días` : `${daysRemaining} días restantes`}
                    </p>
                  )}
                </div>
              </div>
            )}

            {project.notes && (
              <div className="p-3 rounded-xl bg-white/3 border border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="size-3.5 text-slate-400" />
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Notas</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{project.notes}</p>
              </div>
            )}

            {!project.startDate && !project.deadline && !project.notes && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CalendarDays className="size-8 text-muted-foreground/20 mb-2" />
                <p className="text-xs text-muted-foreground">Sin fechas ni notas registradas</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* ─── Transactions ──────────────────────────────────── */}
      {project.agencyTransactions.length > 0 && (
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-amber-500/10 rounded-lg">
                <Receipt className="size-4 text-amber-400" />
              </div>
              <h4 className="text-sm font-semibold">Transacciones de Agencia</h4>
            </div>
            <span className="text-xs text-muted-foreground bg-white/5 border border-white/8 px-2 py-0.5 rounded-full">
              {project.agencyTransactions.length} registros
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {project.agencyTransactions.map((t, idx) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05, duration: 0.3 }}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs transition-all duration-200 hover:scale-[1.02] ${
                  t.isPending
                    ? 'bg-orange-500/5 border-orange-500/15 hover:border-orange-500/30'
                    : 'bg-emerald-500/5 border-emerald-500/15 hover:border-emerald-500/30'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${t.isPending ? 'bg-orange-400 animate-pulse' : 'bg-emerald-400'}`} />
                  <span className="text-muted-foreground truncate">{t.description}</span>
                </div>
                <div className="text-right shrink-0">
                  <span className={`font-bold ${t.isPending ? 'text-orange-400' : 'text-emerald-400'}`}>
                    {formatMXN(t.amount)}
                  </span>
                  {t.isPending && (
                    <span className="block text-[9px] text-orange-400/70 font-medium">pendiente</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
