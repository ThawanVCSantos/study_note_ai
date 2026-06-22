import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { AppHeader } from '@/components/layout/app-header'
import { GenerationsPanel } from '@/components/workspaces/generations-panel'
import { SourcesPanel } from '@/components/workspaces/sources-panel'
import { TimelinePanel } from '@/components/workspaces/timeline-panel'
import { Skeleton } from '@/components/ui/skeleton'
import { ArtifactViewerProvider } from '@/contexts/artifact-viewer-context'
import { DocumentActionsProvider } from '@/contexts/document-actions-provider'
import { RelativeTimeProvider } from '@/contexts/relative-time-provider'
import { useWorkspace } from '@/hooks/use-workspaces'
import { useWorkspaceRealtime } from '@/hooks/use-workspace-realtime'

export const Route = createFileRoute('/workspaces/$id/')({
  component: WorkspaceDetailPage,
})

function WorkspaceDetailPage() {
  const { t } = useTranslation()
  const { id } = Route.useParams()
  const { data: workspace, isLoading, isError } = useWorkspace(id)

  useWorkspaceRealtime(id)

  if (isLoading) {
    return (
      <>
        <AppHeader />
        <div className="flex h-[calc(100vh-4rem)] min-h-0 flex-col overflow-hidden lg:flex-row">
          <Skeleton className="hidden h-full w-72 shrink-0 lg:block lg:w-80" />
          <Skeleton className="h-full min-h-48 flex-1" />
          <Skeleton className="hidden h-full w-80 shrink-0 lg:block xl:w-96" />
        </div>
      </>
    )
  }

  if (isError || !workspace) {
    return (
      <>
        <AppHeader />
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
          <p className="text-sm text-muted-foreground">{t('workspaces.notFound')}</p>
        </div>
      </>
    )
  }

  return (
    <RelativeTimeProvider interval="medium">
      <DocumentActionsProvider workspaceId={workspace.id}>
        <ArtifactViewerProvider>
          <AppHeader title={workspace.name} />
          <div className="flex h-[calc(100vh-4rem)] min-h-0 flex-col overflow-hidden lg:flex-row">
            <SourcesPanel
              workspaceId={workspace.id}
              documents={workspace.documents}
            />
            <TimelinePanel workspaceId={workspace.id} events={workspace.events} />
            <GenerationsPanel
              workspaceId={workspace.id}
              generations={workspace.generations}
              hasDocuments={workspace.documents.length > 0}
            />
          </div>
        </ArtifactViewerProvider>
      </DocumentActionsProvider>
    </RelativeTimeProvider>
  )
}
