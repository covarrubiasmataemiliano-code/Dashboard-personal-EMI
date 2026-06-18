'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, Trash2, Pencil, Check, X, Loader2 } from 'lucide-react'

interface Milestone {
  id: string
  projectId?: string
  title: string
  description: string | null
  completed: boolean
  dueDate: Date | null
  order: number
}

interface Props {
  projectId: string
  milestones: Milestone[]
}

export function ProjectMilestonesTab({ projectId, milestones: initial }: Props) {
  const router = useRouter()
  const [milestones, setMilestones] = useState(initial)
  const [newTitle, setNewTitle] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Sync state if initial prop updates from server and no unsaved edits exist
  useEffect(() => {
    if (!isDirty) {
      setMilestones(initial)
    }
  }, [initial, isDirty])

  const toggle = (milestone: Milestone) => {
    const updated = { ...milestone, completed: !milestone.completed }
    setMilestones((prev) => prev.map((m) => (m.id === milestone.id ? updated : m)))
    setIsDirty(true)
  }

  const deleteMilestone = (id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id))
    setIsDirty(true)
  }

  const startEdit = (milestone: Milestone) => {
    setEditingId(milestone.id)
    setEditTitle(milestone.title)
  }

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) {
      setEditingId(null)
      return
    }
    setMilestones((prev) => prev.map((m) => (m.id === id ? { ...m, title: editTitle } : m)))
    setEditingId(null)
    setIsDirty(true)
  }

  const addMilestone = () => {
    if (!newTitle.trim()) return
    const tempId = `temp-${Date.now()}`
    const newM: Milestone = {
      id: tempId,
      projectId,
      title: newTitle.trim(),
      description: null,
      completed: false,
      dueDate: null,
      order: milestones.length + 1,
    }
    setMilestones((prev) => [...prev, newM])
    setNewTitle('')
    setIsDirty(true)
  }

  const discardChanges = () => {
    setMilestones(initial)
    setNewTitle('')
    setEditingId(null)
    setIsDirty(false)
  }

  const saveChanges = async () => {
    let currentMilestones = milestones

    // Auto-save inline edits if any are active
    if (editingId && editTitle.trim()) {
      currentMilestones = currentMilestones.map((m) =>
        m.id === editingId ? { ...m, title: editTitle } : m
      )
      setEditingId(null)
    }

    // Auto-add "Agregar paso..." input if it contains text
    if (newTitle.trim()) {
      const tempId = `temp-${Date.now()}`
      const newM: Milestone = {
        id: tempId,
        projectId,
        title: newTitle.trim(),
        description: null,
        completed: false,
        dueDate: null,
        order: currentMilestones.length + 1,
      }
      currentMilestones = [...currentMilestones, newM]
      setNewTitle('')
    }

    setMilestones(currentMilestones)
    setIsSaving(true)

    try {
      const res = await fetch(`/api/projects/${projectId}/milestones`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ milestones: currentMilestones }),
      })

      if (res.ok) {
        setIsDirty(false)
        router.refresh()
      } else {
        alert('Error al guardar el plan de trabajo')
      }
    } catch {
      alert('Error de conexión al guardar el plan de trabajo')
    } finally {
      setIsSaving(false)
    }
  }

  const completed = milestones.filter((m) => m.completed).length
  const progress = milestones.length > 0 ? Math.round((completed / milestones.length) * 100) : 0

  return (
    <Card className="transition-all duration-300">
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CardTitle className="text-sm font-semibold">
              Plan de Trabajo — {completed}/{milestones.length} completados ({progress}%)
            </CardTitle>
            {isDirty && (
              <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-500 ring-1 ring-inset ring-amber-500/20 animate-pulse">
                Cambios sin guardar
              </span>
            )}
          </div>
          {isDirty && (
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={discardChanges}
                disabled={isSaving}
                className="h-8 text-xs font-medium transition-colors hover:bg-accent"
              >
                Descartar
              </Button>
              <Button
                size="sm"
                onClick={saveChanges}
                disabled={isSaving}
                className="h-8 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-sm flex items-center gap-1.5"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  'Guardar Plan'
                )}
              </Button>
            </div>
          )}
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden mt-3">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-1.5 pt-4">
        {milestones.map((m) => (
          <div
            key={m.id}
            className="group flex items-center gap-3 p-2.5 rounded-md hover:bg-accent/40 transition-colors"
          >
            <Checkbox
              checked={m.completed}
              onCheckedChange={() => toggle(m)}
              className="shrink-0 transition-transform active:scale-95"
            />

            {editingId === m.id ? (
              <div className="flex flex-1 items-center gap-2 min-w-0">
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(m.id)
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                  autoFocus
                  className="h-8 text-sm focus-visible:ring-1"
                />
                <button
                  onClick={() => saveEdit(m.id)}
                  className="p-1.5 rounded-md text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                  title="Aceptar"
                >
                  <Check className="size-4" />
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  title="Cancelar"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <>
                <p
                  className={`flex-1 text-sm transition-all duration-300 ${
                    m.completed ? 'line-through text-muted-foreground/70' : 'text-foreground'
                  }`}
                >
                  {m.title}
                </p>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  <button
                    onClick={() => startEdit(m)}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    title="Editar paso"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    onClick={() => deleteMilestone(m.id)}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title="Eliminar paso"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}

        {milestones.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-6">
            No hay pasos definidos en el plan de trabajo. Agrega uno abajo.
          </p>
        )}

        <div className="flex gap-2 pt-4 border-t border-border/40 mt-2">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Agregar paso al plan..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addMilestone()
              }
            }}
            className="h-9 text-sm"
          />
          <Button
            onClick={addMilestone}
            disabled={isSaving}
            size="sm"
            className="h-9 w-9 shrink-0"
            title="Agregar paso"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
