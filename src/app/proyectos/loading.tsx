import { Loader2 } from 'lucide-react'

export default function Loading() {
  return (
    <div className="h-[80vh] w-full flex flex-col items-center justify-center space-y-4 text-muted-foreground">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm font-medium animate-pulse">Cargando la sección... (compilando en desarrollo)</p>
    </div>
  )
}
