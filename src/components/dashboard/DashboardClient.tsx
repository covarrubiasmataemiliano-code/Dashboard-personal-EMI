'use client'

import React from 'react'
import { motion, Variants } from 'framer-motion'
import Link from 'next/link'
import {
  FolderKanban,
  CheckSquare,
  Wallet,
  Clock,
  Shield,
  TrendingUp,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { formatMXN } from '@/lib/utils'
import {
  AnimatedCard,
  AnimatedCardHeader,
  AnimatedCardTitle,
  AnimatedCardContent,
} from '@/components/ui/AnimatedCard'

import { Project, Task, Milestone } from '@prisma/client'

interface ProjectWithMilestones extends Project {
  milestones: Milestone[]
}

interface TaskWithProject extends Task {
  project?: {
    name: string
  } | null
}

interface DashboardClientProps {
  projects: ProjectWithMilestones[]
  tasks: TaskWithProject[]
  todayTasks: TaskWithProject[]
  totalPaid: number
  totalPending: number
  personalBalance: number
  insuranceClosed: number
  greeting: string
}

const PRIORITY_ORDER: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 }
const PRIORITY_COLOR: Record<string, string> = {
  urgent: 'from-red-500 to-rose-600 shadow-red-500/20',
  high: 'from-orange-400 to-amber-500 shadow-orange-500/20',
  medium: 'from-blue-400 to-indigo-500 shadow-blue-500/20',
  low: 'from-slate-400 to-slate-500 shadow-slate-500/20',
}

const PRIORITY_TEXT_COLOR: Record<string, string> = {
  urgent: 'text-red-400',
  high: 'text-orange-400',
  medium: 'text-blue-400',
  low: 'text-slate-400',
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 18,
    },
  },
}

export default function DashboardClient({
  projects,
  tasks,
  todayTasks,
  totalPaid,
  totalPending,
  personalBalance,
  insuranceClosed,
  greeting,
}: DashboardClientProps) {
  const sortedTasks = [...tasks].sort(
    (a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3)
  )

  // Determinar los colores del gradiente de bienvenida según la hora
  const getHeroGradient = () => {
    if (greeting.includes('Buenos')) {
      return 'from-amber-400 via-orange-500 to-primary' // Mañana
    } else if (greeting.includes('Buenas tardes')) {
      return 'from-orange-500 via-primary to-accent' // Tarde
    }
    return 'from-violet-600 via-indigo-600 to-cyan-500' // Noche
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 space-y-6 max-w-7xl mx-auto relative overflow-hidden"
    >
      {/* Background Glows for visual depth */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-10 right-1/4 w-[350px] h-[350px] bg-accent/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" style={{ animationDelay: '2s' }} />

      {/* Hero Welcome Banner */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl border border-white/10 dark:border-white/5 shadow-xl glass-card py-6 px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Centro de Control Activo
            </p>
          </div>
          <h2 className="text-3xl font-bold tracking-tight">
            {greeting}, <span className={`bg-clip-text text-transparent bg-gradient-to-r ${getHeroGradient()} font-extrabold`}>Emiliano</span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Stratum Company IA · CRM Seguros Monterrey · Finanzas Consolidadas
          </p>
        </div>
        
        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 dark:bg-card/30 border border-white/5 rounded-2xl relative z-10 shrink-0 text-xs text-muted-foreground backdrop-blur-sm shadow-inner">
          <Sparkles className="size-4 text-amber-400 animate-pulse" />
          <span>{todayTasks.length > 0 ? `Tienes ${todayTasks.length} tareas programadas para hoy` : 'Día libre de tareas urgentes'}</span>
        </div>
      </motion.div>

      {/* KPI Cards Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5"
      >
        <Link href="/proyectos" className="block">
          <AnimatedCard glowColor="violet" className="h-full">
            <AnimatedCardHeader>
              <AnimatedCardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Proyectos Activos
              </AnimatedCardTitle>
              <div className="p-2 bg-purple-500/10 rounded-xl text-purple-400 group-hover/card:scale-110 transition-transform duration-300">
                <FolderKanban className="h-4 w-4" />
              </div>
            </AnimatedCardHeader>
            <AnimatedCardContent className="mt-2">
              <div className="flex items-baseline gap-1.5">
                <p className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400">
                  {projects.length}
                </p>
                <span className="text-xs text-muted-foreground font-medium">proyectos</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                en curso esta semana
              </p>
            </AnimatedCardContent>
          </AnimatedCard>
        </Link>

        <Link href="/tareas" className="block">
          <AnimatedCard glowColor="indigo" className="h-full">
            <AnimatedCardHeader>
              <AnimatedCardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Tareas Pendientes
              </AnimatedCardTitle>
              <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 group-hover/card:scale-110 transition-transform duration-300">
                <CheckSquare className="h-4 w-4" />
              </div>
            </AnimatedCardHeader>
            <AnimatedCardContent className="mt-2">
              <div className="flex items-baseline gap-1.5">
                <p className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                  {tasks.length}
                </p>
                <span className="text-xs text-muted-foreground font-medium">totales</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-450 bg-cyan-500" />
                {todayTasks.length} asignadas para hoy
              </p>
            </AnimatedCardContent>
          </AnimatedCard>
        </Link>

        <Link href="/finanzas/personal" className="block">
          <AnimatedCard glowColor="emerald" className="h-full">
            <AnimatedCardHeader>
              <AnimatedCardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Balance Personal
              </AnimatedCardTitle>
              <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 group-hover/card:scale-110 transition-transform duration-300">
                <Wallet className="h-4 w-4" />
              </div>
            </AnimatedCardHeader>
            <AnimatedCardContent className="mt-2">
              <p className="text-2xl font-extrabold tracking-tight text-emerald-400 leading-none">
                {formatMXN(personalBalance)}
              </p>
              <p className="text-xs text-muted-foreground mt-3 font-medium">
                Disponible neto MXN
              </p>
            </AnimatedCardContent>
          </AnimatedCard>
        </Link>

        <Link href="/finanzas/agencia" className="block">
          <AnimatedCard glowColor="amber" className="h-full">
            <AnimatedCardHeader>
              <AnimatedCardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Por Cobrar Agencia
              </AnimatedCardTitle>
              <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 group-hover/card:scale-110 transition-transform duration-300">
                <AlertCircle className="h-4 w-4" />
              </div>
            </AnimatedCardHeader>
            <AnimatedCardContent className="mt-2">
              <p className="text-2xl font-extrabold tracking-tight text-amber-400 leading-none">
                {formatMXN(totalPending)}
              </p>
              <p className="text-xs text-muted-foreground mt-3 font-medium">
                Cobrado: {formatMXN(totalPaid)}
              </p>
            </AnimatedCardContent>
          </AnimatedCard>
        </Link>

        <Link href="/seguros" className="block">
          <AnimatedCard glowColor="indigo" className="h-full">
            <AnimatedCardHeader>
              <AnimatedCardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Seguros Cerrados
              </AnimatedCardTitle>
              <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 group-hover/card:scale-110 transition-transform duration-300">
                <Shield className="h-4 w-4" />
              </div>
            </AnimatedCardHeader>
            <AnimatedCardContent className="mt-2">
              <div className="flex items-baseline gap-1">
                <p className="text-3xl font-extrabold tracking-tight text-white dark:text-slate-100">
                  {insuranceClosed}
                </p>
                <span className="text-base font-semibold text-muted-foreground">/10</span>
              </div>
              {/* Target progress bar */}
              <div className="mt-2.5 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (insuranceClosed / 10) * 100)}%` }}
                  transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                  className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full"
                />
              </div>
            </AnimatedCardContent>
          </AnimatedCard>
        </Link>
      </motion.div>

      {/* Main Details Split Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Recent Projects Card */}
        <AnimatedCard glowColor="none" className="p-0 border-white/5 flex flex-col h-full">
          <div className="flex flex-row items-center justify-between px-6 pt-5 pb-4 border-b border-white/5">
            <h3 className="text-base font-bold flex items-center gap-2.5">
              <TrendingUp className="h-5 w-5 text-purple-400 animate-pulse" />
              Proyectos SCAI Recientes
            </h3>
            <Link
              href="/proyectos"
              className="text-xs text-primary hover:text-indigo-400 flex items-center gap-1 font-semibold group/link"
            >
              Ver todos 
              <ArrowRight className="size-3.5 group-hover/link:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          
          <div className="p-6 space-y-5 flex-1 overflow-y-auto no-scrollbar max-h-[380px]">
            {projects.map((p, idx) => {
              const completed = p.milestones.filter((m) => m.completed).length
              const total = p.milestones.length
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * idx, duration: 0.3 }}
                  className="group/proj relative"
                >
                  <Link href={`/proyectos/${p.id}`} className="block">
                    <div className="flex items-center justify-between text-sm">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-slate-100 group-hover/proj:text-primary transition-colors">
                          {p.name}
                        </p>
                        <p className="text-xs text-muted-foreground">{p.clientName || 'Sin cliente especificado'}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 rounded-md">
                          {p.progress}%
                        </span>
                        {total > 0 && (
                          <p className="text-xs text-muted-foreground mt-1 font-medium">
                            {completed}/{total} hitos completados
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {/* Animated Progress Bar */}
                    <div className="mt-2.5 h-2 bg-slate-900/40 rounded-full overflow-hidden border border-white/5 shadow-inner">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${p.progress}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.2 + 0.1 * idx }}
                        className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                      />
                    </div>
                  </Link>
                </motion.div>
              )
            })}
            
            {projects.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-2">
                <FolderKanban className="size-10 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">No hay proyectos activos en este momento</p>
              </div>
            )}
          </div>
        </AnimatedCard>

        {/* Priority Tasks Card */}
        <AnimatedCard glowColor="none" className="p-0 border-white/5 flex flex-col h-full">
          <div className="flex flex-row items-center justify-between px-6 pt-5 pb-4 border-b border-white/5">
            <h3 className="text-base font-bold flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-indigo-400 animate-float" />
              Tareas Prioritarias
            </h3>
            <Link
              href="/tareas"
              className="text-xs text-primary hover:text-indigo-400 flex items-center gap-1 font-semibold group/link"
            >
              Ver todas 
              <ArrowRight className="size-3.5 group-hover/link:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          
          <div className="p-6 space-y-4 flex-1 overflow-y-auto no-scrollbar max-h-[380px]">
            {sortedTasks.map((t, idx) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * idx, duration: 0.3 }}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 dark:bg-card/20 hover:bg-white/10 dark:hover:bg-card/30 transition-all duration-300 group/task"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br ${PRIORITY_COLOR[t.priority] || 'from-slate-400 to-slate-500'} shadow-sm shrink-0`} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-100 truncate group-hover/task:text-primary transition-colors">
                      {t.title}
                    </p>
                    {t.project && (
                      <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/80 mt-0.5 inline-block">
                        {t.project.name}
                      </span>
                    )}
                  </div>
                </div>
                
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase shrink-0 ml-3 ${PRIORITY_TEXT_COLOR[t.priority]} border-current/10 bg-current/5`}>
                  {t.priority}
                </span>
              </motion.div>
            ))}
            
            {tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-2">
                <span className="text-3xl">🎉</span>
                <p className="text-sm text-muted-foreground">¡Todo al día! Sin tareas pendientes</p>
              </div>
            )}
          </div>
        </AnimatedCard>
      </motion.div>
    </motion.div>
  )
}
