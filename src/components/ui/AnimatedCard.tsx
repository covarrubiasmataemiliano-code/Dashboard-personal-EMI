'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface AnimatedCardProps extends React.ComponentProps<typeof motion.div> {
  children: React.ReactNode
  glowColor?: 'indigo' | 'violet' | 'emerald' | 'amber' | 'none'
  delay?: number
}

export function AnimatedCard({
  children,
  className,
  glowColor = 'none',
  delay = 0,
  ...props
}: AnimatedCardProps) {
  const glowClasses = {
    indigo: 'hover:shadow-[0_0_30px_rgba(99,102,241,0.2)] hover:border-indigo-500/35 dark:hover:bg-indigo-950/5',
    violet: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.2)] hover:border-purple-500/35 dark:hover:bg-purple-950/5',
    emerald: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.2)] hover:border-emerald-500/35 dark:hover:bg-emerald-950/5',
    amber: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.2)] hover:border-amber-500/35 dark:hover:bg-amber-950/5',
    none: 'hover:shadow-xl hover:border-foreground/15 dark:hover:bg-white/5',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1], delay }}
      whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
      className={cn(
        "rounded-2xl bg-card/60 backdrop-blur-md border border-border/40 py-4 text-card-foreground shadow-md transition-all duration-300 flex flex-col gap-4 overflow-hidden relative",
        glowClasses[glowColor],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-row items-center justify-between px-5 pb-0",
        className
      )}
      {...props}
    />
  )
}

export function AnimatedCardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "font-semibold text-sm tracking-tight text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

export function AnimatedCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("px-5 flex-1", className)}
      {...props}
    />
  )
}
