import { Button } from '@/components/ui/button'
import { GenerationItem } from '@/components/workspaces/generation-item'
import { useVisibleSlice } from '@/hooks/use-visible-slice'
import type { Generation } from '@/types/generation'
import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'

type GenerationSectionProps = {
  title: string
  generations: Generation[]
  enteringIds: Set<string>
  limit?: number
}

export function GenerationSection({
  title,
  generations,
  enteringIds,
  limit = 3,
}: GenerationSectionProps) {
  const { t } = useTranslation()
  const { visibleItems, hasHidden, hiddenCount, canCollapse, setShowAll } = useVisibleSlice(
    generations,
    limit,
  )

  if (generations.length === 0) {
    return null
  }

  return (
    <section className="flex flex-col gap-2">
      <h3 className={cn('text-xs font-medium uppercase tracking-wide text-muted-foreground')}>
        {title}
      </h3>
      {visibleItems.map((generation) => (
        <GenerationItem
          key={generation.id}
          generation={generation}
          isEntering={enteringIds.has(generation.id)}
        />
      ))}
      {hasHidden && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground"
          onClick={() => setShowAll(true)}
        >
          {t('generations.showMore', { count: hiddenCount })}
        </Button>
      )}
      {canCollapse && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground"
          onClick={() => setShowAll(false)}
        >
          {t('generations.showLess')}
        </Button>
      )}
    </section>
  )
}
