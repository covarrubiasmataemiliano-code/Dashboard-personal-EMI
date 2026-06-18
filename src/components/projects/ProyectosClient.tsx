'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import Link from 'next/link'
import {
  FolderKanban,
  Plus,
  Clock,
  TrendingUp,
  CheckCircle2,
  PauseCircle,
  Layers,
  Search,
  ArrowRight,
  Banknote,
  BarChart3,
  SlidersHorizontal,
  Zap,
} from 'lucide-react'
import { formatMXN } from '@/lib/utils'
import { DeleteProjectButton } from '@/components/projects/DeleteProjectButton'

interface Milestone { id: string; completed: boolean }
interface Hour { hours: number }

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
  updatedAt: Date
  milestones: Milestone[]
  hours: Hour[]
}

interface Props {
  projects: Project[]
}

// ─── Status config ───────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, {
  label: string
  color: string
  textColor: string
  bg: string
  border: string
  dot: string
  icon: React.ComponentType<{ className?: string }>
  glowHover: string
}> = {
  active:           { label: 'Activo',          color: 'from-emerald-500/20 to-emerald-600/5', textColor: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', dot: 'bg-emerald-400', icon: Zap,          glowHover: 'hover:shadow-emerald-500/10 hover:border-emerald-500/30' },
  'pre-production': { label: 'Pre-producción',  color: 'from-sky-500/20 to-sky-600/5',         textColor: 'text-sky-400',     bg: 'bg-sky-500/10',     border: 'border-sky-500/20',     dot: 'bg-sky-400',     icon: Layers,       glowHover: 'hover:shadow-sky-500/10 hover:border-sky-500/30' },
  'in-production':  { label: 'En producción',   color: 'from-indigo-500/20 to-indigo-600/5',   textColor: 'text-indigo-400',  bg: 'bg-indigo-500/10',  border: 'border-indigo-500/20',  dot: 'bg-indigo-400',  icon: BarChart3,    glowHover: 'hover:shadow-indigo-500/10 hover:border-indigo-500/30' },
  completed:        { label: 'Completado',       color: 'from-violet-500/20 to-violet-600/5',   textColor: 'text-violet-400',  bg: 'bg-violet-500/10',  border: 'border-violet-500/20',  dot: 'bg-violet-400',  icon: CheckCircle2, glowHover: 'hover:shadow-violet-500/10 hover:border-violet-500/30' },
  paused:           { label: 'Pausado',          color: 'from-amber-500/20 to-amber-600/5',     textColor: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   dot: 'bg-amber-400',   icon: PauseCircle,  glowHover: 'hover:shadow-amber-500/10 hover:border-amber-500/30' },
}

const STATUS_FILTERS = ['todos', 'active', 'pre-production', 'in-production', 'completed', 'paused']

// ─── Animation variants ───────────────────────────────────────────────────────
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show:   { opacity: 1, y: 0,  scale: 1,    transition: { type: 'spring' as const, stiffness: 85, damping: 18 } },
  exit:   { opacity: 0, y: -10, scale: 0.96, transition: { duration: 0.2 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show:   { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100, damping: 18 } },
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function totalHours(hours: Hour[]) {
  return hours.reduce((s, h) => s + h.hours, 0)
}

function daysRemaining(deadline: Date | null): number | null {
  if (!deadline) return null
  return Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000)
}

// ─── Mini ring component ───────────────────────────────────────────────────────
function MiniRing({ progress, color }: { progress: number; color: string }) {
  const r = 16, circ = 2 * Math.PI * r
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" className="-rotate-90 shrink-0">
      <circle cx="20" cy="20" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
      <motion.circle
        cx="20" cy="20" r={r}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ - (progress / 100) * circ }}
        transition={{ duration: 1.1, ease: 'easeOut', delay: 0.3 }}
      />
    </svg>
  )
}

// ─── KPI summary strip ────────────────────────────────────────────────────────
function KpiStrip({ projects }: { projects: Project[] }) {
  const total = projects.length
  const totalBudget = projects.reduce((s, p) => s + (p.budget ?? 0), 0)
  const totalCobrado = projects.reduce((s, p) => s + (p.amountPaid ?? 0), 0)
  const avgProgress = total ? Math.round(projects.reduce((s, p) => s + p.progress, 0) / total) : 0

  const kpis = [
    { icon: FolderKanban, label: 'Total Proyectos',  value: total.toString(),       color: 'text-indigo-400',  bg: 'bg-indigo-500/10', iconBorder: 'border-indigo-500/20' },
    { icon: TrendingUp,   label: 'Avance promedio',  value: `${avgProgress}%`,      color: 'text-violet-400',  bg: 'bg-violet-500/10', iconBorder: 'border-violet-500/20' },
    { icon: Banknote,     label: 'Presupuesto total', value: formatMXN(totalBudget), color: 'text-sky-400',     bg: 'bg-sky-500/10',    iconBorder: 'border-sky-500/20' },
    { icon: CheckCircle2, label: 'Total cobrado',    value: formatMXN(totalCobrado), color: 'text-emerald-400', bg: 'bg-emerald-500/10', iconBorder: 'border-emerald-500/20' },
  ]

  return (
    <motion.div variants={containerVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {kpis.map((k) => (
        <motion.div
          key={k.label}
          variants={itemVariants}
          className="relative overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-4 group hover:border-white/15 hover:shadow-lg transition-all duration-300"
        >
          <div className={`inline-flex p-2 rounded-xl border ${k.bg} ${k.iconBorder} mb-3 group-hover:scale-110 transition-transform duration-300`}>
            <k.icon className={`size-4 ${k.color}`} />
          </div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-0.5">{k.label}</p>
          <p className={`text-xl font-extrabold ${k.color} leading-none`}>{k.value}</p>
        </motion.div>
      ))}
    </motion.div>
  )
}

// ─── Status filter pills ───────────────────────────────────────────────────────
function FilterPills({
  selected,
  onChange,
  projects,
}: {
  selected: string
  onChange: (s: string) => void
  projects: Project[]
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {STATUS_FILTERS.map((s) => {
        const count = s === 'todos' ? projects.length : projects.filter((p) => p.status === s).length
        const cfg = s !== 'todos' ? STATUS_CONFIG[s] : null
        const isActive = selected === s
        return (
          <button
            key={s}
            onClick={() => onChange(s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
              isActive
                ? cfg
                  ? `${cfg.bg} ${cfg.border} ${cfg.textColor}`
                  : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                : 'bg-white/4 border-white/8 text-muted-foreground hover:text-foreground hover:bg-white/8 hover:border-white/15'
            }`}
          >
            {cfg && <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${isActive ? 'animate-pulse' : 'opacity-60'}`} />}
            {s === 'todos' ? 'Todos' : cfg?.label}
            <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${isActive ? 'bg-white/15' : 'bg-white/8'}`}>{count}</span>
          </button>
        )
      })}
    </div>
  )
}

// ─── Project Card ──────────────────────────────────────────────────────────────
function ProjectCard({ project }: { project: Project }) {
  const cfg = STATUS_CONFIG[project.status] ?? STATUS_CONFIG['active']
  const StatusIcon = cfg.icon
  const hrs = totalHours(project.hours)
  const days = daysRemaining(project.deadline)
  const pending = (project.budget ?? 0) - (project.amountPaid ?? 0)
  const completedMilestones = project.milestones.filter((m) => m.completed).length
  const totalMilestones = project.milestones.length

  // Mini color dot for SVG ring
  const ringColors: Record<string, string> = {
    active: '#34d399', 'pre-production': '#38bdf8', 'in-production': '#818cf8',
    completed: '#a78bfa', paused: '#fbbf24',
  }

  return (
    <motion.div variants={cardVariants} layout>
      <Link href={`/proyectos/${project.id}`} className="block group/card">
        <div className={`relative overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${cfg.glowHover} flex flex-col h-full min-h-[260px]`}>

          {/* Status gradient stripe */}
          <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${cfg.color}`} />

          {/* Subtle glow blob */}
          <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${cfg.color}`} />

          <div className="relative z-10 p-5 flex flex-col h-full gap-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${cfg.bg} border ${cfg.border} group-hover/card:scale-110 transition-transform duration-300`}>
                  <StatusIcon className={`size-4 ${cfg.textColor}`} />
                </div>
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${cfg.bg} ${cfg.border} ${cfg.textColor}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${project.status === 'active' ? 'animate-pulse' : ''}`} />
                  {cfg.label}
                </span>
              </div>
              <DeleteProjectButton projectId={project.id} projectName={project.name} variant="icon" />
            </div>

            {/* Title + Client */}
            <div className="space-y-1 flex-1">
              <h3 className="font-bold text-base leading-snug text-slate-100 group-hover/card:text-primary transition-colors line-clamp-2">
                {project.name}
              </h3>
              {project.clientName ? (
                <p className="text-xs text-muted-foreground font-medium line-clamp-1">{project.clientName}</p>
              ) : (
                <p className="text-xs text-muted-foreground/40 italic">Sin cliente</p>
              )}
              {project.notes && (
                <p className="text-xs text-muted-foreground/70 line-clamp-2 mt-1.5 leading-relaxed">
                  {project.notes}
                </p>
              )}
            </div>

            {/* Meta row: hours + days */}
            <div className="flex items-center gap-2 flex-wrap">
              {hrs > 0 && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-muted-foreground bg-white/5 border border-white/8 px-2 py-1 rounded-lg">
                  <Clock className="size-3" /> {hrs}h registradas
                </span>
              )}
              {days !== null && (
                <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg border ${
                  days < 0
                    ? 'text-red-400 bg-red-500/10 border-red-500/20'
                    : days <= 7
                      ? 'text-orange-400 bg-orange-500/10 border-orange-500/20'
                      : 'text-muted-foreground bg-white/5 border-white/8'
                }`}>
                  <Clock className="size-3" />
                  {days < 0 ? `${Math.abs(days)}d vencido` : `${days}d restantes`}
                </span>
              )}
            </div>

            {/* Footer: Finance + Progress */}
            <div className="border-t border-white/5 pt-3.5 space-y-3">
              {/* Financial */}
              {(project.budget ?? 0) > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-200">{formatMXN(project.budget ?? 0)}</p>
                    {pending > 0 ? (
                      <p className="text-[10px] text-orange-400 font-medium mt-0.5">{formatMXN(pending)} pendiente</p>
                    ) : (
                      <p className="text-[10px] text-emerald-400 font-medium mt-0.5">✓ Cobrado completo</p>
                    )}
                  </div>
                  {/* Mini Progress Ring */}
                  <div className="relative flex items-center justify-center">
                    <MiniRing progress={project.progress} color={ringColors[project.status] ?? '#818cf8'} />
                    <span className="absolute text-[9px] font-bold text-slate-300 rotate-90">{project.progress}%</span>
                  </div>
                </div>
              )}

              {/* Progress bar + milestones */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Progreso</span>
                  <span className="font-semibold">
                    {project.progress}%
                    {totalMilestones > 0 && ` · ${completedMilestones}/${totalMilestones} hitos`}
                  </span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${project.progress}%` }}
                    transition={{ duration: 1.1, ease: 'easeOut', delay: 0.2 }}
                    className={`h-full rounded-full bg-gradient-to-r ${cfg.color.replace('/20', '/60').replace('/5', '/30')}`}
                    style={{ background: `linear-gradient(to right, ${ringColors[project.status] ?? '#818cf8'}99, ${ringColors[project.status] ?? '#818cf8'})` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Hover arrow */}
          <div className="absolute bottom-4 right-4 opacity-0 group-hover/card:opacity-100 translate-x-1 group-hover/card:translate-x-0 transition-all duration-300">
            <div className={`p-1.5 rounded-lg ${cfg.bg} border ${cfg.border}`}>
              <ArrowRight className={`size-3 ${cfg.textColor}`} />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

// ─── Empty State ───────────────────────────────────────────────────────────────
function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="col-span-full flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="w-20 h-20 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-5 shadow-xl shadow-indigo-500/5">
        <FolderKanban className="size-9 text-indigo-400/60" />
      </div>
      <h3 className="text-base font-bold text-foreground mb-1">
        {hasFilter ? 'Sin proyectos en este filtro' : 'No hay proyectos todavía'}
      </h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs">
        {hasFilter
          ? 'Prueba seleccionando otro estado o limpia los filtros.'
          : 'Crea tu primer proyecto y empieza a hacer seguimiento desde aquí.'}
      </p>
      {!hasFilter && (
        <Link
          href="/proyectos/nuevo"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5"
        >
          <Plus className="size-4" /> Crear primer proyecto
        </Link>
      )}
    </motion.div>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────
export function ProyectosClient({ projects }: Props) {
  const [statusFilter, setStatusFilter] = useState('todos')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    let list = projects
    if (statusFilter !== 'todos') list = list.filter((p) => p.status === statusFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.clientName ?? '').toLowerCase().includes(q) ||
          (p.notes ?? '').toLowerCase().includes(q)
      )
    }
    return list
  }, [projects, statusFilter, search])

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 space-y-6 max-w-7xl mx-auto relative"
    >
      {/* Background glows */}
      <div className="absolute top-0 left-1/4 w-[350px] h-[350px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-violet-600/5 rounded-full blur-[120px] pointer-events-none" />

      {/* ── KPI Strip ────────────────────── */}
      <KpiStrip projects={projects} />

      {/* ── Controls Bar ─────────────────── */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar proyectos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-4 text-sm bg-white/5 border border-white/8 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/40 transition-all"
          />
        </div>

        {/* Filter pills */}
        <div className="flex items-center gap-2 flex-1">
          <SlidersHorizontal className="size-3.5 text-muted-foreground shrink-0" />
          <FilterPills selected={statusFilter} onChange={setStatusFilter} projects={projects} />
        </div>

        {/* New project CTA */}
        <Link
          href="/proyectos/nuevo"
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-indigo-500/30"
        >
          <Plus className="size-4" />
          Nuevo Proyecto
        </Link>
      </motion.div>

      {/* ── Project Grid ─────────────────── */}
      <motion.div
        layout
        variants={containerVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        <AnimatePresence mode="popLayout">
          {filtered.length > 0
            ? filtered.map((p) => <ProjectCard key={p.id} project={p} />)
            : <EmptyState hasFilter={statusFilter !== 'todos' || search.trim() !== ''} />
          }
        </AnimatePresence>
      </motion.div>

      {/* Count footer */}
      {filtered.length > 0 && (
        <motion.p variants={itemVariants} className="text-center text-xs text-muted-foreground/60 pt-2">
          Mostrando {filtered.length} de {projects.length} proyecto{projects.length !== 1 ? 's' : ''}
        </motion.p>
      )}
    </motion.div>
  )
}
