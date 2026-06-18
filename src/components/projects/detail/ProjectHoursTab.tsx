'use client'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Trash2, Clock } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Hour {
  id: string
  date: Date
  hours: number
  description: string | null
}

interface Props {
  projectId: string
  hours: Hour[]
}

export function ProjectHoursTab({ projectId, hours: initial }: Props) {
  const [hours, setHours] = useState(initial)
  const [form, setForm] = useState({ hours: '', description: '', date: new Date().toISOString().split('T')[0] })
  const [saving, setSaving] = useState(false)

  const total = hours.reduce((s, h) => s + h.hours, 0)

  const add = async () => {
    if (!form.hours) return
    setSaving(true)
    const res = await fetch(`/api/projects/${projectId}/hours`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hours: parseFloat(form.hours), description: form.description, date: form.date }),
    })
    const h = await res.json()
    setHours((prev) => [h, ...prev])
    setForm({ hours: '', description: '', date: new Date().toISOString().split('T')[0] })
    setSaving(false)
  }

  const remove = async (id: string) => {
    await fetch(`/api/projects/${projectId}/hours`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hourId: id }),
    })
    setHours((prev) => prev.filter((h) => h.id !== id))
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Total acumulado: {total}h
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="space-y-1">
              <Label className="text-xs">Fecha</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Horas</Label>
              <Input
                type="number"
                step="0.5"
                min="0.5"
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
                placeholder="2.5"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Descripción</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="qué hiciste"
                onKeyDown={(e) => e.key === 'Enter' && add()}
              />
            </div>
          </div>
          <Button onClick={add} disabled={saving} size="sm">
            {saving ? 'Guardando...' : 'Registrar horas'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          {hours.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No hay horas registradas todavía
            </p>
          ) : (
            <div className="space-y-1">
              {hours.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground text-xs w-20 shrink-0">{formatDate(h.date)}</span>
                    <span className="font-medium w-12 shrink-0">{h.hours}h</span>
                    <span className="text-muted-foreground">{h.description}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => remove(h.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
