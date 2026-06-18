import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatMXN(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateShort(date: Date | string): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(date))
}

export const PROJECT_STATUS: Record<string, string> = {
  active: 'Activo',
  'pre-production': 'Pre-producción',
  'in-production': 'En producción',
  completed: 'Completado',
  paused: 'Pausado',
}

export const PROJECT_STATUS_COLOR: Record<string, string> = {
  active: 'bg-blue-500/20 text-blue-400',
  'pre-production': 'bg-yellow-500/20 text-yellow-400',
  'in-production': 'bg-green-500/20 text-green-400',
  completed: 'bg-gray-500/20 text-gray-400',
  paused: 'bg-red-500/20 text-red-400',
}

export const TASK_PRIORITY: Record<string, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  urgent: 'Urgente',
}

export const TASK_PRIORITY_COLOR: Record<string, string> = {
  low: 'text-gray-400',
  medium: 'text-blue-400',
  high: 'text-orange-400',
  urgent: 'text-red-400',
}

export const INSURANCE_STATUS: Record<string, string> = {
  lead: 'Lead',
  contacted: 'Contactado',
  quoted: 'Cotizado',
  closed: 'Cerrado',
}

export const INSURANCE_STATUS_COLOR: Record<string, string> = {
  lead: 'bg-gray-500/20 text-gray-400',
  contacted: 'bg-blue-500/20 text-blue-400',
  quoted: 'bg-orange-500/20 text-orange-400',
  closed: 'bg-green-500/20 text-green-400',
}

// Costos operativos de Stratum Company IA (Agencia)
export const AGENCY_EXPENSE_CATEGORIES = [
  'hosting',
  'software / suscripciones',
  'marketing / publicidad',
  'herramientas IA',
  'nómina / freelancers',
  'equipo / hardware',
  'transporte / viáticos',
  'legales / contabilidad',
  'oficina / coworking',
  'capacitación',
  'otro',
]

export const AGENCY_INCOME_CATEGORIES = ['proyecto', 'retainer', 'consultoría', 'otro']

// Categorías para ingresos de seguros
export const INSURANCE_INCOME_CATEGORIES = [
  'comisión vida',
  'comisión GMM',
  'comisión retiro',
  'comisión educación',
  'comisión ahorro',
  'bono de producción',
  'otro',
]
