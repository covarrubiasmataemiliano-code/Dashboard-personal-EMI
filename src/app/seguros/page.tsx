'use client'
import { useState, useEffect } from 'react'
import { motion, type Variants } from 'framer-motion'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { formatMXN, formatDate, INSURANCE_STATUS, INSURANCE_STATUS_COLOR } from '@/lib/utils'
import {
  Plus, Shield, Trash2, Search, Award, Users, Calendar, Phone, Mail,
  TrendingUp, Activity, ChevronRight,
} from 'lucide-react'

interface Contact {
  id: string; name: string; phone: string | null; email: string | null
  status: string; potentialCommission: number | null; notes: string | null
  followUpDate: string | null; productType: string; premium: number | null; meetingsCount: number
}
interface Data {
  contacts: Contact[]; closed: number; pipeline: number
  commissions: number; totalPremium: number; totalMeetings: number; conversionRate: number
}

const META = 10

const PRODUCT_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; bar: string }> = {
  vida:      { label: 'Vida',               color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20',    bar: 'from-blue-500 to-blue-400' },
  gmm:       { label: 'Gastos Médicos',     color: 'text-rose-400',    bg: 'bg-rose-500/10',    border: 'border-rose-500/20',    bar: 'from-rose-500 to-rose-400' },
  retiro:    { label: 'Retiro',             color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20',  bar: 'from-purple-500 to-purple-400' },
  educacion: { label: 'Educación',          color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', bar: 'from-emerald-500 to-emerald-400' },
  ahorro:    { label: 'Ahorro / Inversión', color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   bar: 'from-amber-500 to-amber-400' },
}

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string; dot: string; funnelBg: string; funnelText: string }> = {
  lead:      { label: 'Lead',       color: 'text-slate-400',  bg: 'bg-slate-500/10',  border: 'border-slate-500/20',  dot: 'bg-slate-400',  funnelBg: 'bg-slate-500/15',  funnelText: 'text-slate-400' },
  contacted: { label: 'Contactado', color: 'text-sky-400',    bg: 'bg-sky-500/10',    border: 'border-sky-500/20',    dot: 'bg-sky-400',    funnelBg: 'bg-sky-500/15',    funnelText: 'text-sky-400' },
  quoted:    { label: 'Cotizado',   color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', dot: 'bg-orange-400', funnelBg: 'bg-orange-500/15', funnelText: 'text-orange-400' },
  closed:    { label: 'Cerrado',    color: 'text-emerald-400',bg: 'bg-emerald-500/10',border: 'border-emerald-500/20',dot: 'bg-emerald-400',funnelBg: 'bg-emerald-500/15',funnelText: 'text-emerald-400' },
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 85, damping: 18 } },
}

export default function SegurosPage() {
  const [data, setData] = useState<Data | null>(null)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({
    name: '', phone: '', email: '', status: 'lead',
    potentialCommission: '', premium: '', productType: 'vida', notes: '', followUpDate: '',
  })

  const load = async () => { const res = await fetch('/api/insurance'); setData(await res.json()) }
  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.name) return
    setSaving(true)
    await fetch('/api/insurance', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, potentialCommission: form.potentialCommission ? parseFloat(form.potentialCommission) : undefined, premium: form.premium ? parseFloat(form.premium) : undefined, meetingsCount: 0 }),
    })
    setForm({ name: '', phone: '', email: '', status: 'lead', potentialCommission: '', premium: '', productType: 'vida', notes: '', followUpDate: '' })
    setOpen(false); await load(); setSaving(false)
  }

  const updateContact = async (id: string, fields: Partial<Contact>) => {
    await fetch(`/api/insurance/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields) })
    await load()
  }

  const deleteContact = async (id: string) => {
    if (!confirm('¿Eliminar este prospecto?')) return
    await fetch(`/api/insurance/${id}`, { method: 'DELETE' }); await load()
  }

  async function incrementMeetings(id: string, current: number) {
    await updateContact(id, { meetingsCount: current + 1 })
  }

  const closed = data?.closed ?? 0
  const progressPct = Math.min(100, Math.round((closed / META) * 100))
  const totalContacts = data?.contacts.length ?? 0

  const funnelSteps = [
    { key: 'lead',      label: '1. Prospecto inicial (Lead)',          status: 'lead' },
    { key: 'contacted', label: '2. Contactado (Cita de Conexión)',     status: 'contacted' },
    { key: 'quoted',    label: '3. Cotizado / Propuesta',              status: 'quoted' },
    { key: 'closed',    label: '4. Cerrado (Póliza Emitida)',          status: 'closed' },
  ]

  const filteredContacts = data?.contacts.filter((c) => {
    const term = search.toLowerCase()
    return c.name.toLowerCase().includes(term) || (c.phone && c.phone.includes(term)) || (c.notes && c.notes.toLowerCase().includes(term))
  }) ?? []

  return (
    <div>
      <Header
        title="Asesoría de Seguros"
        subtitle="Pipeline CRM · Seguros Monterrey NYL"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:-translate-y-0.5" />}>
              <Plus className="size-4" /> Nuevo Prospecto
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px]">
              <DialogHeader><DialogTitle>Agregar Prospecto de Seguros</DialogTitle></DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1"><Label className="text-xs">Nombre Completo *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Juan Pérez" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label className="text-xs">Teléfono</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="444 123 4567" /></div>
                  <div className="space-y-1"><Label className="text-xs">Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="juan@gmail.com" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Ramo de Seguro</Label>
                    <Select value={form.productType} onValueChange={(v) => v != null && setForm({ ...form, productType: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vida">Vida</SelectItem>
                        <SelectItem value="gmm">Gastos Médicos (GMM)</SelectItem>
                        <SelectItem value="retiro">Retiro (Imagina Ser)</SelectItem>
                        <SelectItem value="educacion">Educación (Segubeca)</SelectItem>
                        <SelectItem value="ahorro">Ahorro / Inversión</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Estado Inicial</Label>
                    <Select value={form.status} onValueChange={(v) => v != null && setForm({ ...form, status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lead">Lead</SelectItem>
                        <SelectItem value="contacted">Contactado (Cita 1)</SelectItem>
                        <SelectItem value="quoted">Cotizado (Presentación)</SelectItem>
                        <SelectItem value="closed">Cerrado ✓</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label className="text-xs">Prima Anual Estimada (MXN)</Label><Input type="number" value={form.premium} onChange={(e) => setForm({ ...form, premium: e.target.value })} placeholder="35000" /></div>
                  <div className="space-y-1"><Label className="text-xs">Comisión Potencial (MXN)</Label><Input type="number" value={form.potentialCommission} onChange={(e) => setForm({ ...form, potentialCommission: e.target.value })} placeholder="12000" /></div>
                </div>
                <div className="space-y-1"><Label className="text-xs">Próxima Fecha de Seguimiento</Label><Input type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} /></div>
                <div className="space-y-1"><Label className="text-xs">Notas / Necesidades detectadas</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Tiene familia, busca ahorro deducible..." rows={2} /></div>
                <Button onClick={save} disabled={saving} className="w-full mt-2">{saving ? 'Guardando...' : 'Registrar Prospecto'}</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="p-6 space-y-5 relative">
        <div className="absolute top-0 left-1/4 w-[300px] h-[300px] bg-emerald-600/5 rounded-full blur-[80px] pointer-events-none" />

        {/* ── KPI Strip ──────────────────────────────────── */}
        <motion.div variants={containerVariants} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Closed + Progress */}
          <motion.div variants={itemVariants} className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur-md p-4 col-span-2 md:col-span-1">
            <div className="flex items-center justify-between mb-3">
              <div className="p-1.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20"><Award className="size-3.5 text-emerald-400" /></div>
              <span className="text-xs font-bold text-emerald-400">{progressPct}%</span>
            </div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Ventas Cerradas</p>
            <p className="text-xl font-extrabold text-emerald-400 leading-none">{closed}<span className="text-xs text-muted-foreground font-normal ml-1">/{META} pólizas</span></p>
            <div className="mt-2.5 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div initial={{ width: 0 }} animate={{ width: `${progressPct}%` }} transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }} className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" />
            </div>
            <p className="text-[9px] text-muted-foreground mt-1">meta inicial</p>
          </motion.div>

          {[
            { icon: TrendingUp, label: 'Prima API', value: formatMXN(data?.totalPremium ?? 0), color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/20', sub: 'ventas acumuladas' },
            { icon: Shield,     label: 'Comisiones', value: formatMXN(data?.commissions ?? 0), color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20', sub: 'ingresos reales' },
            { icon: Activity,   label: 'Citas',      value: (data?.totalMeetings ?? 0).toString(), color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', sub: 'actividad registrada' },
            { icon: Users,      label: 'Conversión', value: `${data?.conversionRate ?? 0}%`, color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', sub: `${data?.pipeline ?? 0} en pipeline` },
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

        {/* ── Funnel + Product Mix ─────────────────────── */}
        <motion.div variants={containerVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Funnel */}
          <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-indigo-400" />
              <h4 className="text-sm font-semibold">Embudo de Conversión</h4>
            </div>
            <div className="space-y-2.5">
              {funnelSteps.map((step) => {
                const count = data?.contacts.filter((c) => c.status === step.status).length ?? 0
                const pct = totalContacts > 0 ? Math.round((count / totalContacts) * 100) : 0
                const cfg = STATUS_CFG[step.status]
                return (
                  <div key={step.key}>
                    <div className="flex justify-between items-center text-xs mb-1 px-1">
                      <span className="font-medium text-muted-foreground">{step.label}</span>
                      <span className={`font-bold ${cfg.color}`}>{count} ({pct}%)</span>
                    </div>
                    <div className="h-7 bg-white/3 rounded-xl overflow-hidden border border-white/5 flex items-center">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(totalContacts > 0 ? 15 : 0, pct)}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                        className={`h-full ${cfg.funnelBg} flex items-center px-3`}
                      >
                        <span className={`text-xs font-bold ${cfg.funnelText}`}>{count}</span>
                      </motion.div>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>

          {/* Product Mix */}
          <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="size-4 text-emerald-400" />
              <h4 className="text-sm font-semibold">Cartera por Ramo</h4>
            </div>
            <div className="space-y-3">
              {Object.entries(PRODUCT_CONFIG).map(([key, cfg]) => {
                const count = data?.contacts.filter((c) => c.productType === key).length ?? 0
                const closedCount = data?.contacts.filter((c) => c.productType === key && c.status === 'closed').length ?? 0
                const pct = totalContacts > 0 ? Math.round((count / totalContacts) * 100) : 0
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${cfg.bg} border ${cfg.border}`} />
                        <span className={cfg.color}>{cfg.label}</span>
                      </span>
                      <span className="text-muted-foreground">{count} prospectos · {closedCount} cerrados · {pct}%</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 1, ease: 'easeOut', delay: 0.4 }}
                        className={`h-full rounded-full bg-gradient-to-r ${cfg.bar}`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </motion.div>

        {/* ── CRM Contact List ─────────────────────────── */}
        <motion.div variants={itemVariants} className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-indigo-400" />
              <h4 className="text-sm font-semibold">Gestor de Prospectos y Clientes (CRM)</h4>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <input
                placeholder="Buscar prospectos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-9 pl-9 pr-4 text-sm bg-white/5 border border-white/8 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
              />
            </div>
          </div>

          {totalContacts === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                <Shield className="size-7 text-emerald-400/60" />
              </div>
              <p className="text-sm font-bold text-foreground">Sin prospectos todavía</p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">Agrega tu primer prospecto para empezar el pipeline</p>
              <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition-all">
                <Plus className="size-4" /> Agregar Primer Prospecto
              </button>
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">Sin prospectos que coincidan con la búsqueda.</div>
          ) : (
            <div className="divide-y divide-white/4">
              {filteredContacts.map((c) => {
                const prodCfg = PRODUCT_CONFIG[c.productType] ?? PRODUCT_CONFIG.vida
                const stCfg = STATUS_CFG[c.status] ?? STATUS_CFG.lead
                return (
                  <div key={c.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 gap-4 hover:bg-white/3 transition-colors group">
                    {/* Left info */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-100">{c.name}</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${prodCfg.bg} ${prodCfg.border} ${prodCfg.color}`}>
                          {prodCfg.label}
                        </span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${stCfg.bg} ${stCfg.border} ${stCfg.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${stCfg.dot} ${c.status === 'closed' ? '' : 'animate-pulse'}`} />
                          {stCfg.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        {c.phone && <span className="flex items-center gap-1"><Phone className="size-3" />{c.phone}</span>}
                        {c.email && <span className="flex items-center gap-1"><Mail className="size-3" />{c.email}</span>}
                        {c.followUpDate && <span className="flex items-center gap-1"><Calendar className="size-3" />Seguimiento: {formatDate(c.followUpDate)}</span>}
                      </div>
                      {c.notes && <p className="text-xs text-muted-foreground/80 bg-white/3 border border-white/5 px-3 py-2 rounded-xl leading-relaxed">{c.notes}</p>}
                    </div>

                    {/* Right controls */}
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      {/* Financial */}
                      {(c.premium !== null && c.premium > 0 || c.potentialCommission !== null && c.potentialCommission > 0) && (
                        <div className="text-right text-xs space-y-0.5">
                          {c.premium !== null && c.premium > 0 && <p className="text-muted-foreground">Prima: <span className="text-slate-200 font-semibold">{formatMXN(c.premium)}</span></p>}
                          {c.potentialCommission !== null && c.potentialCommission > 0 && (
                            <p className={c.status === 'closed' ? 'text-emerald-400 font-bold' : 'text-muted-foreground'}>
                              Comisión: {formatMXN(c.potentialCommission)}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Meetings counter */}
                      <div className="flex items-center gap-1.5 bg-white/5 border border-white/8 px-3 py-1.5 rounded-xl">
                        <div className="text-center min-w-[40px]">
                          <p className="text-[9px] text-muted-foreground leading-none uppercase tracking-wider">Citas</p>
                          <p className="text-sm font-bold leading-tight">{c.meetingsCount ?? 0}</p>
                        </div>
                        <button onClick={() => incrementMeetings(c.id, c.meetingsCount ?? 0)} className="p-1 rounded-lg text-indigo-400 hover:bg-indigo-500/15 transition-colors">
                          <Plus className="size-3.5" />
                        </button>
                      </div>

                      {/* Product selector */}
                      <Select value={c.productType} onValueChange={(v) => v != null && updateContact(c.id, { productType: v })}>
                        <SelectTrigger className="w-28 h-8 text-xs bg-white/5 border-white/10 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vida">Vida</SelectItem>
                          <SelectItem value="gmm">GMM</SelectItem>
                          <SelectItem value="retiro">Retiro</SelectItem>
                          <SelectItem value="educacion">Educación</SelectItem>
                          <SelectItem value="ahorro">Ahorro</SelectItem>
                        </SelectContent>
                      </Select>

                      {/* Status selector */}
                      <Select value={c.status} onValueChange={(v) => v != null && updateContact(c.id, { status: v })}>
                        <SelectTrigger className="w-32 h-8 text-xs bg-white/5 border-white/10 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lead">Lead</SelectItem>
                          <SelectItem value="contacted">Contactado</SelectItem>
                          <SelectItem value="quoted">Cotizado</SelectItem>
                          <SelectItem value="closed">Cerrado ✓</SelectItem>
                        </SelectContent>
                      </Select>

                      {/* Delete */}
                      <button onClick={() => deleteContact(c.id)} className="p-2 rounded-xl text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100">
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  )
}
