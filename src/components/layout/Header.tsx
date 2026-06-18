import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
  backHref?: string
}

export function Header({ title, subtitle, action, backHref }: HeaderProps) {
  return (
    <header className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-10 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {backHref && (
          <Link
            href={backHref}
            className="flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors p-1.5"
          >
            <ArrowLeft className="size-4" />
          </Link>
        )}
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {action}
        <ThemeToggle />
      </div>
    </header>
  )
}
