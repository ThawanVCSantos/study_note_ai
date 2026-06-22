import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useArtifactThemeColors } from '@/hooks/use-artifact-theme-colors'
import { parseFlashCardContent } from '@/types/artifact-content'
import { cn } from '@/lib/utils'

type FlashCardViewProps = {
  content: unknown
}

export function FlashCardView({ content }: FlashCardViewProps) {
  const { t } = useTranslation()
  const parsed = parseFlashCardContent(content)
  const [index, setIndex] = useState(0)
  const [showBack, setShowBack] = useState(false)

  const card = parsed?.cards[index]
  const themeColors = useArtifactThemeColors(card?.theme)

  if (!parsed || !card) {
    return null
  }

  const goTo = (nextIndex: number) => {
    setIndex(nextIndex)
    setShowBack(false)
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-4">
      <div
        className={cn(
          'flex min-h-48 flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border p-6 text-center transition-transform',
          showBack && 'scale-[0.98]',
        )}
        style={themeColors}
        onClick={() => setShowBack((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setShowBack((current) => !current)
          }
        }}
        role="button"
        tabIndex={0}
      >
        <p className="text-xs uppercase tracking-wide opacity-70">
          {showBack ? t('artifacts.flashCard.back') : t('artifacts.flashCard.front')}
        </p>
        <p className="mt-3 text-base font-medium">{showBack ? card.back : card.front}</p>
        <p className="mt-4 text-xs opacity-70">{t('artifacts.flashCard.flipHint')}</p>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
        >
          <ChevronLeft className="size-4" />
          {t('artifacts.flashCard.previous')}
        </Button>
        <span className="text-xs text-muted-foreground">
          {t('artifacts.flashCard.counter', { current: index + 1, total: parsed.cards.length })}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={index >= parsed.cards.length - 1}
          onClick={() => goTo(index + 1)}
        >
          {t('artifacts.flashCard.next')}
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
