import { CheckCircle2, Loader2, MoreHorizontal, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { RelativeTime } from '@/components/common/relative-time'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useArtifactViewer } from '@/contexts/artifact-viewer-context'
import { useValueTransition } from '@/hooks/use-value-transition'
import { getOpenableArtifacts } from '@/lib/artifact-helpers'
import { getArtifactTypeLabel, getArtifactTypesLabel } from '@/lib/generation-labels'
import { badgeUpdateClass, listItemEnterClass } from '@/lib/motion'
import type { Artifact, Generation } from '@/types/generation'
import { cn } from '@/lib/utils'

type GenerationItemProps = {
  generation: Generation
  isEntering?: boolean
}

export function GenerationItem({ generation, isEntering = false }: GenerationItemProps) {
  const { t } = useTranslation()
  const { openArtifact, openArtifacts } = useArtifactViewer()
  const isActive = generation.status === 'PENDING' || generation.status === 'RUNNING'
  const isFailed = generation.status === 'FAILED'
  const artifactTypes = generation.artifacts.map((artifact) => artifact.type)
  const openableArtifacts = getOpenableArtifacts(generation)
  const isOpenable = openableArtifacts.length > 0
  const isStatusTransitioning = useValueTransition(generation.status)

  const handleOpen = () => {
    if (openableArtifacts.length === 1) {
      openArtifact(openableArtifacts[0])
      return
    }

    openArtifacts(openableArtifacts)
  }

  const handleOpenArtifact = (artifact: Artifact) => {
    openArtifact(artifact)
  }

  return (
    <div
      id={`generation-item-${generation.id}`}
      className={cn(
        'flex items-start gap-3 rounded-lg border border-border px-3 py-3',
        isEntering && listItemEnterClass,
        isEntering && isActive && 'border-amber-500/40 bg-amber-500/5',
        isOpenable && 'hover:bg-muted/30',
      )}
    >
      <div
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-500',
          isActive && 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
          isFailed && 'bg-red-500/10 text-red-700 dark:text-red-400',
          !isActive && !isFailed && 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
          isStatusTransitioning && badgeUpdateClass,
        )}
      >
        {isActive ? (
          <Loader2 className="size-4 animate-spin" />
        ) : isFailed ? (
          <XCircle className="size-4" />
        ) : (
          <CheckCircle2 className="size-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <button
            type="button"
            className={cn(
              'min-w-0 flex-1 text-left',
              isOpenable ? 'cursor-pointer' : 'cursor-default',
            )}
            disabled={!isOpenable}
            onClick={handleOpen}
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium">{getArtifactTypesLabel(t, artifactTypes)}</p>
              <Badge
                variant="outline"
                className={cn(
                  'border-transparent bg-muted text-muted-foreground',
                  isStatusTransitioning && badgeUpdateClass,
                )}
              >
                {t(`generations.status.${generation.status}`)}
              </Badge>
            </div>
            <RelativeTime
              date={generation.created_at}
              className="mt-1 block text-xs text-muted-foreground"
            />
          </button>

          {openableArtifacts.length > 1 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="icon-sm" className="shrink-0">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">{t('artifacts.actions.open')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {openableArtifacts.map((artifact) => (
                  <DropdownMenuItem
                    key={artifact.id}
                    onClick={() => handleOpenArtifact(artifact)}
                  >
                    {getArtifactTypeLabel(t, artifact.type)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  )
}
