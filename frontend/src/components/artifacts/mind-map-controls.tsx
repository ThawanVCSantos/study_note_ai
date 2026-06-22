import { Maximize2, Minus, Plus } from 'lucide-react'
import { Panel, useReactFlow } from '@xyflow/react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type MindMapControlsProps = {
  className?: string
}

export function MindMapControls({ className }: MindMapControlsProps) {
  const { t } = useTranslation()
  const { zoomIn, zoomOut, fitView } = useReactFlow()

  return (
    <Panel
      position="bottom-left"
      className={cn(
        '!m-3 flex flex-col overflow-hidden rounded-lg border border-border bg-popover shadow-md',
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="size-8 rounded-none border-b border-border text-popover-foreground hover:bg-muted hover:text-popover-foreground"
        onClick={() => zoomIn({ duration: 200 })}
        aria-label={t('artifacts.mindMap.zoomIn')}
      >
        <Plus className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="size-8 rounded-none border-b border-border text-popover-foreground hover:bg-muted hover:text-popover-foreground"
        onClick={() => zoomOut({ duration: 200 })}
        aria-label={t('artifacts.mindMap.zoomOut')}
      >
        <Minus className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="size-8 rounded-none text-popover-foreground hover:bg-muted hover:text-popover-foreground"
        onClick={() => fitView({ padding: 0.2, duration: 200 })}
        aria-label={t('artifacts.mindMap.fitView')}
      >
        <Maximize2 className="size-4" />
      </Button>
    </Panel>
  )
}
