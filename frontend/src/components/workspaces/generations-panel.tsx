import {
  AlignLeft,
  BookOpenCheck,
  GitBranch,
  HelpCircle,
  Layers,
  type LucideIcon,
} from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { GenerationSection } from '@/components/workspaces/generation-section'
import { useCreateGeneration } from '@/hooks/use-workspaces'
import { useItemEntrance } from '@/hooks/use-item-entrance'
import { scrollElementIntoViewport } from '@/lib/scroll-into-viewport'
import type { ArtifactType, Generation } from '@/types/generation'
import { ARTIFACT_TYPES } from '@/types/generation'
import { cn } from '@/lib/utils'

const artifactIcons: Record<ArtifactType, LucideIcon> = {
  SUMMARY: AlignLeft,
  SIMPLIFICATION: BookOpenCheck,
  FLASH_CARD: Layers,
  QUIZ: HelpCircle,
  MIND_MAP: GitBranch,
}

type GenerationsPanelProps = {
  workspaceId: string
  generations: Generation[]
  hasDocuments: boolean
  isLoading?: boolean
}

export function GenerationsPanel({
  workspaceId,
  generations,
  hasDocuments,
  isLoading = false,
}: GenerationsPanelProps) {
  const { t } = useTranslation()
  const createGeneration = useCreateGeneration(workspaceId)

  const sortedGenerations = [...generations].sort(
    (left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime(),
  )

  const enteringIds = useItemEntrance(
    `${workspaceId}:generations`,
    sortedGenerations.map((generation) => generation.id),
  )

  const activeGenerations = sortedGenerations.filter(
    (generation) => generation.status === 'PENDING' || generation.status === 'RUNNING',
  )
  const completedGenerations = sortedGenerations.filter(
    (generation) => generation.status === 'COMPLETED',
  )
  const failedGenerations = sortedGenerations.filter(
    (generation) => generation.status === 'FAILED',
  )

  const handleGenerate = (artifactType: ArtifactType) => {
    if (!hasDocuments) {
      toast.error(t('generations.noDocuments'))
      return
    }

    createGeneration.mutate(artifactType)
  }

  useEffect(() => {
    const newestActive = activeGenerations[0]

    if (!newestActive || !enteringIds.has(newestActive.id)) {
      return
    }

    const element = document.getElementById(`generation-item-${newestActive.id}`)

    if (!element) {
      return
    }

    const timeout = window.setTimeout(() => {
      scrollElementIntoViewport(element)
    }, 50)

    return () => window.clearTimeout(timeout)
  }, [activeGenerations, enteringIds])

  return (
    <aside className="flex min-h-0 w-full shrink-0 flex-col overflow-hidden border-t border-border lg:w-80 lg:border-t-0 lg:border-l xl:w-96">
      <div className="shrink-0 px-4 py-4">
        <h2 className="text-sm font-medium">{t('generations.title')}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{t('generations.description')}</p>
        {!hasDocuments && (
          <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
            {t('generations.noDocumentsHint')}
          </p>
        )}
      </div>

      <div className="shrink-0 grid grid-cols-2 gap-2 px-4 pb-4">
        {ARTIFACT_TYPES.map((type, index) => {
          const Icon = artifactIcons[type]

          const isOddTotal = ARTIFACT_TYPES.length % 2 !== 0
          const isLastItem = index === ARTIFACT_TYPES.length - 1

          const columnSpan = isOddTotal && isLastItem ? 'col-span-2' : 'col-span-1'

          return (
            <Button
              key={type}
              variant="outline"
              className={cn('h-auto flex-col gap-1.5 py-3 text-xs', columnSpan)}
              disabled={createGeneration.isPending || !hasDocuments}
              onClick={() => handleGenerate(type)}
            >
              <Icon className="size-4 shrink-0" />
              <span className="line-clamp-2 text-center leading-snug">
                {t(`generations.artifactTypes.${type}`)}
              </span>
            </Button>
          )
        })}
      </div>

      <Separator className="shrink-0" />

      <ScrollArea className="h-0 min-h-0 flex-1">
        <div className="flex flex-col gap-4 p-4">
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : (
            <>
              <GenerationSection
                title={t('generations.inProgress')}
                generations={activeGenerations}
                enteringIds={enteringIds}
                limit={undefined}
              />

              <GenerationSection
                title={t('generations.completed')}
                generations={completedGenerations}
                enteringIds={enteringIds}
              />

              <GenerationSection
                title={t('generations.failed')}
                generations={failedGenerations}
                enteringIds={enteringIds}
              />

              {generations.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {t('generations.empty')}
                </p>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </aside>
  )
}
