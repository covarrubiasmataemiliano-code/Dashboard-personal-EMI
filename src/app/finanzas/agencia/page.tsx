'use client'
import { useState, useEffect } from 'react'
import { motion, type Variants } from 'framer-motion'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { formatMXN, formatDate, AGENCY_EXPENSE_CATEGORIES, AGENCY_INCOME_CATEGORIES } from '@/lib/utils'
import { TrendingUp, TrendingDown, CheckCircle, AlertCircle, Building2, Trash2, Plus, Banknote } from 'lucide-react'

interface Transaction {
  id: string; type: string; amount: number; description: string
  category: string; date: string; isPending: boolean
  project?: { id: string; name: string } | null
}
interface Project {
  id: string; name: string; clientName?: string | null
  budget?: number | null; agencyTransactions: Transaction[]
}
interface Data {
  transactions: Transaction[]; total: number
  income: number; pending: number; expenses: number
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 90, damping: 18 } },
}

export default function FinanzasAgenciaPage() {
  const [data, setData] = useState<Data | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [form, setForm] = useState({
    type: 'expense', amount: '', description: '',
    category: AGENCY_EXPENSE_CATEGORIES[0],
    date: new Date().toISOString().split('T')[0],
    isPending: false, projectId: '',
  })
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<'transacciones' | 'proyectos'>('transacciones')

  const load = async () => {
    const [txRes, projRes] = await Promise.all([fetch('/api/agency-transactions'), fetch('/api/projects')])
    setData(await txRes.json())
    const projData = await projRes.json()
    setProjects(Array.isArray(projData) ? projData : (projData.projects ?? []))
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.amount || !form.description) return
    setSaving(true)
    await fetch('/api/agency-transactions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, amount: parseFloat(form.amount), projectId: form.projectId || undefined }),
    })
    setForm({ type: 'expense', amount: '', description: '', category: AGENCY_EXPENSE_CATEGORIES[0], date: new Date().toISOString().split('T')[0], isPending: false, projectId: '' })
    await load(); setSaving(false)
  }

  const deleteTransaction = async (id: string) => {
    await fetch(`/api/agency-transactions/${id}`, { method: 'DELETE' }); await load()
  }

  const categories = form.type === 'income' ? AGENCY_INCOME_CATEGORIES : AGENCY_EXPENSE_CATEGORIES
  const netBalance = (data?.income ?? 0) - (data?.expenses ?? 0)
  const total = (data?.income ?? 0) + (data?.pending ?? 0)

  return (
    <div>
      <Header title="Finanzas Agencia" subtitle="Stratum Company IA — ingresos, cobranza y costos operativos" />
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="p-6 space-y-5 relative">
        <div className="absolute top-0 left-1/4 w-[300px] h-[300px] bg-indigo-600/5 rounded-full blur-[80px] pointer-events-none" />

        {/* ── KPI Strip ──────────────────────────────────── */}
        <motion.div variants={containerVariants} className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { icon: Banknote,     label: 'Total Facturado', value: formatMXN(total),               color: 'text-sky-400',    bg: 'bg-sky-500/10',    border: 'border-sky-500/20',    sub: 'cobrado + pendiente' },
            { icon: CheckCircle,  label: 'Cobrado',          value: formatMXN(data?.income ?? 0),   color: 'text-emerald-400',bg: 'bg-emerald-500/10',border: 'border-emerald-500/20', sub: 'ingresos confirmados' },
            { icon: AlertCircle,  label: 'Por Cobrar',       value: formatMXN(data?.pending ?? 0),  color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20',  sub: 'cobranza pendiente' },
            { icon: TrendingDown, label: 'Costos Op.',       value: formatMXN(data?.expenses ?? 0), color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/20',     sub: 'gastos operativos' },
            { icon: Building2,    label: 'Margen Neto',      value: formatMXN(netBalance),           color: netBalance >= 0 ? 'text-violet-400' : 'text-red-400', bg: netBalance >= 0 ? 'bg-violet-500/10' : 'bg-red-500/10', border: netBalance >= 0 ? 'border-violet-500/20' : 'border-red-500/20', sub: 'ingresos − costos' },
          ].map((k) => (
            <motion.div key={k.label} variants={itemVariants} className="relative overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-4 group hover:border-white/15 transition-all duration-300">
              <div className={`inline-flex p-1.5 rounded-xl border ${k.bg} ${k.border} mb-2.5 group-hover:scale-110 transition-transform duration-300`}>
                <k.icon className={`size-3.5 ${k.color}`} />
              </div>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-semibold mb-0.5">{k.label}</p>
              <p className={`text-base font-extrabold ${k.color} leading-none`}>{k.value}</p>
              <p className="text-[9px] text-muted-foreground mt-1">{k.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* ── Form Panel ──────────────────────────────── */}
          <motion.div variants={itemVariants} className="lg:col-span-1 rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Plus className="size-4 text-indigo-400" />
              <h4 className="text-sm font-semibold">Registrar Transacción</h4>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Tipo</Label>
                <Select value={form.type} onValueChange={(v) => v != null && setForm({ ...form, type: v, category: v === 'income' ? AGENCY_INCOME_CATEGORIES[0] : AGENCY_EXPENSE_CATEGORIES[0] })}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-9 text-sm rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">💚 Ingreso</SelectItem>
                    <SelectItem value="expense">🔴 Costo operativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Monto (MXN)</Label>
                <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="5000" className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Descripción</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="ej. Vercel Pro, Diseño logo..." className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Categoría</Label>
              <Select value={form.category} onValueChange={(v) => v != null && setForm({ ...form, category: v })}>
                <SelectTrigger className="bg-white/5 border-white/10 h-9 text-sm rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Fecha</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Proyecto</Label>
                <Select value={form.projectId} onValueChange={(v) => v != null && setForm({ ...form, projectId: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-9 text-sm rounded-xl"><SelectValue placeholder="Ninguno" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Ninguno</SelectItem>
                    {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {form.type === 'income' && (
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" checked={form.isPending} onChange={(e) => setForm({ ...form, isPending: e.target.checked })} className="rounded border-white/20 bg-white/5 accent-indigo-500" />
                <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">Pendiente de cobro</span>
              </label>
            )}

            <Button onClick={save} disabled={saving} className="w-full h-9 text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/20">
              {saving ? 'Guardando...' : 'Registrar'}
            </Button>
          </motion.div>

          {/* ── Right Panel with tabs ────────────────────── */}
          <motion.div variants={itemVariants} className="lg:col-span-2 space-y-4">
            {/* Tabs */}
            <div className="flex gap-1 p-1 rounded-2xl border border-white/8 bg-white/3 backdrop-blur-sm">
              {(['transacciones', 'proyectos'] as const).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-all capitalize ${activeTab === tab ? 'bg-card text-foreground shadow-md border border-white/8' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}
                >
                  {tab === 'transacciones' ? 'Transacciones' : 'Desglose por Proyecto'}
                </button>
              ))}
            </div>

            {activeTab === 'transacciones' && (
              <div className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md overflow-hidden">
                <div className="px-5 py-4 border-b border-white/5">
                  <h4 className="text-sm font-semibold">Todas las Transacciones</h4>
                </div>
                <div className="divide-y divide-white/4 max-h-[520px] overflow-y-auto no-scrollbar">
                  {data?.transactions.map((t) => (
                    <div key={t.id} className="flex items-center gap-3 px-5 py-3 hover:bg-white/3 transition-colors group">
                      <div className={`w-1 h-9 rounded-full shrink-0 ${t.type === 'income' ? (t.isPending ? 'bg-orange-400' : 'bg-emerald-400') : 'bg-red-400'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-slate-100 truncate">{t.description}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-white/5 border-white/10">{t.category}</Badge>
                          {t.project && <span className="text-[10px] text-muted-foreground">{t.project.name}</span>}
                          <span className="text-[10px] text-muted-foreground">{formatDate(t.date)}</span>
                          {t.isPending && <span className="text-[10px] text-orange-400 font-semibold">⏳ pendiente</span>}
                        </div>
                      </div>
                      <span className={`font-bold text-sm shrink-0 ${t.type === 'expense' ? 'text-red-400' : t.isPending ? 'text-orange-400' : 'text-emerald-400'}`}>
                        {t.type === 'expense' ? '-' : '+'}{formatMXN(t.amount)}
                      </span>
                      <button className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all" onClick={() => deleteTransaction(t.id)}>
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                  {data?.transactions.length === 0 && (
                    <div className="flex flex-col items-center py-16 text-center">
                      <TrendingUp className="size-8 text-muted-foreground/20 mb-3" />
                      <p className="text-sm text-muted-foreground">Sin transacciones registradas</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'proyectos' && (
              <div className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md overflow-hidden">
                <div className="px-5 py-4 border-b border-white/5">
                  <h4 className="text-sm font-semibold">Desglose por Proyecto</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[10px] text-muted-foreground border-b border-white/5 uppercase tracking-wider">
                        <th className="text-left pb-3 pt-4 px-5">Proyecto</th>
                        <th className="text-right pb-3 pt-4 px-4">Total</th>
                        <th className="text-right pb-3 pt-4 px-4">Cobrado</th>
                        <th className="text-right pb-3 pt-4 px-4">Pendiente</th>
                        <th className="text-right pb-3 pt-4 px-5">%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/4">
                      {projects.filter((p) => p.agencyTransactions && p.agencyTransactions.length > 0).map((p) => {
                        const pIncome = p.agencyTransactions.filter((t) => t.type === 'income' && !t.isPending).reduce((s, t) => s + t.amount, 0)
                        const pPending = p.agencyTransactions.filter((t) => t.type === 'income' && t.isPending).reduce((s, t) => s + t.amount, 0)
                        const pTotal = p.budget ?? pIncome + pPending
                        const pct = pTotal > 0 ? Math.round((pIncome / pTotal) * 100) : 0
                        return (
                          <tr key={p.id} className="hover:bg-white/3 transition-colors">
                            <td className="py-3 px-5">
                              <p className="font-semibold text-slate-100">{p.name}</p>
                              <p className="text-xs text-muted-foreground">{p.clientName}</p>
                            </td>
                            <td className="text-right px-4 font-medium">{formatMXN(pTotal)}</td>
                            <td className="text-right px-4 text-emerald-400 font-semibold">{formatMXN(pIncome)}</td>
                            <td className="text-right px-4 text-orange-400 font-semibold">{pPending > 0 ? formatMXN(pPending) : '—'}</td>
                            <td className="text-right px-5">
                              <span className={`font-bold text-xs px-2 py-0.5 rounded-lg ${pct === 100 ? 'text-emerald-400 bg-emerald-500/10' : 'text-muted-foreground bg-white/5'}`}>{pct}%</span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  {projects.filter((p) => p.agencyTransactions?.length > 0).length === 0 && (
                    <div className="py-16 text-center">
                      <p className="text-sm text-muted-foreground">Sin proyectos con transacciones</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
