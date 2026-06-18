'use client'
import { useState, useEffect } from 'react'
import { motion, type Variants } from 'framer-motion'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { formatMXN, formatDate, INSURANCE_INCOME_CATEGORIES } from '@/lib/utils'
import { Shield, TrendingUp, DollarSign, Award, Trash2, Plus } from 'lucide-react'

interface InsuranceTx {
  id: string; amount: number; description: string
  category: string; date: string
  policyNumber?: string | null; notes?: string | null
}
interface Data {
  transactions: InsuranceTx[]
  totalIncome: number
  byCategory: Record<string, number>
}

const CATEGORY_COLORS: Record<string, string> = {
  'comisión vida':      'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'comisión GMM':       'bg-rose-500/10 text-rose-400 border-rose-500/20',
  'comisión retiro':    'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'comisión educación': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'comisión ahorro':    'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'bono de producción': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'otro':               'bg-slate-500/10 text-slate-400 border-slate-500/20',
}

const CATEGORY_ICONS: Record<string, string> = {
  'comisión vida': '💙', 'comisión GMM': '❤️', 'comisión retiro': '🔮',
  'comisión educación': '📚', 'comisión ahorro': '💰', 'bono de producción': '🏆', 'otro': '📋',
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 90, damping: 18 } },
}

export default function FinanzasSegurosPage() {
  const [data, setData] = useState<Data | null>(null)
  const [form, setForm] = useState({
    amount: '', description: '', category: INSURANCE_INCOME_CATEGORIES[0],
    date: new Date().toISOString().split('T')[0], policyNumber: '', notes: '',
  })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    const res = await fetch('/api/insurance-transactions')
    setData(await res.json())
  }
  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.amount || !form.description) return
    setSaving(true)
    await fetch('/api/insurance-transactions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, amount: parseFloat(form.amount), policyNumber: form.policyNumber || undefined, notes: form.notes || undefined }),
    })
    setForm({ amount: '', description: '', category: INSURANCE_INCOME_CATEGORIES[0], date: new Date().toISOString().split('T')[0], policyNumber: '', notes: '' })
    await load(); setSaving(false)
  }

  const deleteTransaction = async (id: string) => {
    await fetch(`/api/insurance-transactions/${id}`, { method: 'DELETE' }); await load()
  }

  const last3Months = data?.transactions.filter((t) => {
    const d = new Date(t.date); const cutoff = new Date(); cutoff.setMonth(cutoff.getMonth() - 3); return d >= cutoff
  }) ?? []
  const estimatedMonthly = last3Months.reduce((s, t) => s + t.amount, 0) / 3
  const now = new Date()
  const thisMonthIncome = data?.transactions.filter((t) => {
    const d = new Date(t.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).reduce((s, t) => s + t.amount, 0) ?? 0

  return (
    <div>
      <Header title="Finanzas Seguros" subtitle="Seguros Monterrey New York Life — comisiones y bonos" />
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="p-6 space-y-5 relative">
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-emerald-600/5 rounded-full blur-[80px] pointer-events-none" />

        {/* ── KPI Strip ──────────────────────────────────── */}
        <motion.div variants={containerVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Award,      label: 'Total Ganado',    value: formatMXN(data?.totalIncome ?? 0),   color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', sub: 'historial acumulado' },
            { icon: TrendingUp, label: 'Este Mes',        value: formatMXN(thisMonthIncome),           color: 'text-sky-400',     bg: 'bg-sky-500/10',     border: 'border-sky-500/20',     sub: 'comisiones del mes' },
            { icon: DollarSign, label: 'Prom. Mensual',  value: formatMXN(Math.round(estimatedMonthly)),color: 'text-violet-400',  bg: 'bg-violet-500/10',  border: 'border-violet-500/20',  sub: 'últimos 3 meses' },
            { icon: Shield,     label: 'Registros',      value: (data?.transactions.length ?? 0).toString(), color: 'text-indigo-400',  bg: 'bg-indigo-500/10',  border: 'border-indigo-500/20',  sub: 'comisiones registradas' },
          ].map((k) => (
            <motion.div key={k.label} variants={itemVariants} className="relative overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 group hover:border-white/15 transition-all duration-300">
              <div className={`inline-flex p-2 rounded-xl border ${k.bg} ${k.border} mb-3 group-hover:scale-110 transition-transform duration-300`}>
                <k.icon className={`size-4 ${k.color}`} />
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-0.5">{k.label}</p>
              <p className={`text-xl font-extrabold ${k.color} leading-none`}>{k.value}</p>
              <p className="text-[10px] text-muted-foreground mt-1.5">{k.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* ── Form + Category Breakdown ─────────────────── */}
          <motion.div variants={itemVariants} className="lg:col-span-1 space-y-4">
            <div className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Plus className="size-4 text-emerald-400" />
                <h4 className="text-sm font-semibold">Registrar Comisión / Bono</h4>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Tipo de ingreso</Label>
                <Select value={form.category} onValueChange={(v) => v != null && setForm({ ...form, category: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-9 text-sm rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {INSURANCE_INCOME_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{CATEGORY_ICONS[c] ?? '📋'} {c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Monto (MXN)</Label>
                  <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="12000" onKeyDown={(e) => e.key === 'Enter' && save()} className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Fecha</Label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Descripción / Cliente</Label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="ej. Juan Pérez — Vida Entera" onKeyDown={(e) => e.key === 'Enter' && save()} className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Núm. póliza (opcional)</Label>
                <Input value={form.policyNumber} onChange={(e) => setForm({ ...form, policyNumber: e.target.value })} placeholder="123456789" className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Notas (opcional)</Label>
                <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="ej. prima anual, renovación..." className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
              </div>
              <Button onClick={save} disabled={saving} className="w-full h-9 text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/20">
                {saving ? 'Guardando...' : 'Registrar Comisión'}
              </Button>
            </div>

            {/* Category breakdown */}
            {data && Object.keys(data.byCategory).length > 0 && (
              <div className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Shield className="size-4 text-emerald-400" />
                  <h4 className="text-sm font-semibold">Desglose por Ramo</h4>
                </div>
                <div className="space-y-3">
                  {Object.entries(data.byCategory).sort(([, a], [, b]) => b - a).map(([cat, amount]) => {
                    const pct = data.totalIncome > 0 ? Math.round((amount / data.totalIncome) * 100) : 0
                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 font-medium">
                            {CATEGORY_ICONS[cat] ?? '📋'}
                            <span>{cat}</span>
                          </span>
                          <span className="text-muted-foreground">{formatMXN(amount)} · {pct}%</span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                          <motion.div
                            initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                            transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </motion.div>

          {/* ── Commission History ───────────────────────── */}
          <motion.div variants={itemVariants} className="lg:col-span-2 rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5">
              <h4 className="text-sm font-semibold">Historial de Comisiones</h4>
            </div>
            <div className="divide-y divide-white/4 max-h-[600px] overflow-y-auto no-scrollbar">
              {data?.transactions.map((t) => (
                <div key={t.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/3 transition-colors group">
                  <span className="text-lg shrink-0">{CATEGORY_ICONS[t.category] ?? '📋'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-100 truncate">{t.description}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <Badge variant="outline" className={`text-[10px] py-0 px-1.5 ${CATEGORY_COLORS[t.category] ?? 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                        {t.category}
                      </Badge>
                      {t.policyNumber && <span className="text-[10px] text-muted-foreground">póliza: {t.policyNumber}</span>}
                      <span className="text-[10px] text-muted-foreground">{formatDate(t.date)}</span>
                    </div>
                    {t.notes && <p className="text-[10px] text-muted-foreground/70 mt-0.5 truncate">{t.notes}</p>}
                  </div>
                  <span className="font-bold text-sm text-emerald-400 shrink-0">+{formatMXN(t.amount)}</span>
                  <button className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all" onClick={() => deleteTransaction(t.id)}>
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
              {data?.transactions.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Shield className="size-10 text-muted-foreground/20 mb-3" />
                  <p className="text-sm text-muted-foreground">Sin comisiones registradas</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Registra tu primera comisión usando el formulario.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
