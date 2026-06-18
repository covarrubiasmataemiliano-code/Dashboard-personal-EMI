'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Trash2, Loader2 } from 'lucide-react'

interface DeleteProjectButtonProps {
  projectId: string
  projectName: string
  variant?: 'icon' | 'button'
  redirectTo?: string
}

export function DeleteProjectButton({
  projectId,
  projectName,
  variant = 'button',
  redirectTo,
}: DeleteProjectButtonProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const confirmed = window.confirm(`¿Estás seguro de que deseas eliminar el proyecto "${projectName}"? Esta acción no se puede deshacer y eliminará todos sus hitos y tareas asociadas.`)
    if (!confirmed) return

    setIsDeleting(true)
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        router.refresh()
        if (redirectTo) {
          router.push(redirectTo)
        }
      } else {
        alert('Error al intentar eliminar el proyecto')
        setIsDeleting(false)
      }
    } catch {
      alert('Error de conexión al intentar eliminar el proyecto')
      setIsDeleting(false)
    }
  }

  if (variant === 'icon') {
    return (
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="p-1.5 rounded-md text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
        title="Eliminar proyecto"
      >
        {isDeleting ? (
          <Loader2 className="h-4 w-4 animate-spin text-red-400" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </button>
    )
  }

  return (
    <Button
      variant="outline"
      onClick={handleDelete}
      disabled={isDeleting}
      className="border-red-500/30 text-red-400 hover:text-red-300 hover:bg-red-500/10 hover:border-red-500/50 flex items-center gap-1.5 h-8 text-xs font-semibold"
    >
      {isDeleting ? (
        <>
          <Loader2 className="h-3 w-3 animate-spin" />
          Eliminando...
        </>
      ) : (
        <>
          <Trash2 className="h-3.5 w-3.5" />
          Eliminar Proyecto
        </>
      )}
    </Button>
  )
}
