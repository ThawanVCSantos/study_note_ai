import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { AppHeader } from '@/components/layout/app-header'
import { CreateWorkspaceDialog } from '@/components/workspaces/create-workspace-dialog'
import { WorkspaceGrid } from '@/components/workspaces/workspace-grid'
import { useWorkspaces } from '@/hooks/use-workspaces'

export const Route = createFileRoute('/workspaces/')({
  component: WorkspacesPage,
})

function WorkspacesPage() {
  const { t } = useTranslation()
  const [dialogOpen, setDialogOpen] = useState(false)
  const { data, isLoading, isError, refetch } = useWorkspaces()

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">{t('workspaces.title')}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t('workspaces.description')}</p>
        </div>

        <WorkspaceGrid
          workspaces={data ?? []}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          onCreateClick={() => setDialogOpen(true)}
        />
      </main>

      <CreateWorkspaceDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  )
}
