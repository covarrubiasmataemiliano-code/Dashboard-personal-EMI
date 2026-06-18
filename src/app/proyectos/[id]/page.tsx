import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProjectSummaryTab } from '@/components/projects/detail/ProjectSummaryTab'
import { ProjectMilestonesTab } from '@/components/projects/detail/ProjectMilestonesTab'
import { PROJECT_STATUS, PROJECT_STATUS_COLOR } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { DeleteProjectButton } from '@/components/projects/DeleteProjectButton'

export default async function ProyectoDetailPage({ params }: { params: { id: string } }) {
  const project = await db.project.findUnique({
    where: { id: params.id },
    include: {
      milestones: { orderBy: { order: 'asc' } },
      team: true,
      documents: { orderBy: { createdAt: 'desc' } },
      tasks: { orderBy: [{ completed: 'asc' }, { order: 'asc' }] },
      agencyTransactions: { orderBy: { date: 'desc' } },
    },
  })

  if (!project) notFound()

  return (
    <div>
      <Header
        title={project.name}
        subtitle={project.clientName ?? undefined}
        backHref="/proyectos"
        action={
          <div className="flex items-center gap-3">
            <Badge className={PROJECT_STATUS_COLOR[project.status]} variant="secondary">
              {PROJECT_STATUS[project.status]}
            </Badge>
            <DeleteProjectButton
              projectId={project.id}
              projectName={project.name}
              variant="button"
              redirectTo="/proyectos"
            />
          </div>
        }
      />

      <Tabs defaultValue="resumen">
        <div className="border-b border-border px-6">
          <TabsList
            variant="line"
            className="rounded-none h-auto pb-0 bg-transparent gap-0 w-fit"
          >
            <TabsTrigger value="resumen" className="rounded-none h-10 px-4">
              Resumen
            </TabsTrigger>
            <TabsTrigger value="plan" className="rounded-none h-10 px-4">
              Plan de Trabajo
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="p-6">
          <TabsContent value="resumen">
            <ProjectSummaryTab project={project} />
          </TabsContent>

          <TabsContent value="plan">
            <ProjectMilestonesTab projectId={project.id} milestones={project.milestones} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
