'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Shield,
  Wallet,
  User,
  Building2,
  CalendarDays,
  ChevronDown,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href?: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  children?: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[]
}

const navItems: NavItem[] = [
  { href: '/', label: 'Inicio', icon: LayoutDashboard },
  { href: '/proyectos', label: 'Proyectos SCAI', icon: FolderKanban },
  { href: '/tareas', label: 'Tareas', icon: CheckSquare },
  { href: '/seguros', label: 'Seguros', icon: Shield },
  {
    label: 'Finanzas',
    icon: Wallet,
    children: [
      { href: '/finanzas/personal', label: 'Personal', icon: User },
      { href: '/finanzas/agencia', label: 'Agencia', icon: Building2 },
      { href: '/finanzas/seguros', label: 'Seguros NYL', icon: Shield },
    ],
  },
  { href: '/rutina', label: 'Rutina Diaria', icon: CalendarDays },
]

export function Sidebar() {
  const pathname = usePathname()
  
  // Encontrar si la sección de finanzas debería estar abierta inicialmente
  const isFinanzasActive = navItems.find(i => i.label === 'Finanzas')?.children?.some(c => pathname.startsWith(c.href)) || false
  const [finanzasOpen, setFinanzasOpen] = useState(isFinanzasActive)

  return (
    <aside className="w-60 shrink-0 border-r border-border/40 bg-card/40 backdrop-blur-xl h-screen sticky top-0 flex flex-col z-20 overflow-hidden shadow-lg">
      {/* Top Header Section */}
      <div className="p-6 border-b border-border/40 flex flex-col gap-1 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-gradient-to-br from-primary to-accent rounded-lg text-white shadow-md shadow-primary/10">
            <Sparkles className="size-4 animate-pulse" />
          </div>
          <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
            Gestor Emiliano
          </span>
        </div>
        <h1 className="font-extrabold text-sm tracking-tight text-white dark:text-slate-100 mt-2 bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
          Stratum Company IA
        </h1>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          if (item.children) {
            const isParentActive = item.children.some((c) => pathname.startsWith(c.href))
            
            return (
              <div key={item.label} className="space-y-1">
                <button
                  onClick={() => setFinanzasOpen(!finanzasOpen)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all duration-300 relative group text-muted-foreground hover:text-foreground hover:bg-white/5 dark:hover:bg-card/40',
                    isParentActive && 'text-slate-100 font-semibold'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className="h-4.5 w-4.5" />
                    <span>{item.label}</span>
                  </div>
                  <motion.div
                    animate={{ rotate: finanzasOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="h-4 w-4 opacity-70" />
                  </motion.div>
                </button>

                {/* Smooth Collapsible Slide */}
                <motion.div
                  initial={false}
                  animate={{ height: finanzasOpen ? 'auto' : 0 }}
                  transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                  className="overflow-hidden pl-3 space-y-1.5"
                >
                  {item.children.map((child) => {
                    const isChildActive = pathname === child.href
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all duration-300 relative group overflow-hidden',
                          isChildActive
                            ? 'text-primary font-bold shadow-md shadow-primary/5 bg-primary/10 border border-primary/20'
                            : 'text-muted-foreground hover:text-foreground hover:bg-white/5 dark:hover:bg-card/40'
                        )}
                      >
                        {isChildActive && (
                          <motion.span
                            layoutId="activeChildNav"
                            className="absolute left-0 w-1 h-1/2 bg-primary rounded-r-md"
                            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                          />
                        )}
                        <child.icon className="h-4 w-4" />
                        <span>{child.label}</span>
                      </Link>
                    )
                  })}
                </motion.div>
              </div>
            )
          }

          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href!}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-300 relative overflow-hidden',
                isActive
                  ? 'text-slate-100 font-bold shadow-md bg-white/5 dark:bg-card/40 border border-white/5'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5 dark:hover:bg-card/40'
              )}
            >
              {/* Sliding Background Indicator for parent items */}
              {isActive && (
                <motion.div
                  layoutId="activeParentNavGlow"
                  className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/5 -z-10"
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                />
              )}
              {isActive && (
                <motion.span
                  layoutId="activeParentNavBorder"
                  className="absolute left-0 w-1 h-1/2 bg-gradient-to-b from-primary to-accent rounded-r-md"
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                />
              )}
              
              <item.icon className={cn("h-4.5 w-4.5 transition-transform duration-300", isActive ? "text-primary scale-110" : "group-hover:scale-110")} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer Version */}
      <div className="p-4 border-t border-border/40 bg-card/25 backdrop-blur-md flex items-center justify-between text-xs text-muted-foreground">
        <span>© 2026</span>
        <span className="font-semibold text-slate-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/5 shadow-inner">
          v1.2 (Animado)
        </span>
      </div>
    </aside>
  )
}
