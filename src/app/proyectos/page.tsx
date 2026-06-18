export const dynamic = 'force-dynamic'

import { db } from '@/lib/db'
import { Header } from '@/components/layout/Header'
import { ProyectosClient } from '@/components/projects/ProyectosClient'

export default async function ProyectosPage() {
  const projects = await db.project.findMany({
    include: {
      milestones: true,
      hours: true,
    },
    orderBy: { updatedAt: 'desc' },
  })

  return (
    <div>
      <Header
        title="Proyectos SCAI"
        subtitle="Stratum Company IA"
      />
      <ProyectosClient projects={projects} />
    </div>
  )
}
