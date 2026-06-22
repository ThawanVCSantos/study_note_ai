import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { PressableSurface } from '@/components/interaction/pressable-surface'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { WorkspaceCard } from '@/components/workspaces/workspace-card'
import type { Workspace } from '@/types/workspace'
import { cn } from '@/lib/utils'

type WorkspaceGridProps = {
  workspaces: Workspace[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  onCreateClick: () => void
}

function CreateWorkspaceCard({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      onClick={onClick}
      className="h-full w-full appearance-none rounded-xl bg-transparent p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <PressableSurface className="h-full rounded-xl">
        <Card
          className={cn(
            'flex h-full min-h-28 cursor-pointer items-center justify-center border border-dashed border-border bg-card transition-[border-color,transform] duration-200',
            'ring-0 hover:border-primary/40 active:scale-[0.99]',
          )}
        >
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <div className="flex size-10 items-center justify-center rounded-lg border border-dashed border-border">
              <Plus className="size-5" />
            </div>
            <span className="text-sm font-medium">{t('workspaces.new')}</span>
          </div>
        </Card>
      </PressableSurface>
    </button>
  )
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-28 rounded-xl" />
      ))}
    </div>
  )
}

export function WorkspaceGrid({
  workspaces,
  isLoading,
  isError,
  onRetry,
  onCreateClick,
}: WorkspaceGridProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return <LoadingGrid />
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">{t('workspaces.loadError')}</p>
        <button
          type="button"
          onClick={onRetry}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {t('common.retry')}
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <CreateWorkspaceCard onClick={onCreateClick} />
      {workspaces.map((workspace) => (
        <WorkspaceCard key={workspace.id} workspace={workspace} />
      ))}
    </div>
  )
}
