'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, type Variants } from 'framer-motion'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { formatMXN, formatDate } from '@/lib/utils'
import { TrendingUp, TrendingDown, Wallet, Trash2, Plus, Tag, X } from 'lucide-react'

interface Transaction {
  id: string
  type: string
  amount: number
  description: string
  category: string
  date: string
}

interface Data {
  transactions: Transaction[]
  balance: number
  income: number
  expense: number
  initialBalance: number
}

const STORAGE_KEY = 'personal-categories'

function loadStoredCategories(): string[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}
function saveStoredCategories(cats: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cats))
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 90, damping: 18 } },
}

export default function FinanzasPersonalPage() {
  const [data, setData] = useState<Data | null>(null)
  const [form, setForm] = useState({
    type: 'expense', amount: '', description: '',
    category: '', date: new Date().toISOString().split('T')[0],
  })
  const [saving, setSaving] = useState(false)
  const [myCategories, setMyCategories] = useState<string[]>([])
  const [newCatInput, setNewCatInput] = useState('')
  const [showCatDropdown, setShowCatDropdown] = useState(false)
  const catRef = useRef<HTMLDivElement>(null)

  const load = async () => {
    const res = await fetch('/api/personal-transactions')
    setData(await res.json())
  }

  useEffect(() => { load(); setMyCategories(loadStoredCategories()) }, [])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setShowCatDropdown(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const addCategory = () => {
    const trimmed = newCatInput.trim().toLowerCase()
    if (!trimmed || myCategories.includes(trimmed)) return
    const updated = [...myCategories, trimmed]
    setMyCategories(updated); saveStoredCategories(updated); setNewCatInput('')
  }

  const removeCategory = (cat: string) => {
    const updated = myCategories.filter((c) => c !== cat)
    setMyCategories(updated); saveStoredCategories(updated)
    if (form.category === cat) setForm({ ...form, category: '' })
  }

  const save = async () => {
    if (!form.amount || !form.description) return
    const cat = form.category.trim() || 'sin categoría'
    setSaving(true)
    if (cat !== 'sin categoría' && !myCategories.includes(cat)) {
      const updated = [...myCategories, cat]
      setMyCategories(updated); saveStoredCategories(updated)
    }
    await fetch('/api/personal-transactions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, category: cat, amount: parseFloat(form.amount) }),
    })
    setForm({ type: 'expense', amount: '', description: '', category: '', date: new Date().toISOString().split('T')[0] })
    await load(); setSaving(false)
  }

  const deleteTransaction = async (id: string) => {
    await fetch(`/api/personal-transactions/${id}`, { method: 'DELETE' }); await load()
  }

  const suggestions = myCategories.filter(
    (c) => form.category.length > 0 && c.includes(form.category.toLowerCase()) && c !== form.category.toLowerCase()
  )

  const balance = data?.balance ?? 0
  const income = data?.income ?? 0
  const expense = data?.expense ?? 0

  return (
    <div>
      <Header title="Finanzas Personales" subtitle="Balance y transacciones personales" />
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="p-6 space-y-5 relative">
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-emerald-600/5 rounded-full blur-[80px] pointer-events-none" />

        {/* ── KPI Strip ──────────────────────────────────── */}
        <motion.div variants={containerVariants} className="grid grid-cols-3 gap-4">
          {[
            { icon: Wallet,      label: 'Balance Actual',  value: formatMXN(balance),  color: balance >= 0 ? 'text-emerald-400' : 'text-red-400', bg: balance >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10', border: balance >= 0 ? 'border-emerald-500/20' : 'border-red-500/20', sub: `Saldo inicial: ${formatMXN(data?.initialBalance ?? 0)}` },
            { icon: TrendingUp,  label: 'Total Ingresos',  value: formatMXN(income),   color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', sub: 'ingresos registrados' },
            { icon: TrendingDown,label: 'Total Gastos',    value: formatMXN(expense),  color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20',     sub: 'gastos registrados' },
          ].map((k) => (
            <motion.div
              key={k.label}
              variants={itemVariants}
              className="relative overflow-hidden rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 group hover:border-white/15 transition-all duration-300"
            >
              <div className={`inline-flex p-2 rounded-xl border ${k.bg} ${k.border} mb-3 group-hover:scale-110 transition-transform duration-300`}>
                <k.icon className={`size-4 ${k.color}`} />
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">{k.label}</p>
              <p className={`text-2xl font-extrabold ${k.color} leading-none`}>{k.value}</p>
              <p className="text-[10px] text-muted-foreground mt-1.5">{k.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* ── Form Panel ──────────────────────────────── */}
          <motion.div variants={itemVariants} className="lg:col-span-1 space-y-4">
            <div className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Plus className="size-4 text-indigo-400" />
                <h4 className="text-sm font-semibold">Registrar Transacción</h4>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Tipo</Label>
                  <Select value={form.type} onValueChange={(v) => v != null && setForm({ ...form, type: v, category: '' })}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-9 text-sm rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">💚 Ingreso</SelectItem>
                      <SelectItem value="expense">🔴 Gasto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Monto (MXN)</Label>
                  <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="500" onKeyDown={(e) => e.key === 'Enter' && save()} className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Descripción</Label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="ej. Uber, Netflix..." onKeyDown={(e) => e.key === 'Enter' && save()} className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
              </div>

              <div className="space-y-1.5" ref={catRef}>
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Categoría</Label>
                <div className="relative">
                  <Input
                    value={form.category}
                    onChange={(e) => { setForm({ ...form, category: e.target.value }); setShowCatDropdown(true) }}
                    onFocus={() => setShowCatDropdown(true)}
                    placeholder="ej. comida, gimnasio..."
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save() } }}
                    className="bg-white/5 border-white/10 h-9 text-sm rounded-xl"
                  />
                  {showCatDropdown && (myCategories.length > 0 || suggestions.length > 0) && (
                    <div className="absolute z-10 w-full mt-1 bg-popover border border-border/60 rounded-xl shadow-lg overflow-hidden">
                      {(form.category.length === 0 ? myCategories : suggestions).map((c) => (
                        <button key={c} type="button" className="w-full text-left px-3 py-1.5 text-sm hover:bg-accent transition-colors" onClick={() => { setForm({ ...form, category: c }); setShowCatDropdown(false) }}>
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground">Se guarda automáticamente al registrar</p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Fecha</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="bg-white/5 border-white/10 h-9 text-sm rounded-xl" />
              </div>

              <Button
                onClick={save} disabled={saving}
                className="w-full h-9 text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/20"
              >
                {saving ? <><span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin mr-2" />Guardando...</> : 'Registrar Transacción'}
              </Button>
            </div>

            {/* Categories */}
            <div className="rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Tag className="size-4 text-indigo-400" />
                <h4 className="text-sm font-semibold">Mis Categorías</h4>
              </div>
              <div className="flex gap-2">
                <Input value={newCatInput} onChange={(e) => setNewCatInput(e.target.value)} placeholder="Nueva categoría..." className="bg-white/5 border-white/10 text-sm h-8 rounded-xl" onKeyDown={(e) => e.key === 'Enter' && addCategory()} />
                <button onClick={addCategory} className="h-8 w-8 flex items-center justify-center rounded-xl bg-white/8 border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/15 transition-all">
                  <Plus className="size-3.5" />
                </button>
              </div>
              {myCategories.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-2">Se crean solas al registrar</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {myCategories.map((cat) => (
                    <span key={cat} className="flex items-center gap-1 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-xs text-foreground">
                      {cat}
                      <button onClick={() => removeCategory(cat)} className="text-muted-foreground hover:text-red-400 transition-colors">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* ── Transactions List ─────────────────────── */}
          <motion.div variants={itemVariants} className="lg:col-span-2 rounded-2xl border border-white/8 bg-card/60 backdrop-blur-md overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5">
              <h4 className="text-sm font-semibold">Transacciones Recientes</h4>
            </div>
            <div className="divide-y divide-white/4 max-h-[600px] overflow-y-auto no-scrollbar">
              {data?.transactions.map((t) => (
                <div key={t.id} className="flex items-center gap-3 px-5 py-3 hover:bg-white/3 transition-colors group">
                  <div className={`w-1 h-9 rounded-full shrink-0 ${t.type === 'income' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-100 truncate">{t.description}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className={`text-[10px] py-0 px-1.5 ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                        {t.category}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">{formatDate(t.date)}</span>
                    </div>
                  </div>
                  <span className={`font-bold text-sm shrink-0 ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatMXN(t.amount)}
                  </span>
                  <button className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all" onClick={() => deleteTransaction(t.id)}>
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
              {data?.transactions.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Wallet className="size-8 text-muted-foreground/20 mb-3" />
                  <p className="text-sm text-muted-foreground">Sin transacciones registradas</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
