import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { ScrollArea } from '@/components/ui/scroll-area'
import { TimelineEventItem } from '@/components/workspaces/timeline-event'
import { useItemEntrance } from '@/hooks/use-item-entrance'
import { scrollContainerToEnd, scrollElementIntoViewport } from '@/lib/scroll-into-viewport'
import type { WorkspaceEvent } from '@/types/workspace-event'

type TimelinePanelProps = {
  workspaceId: string
  events: WorkspaceEvent[]
}

export function TimelinePanel({ workspaceId, events }: TimelinePanelProps) {
  const { t } = useTranslation()
  const initialScrollDoneRef = useRef(false)

  const sortedEvents = [...events].sort(
    (left, right) => new Date(left.created_at).getTime() - new Date(right.created_at).getTime(),
  )

  const enteringIds = useItemEntrance(
    `${workspaceId}:timeline`,
    sortedEvents.map((event) => event.id),
  )

  useEffect(() => {
    initialScrollDoneRef.current = false
  }, [workspaceId])

  useEffect(() => {
    if (initialScrollDoneRef.current || sortedEvents.length === 0) {
      return
    }

    const frame = window.requestAnimationFrame(() => {
      scrollContainerToEnd('[data-timeline-scroll]')
      initialScrollDoneRef.current = true
    })

    return () => window.cancelAnimationFrame(frame)
  }, [workspaceId, sortedEvents.length])

  useEffect(() => {
    const lastEvent = sortedEvents.at(-1)

    if (!lastEvent || !enteringIds.has(lastEvent.id)) {
      return
    }

    const element = document.getElementById(`timeline-event-${lastEvent.id}`)

    if (!element) {
      return
    }

    const timeout = window.setTimeout(() => {
      scrollElementIntoViewport(element)
    }, 50)

    return () => window.clearTimeout(timeout)
  }, [enteringIds, sortedEvents])

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0 border-b border-border px-6 py-4">
        <h2 className="text-sm font-medium">{t('timeline.title')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('timeline.description')}</p>
      </div>

      <ScrollArea className="h-0 min-h-0 flex-1" data-timeline-scroll>
        <div className="px-6 py-6">
          {sortedEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('timeline.empty')}</p>
          ) : (
            sortedEvents.map((event, index) => (
              <TimelineEventItem
                key={event.id}
                event={event}
                isLast={index === sortedEvents.length - 1}
                isEntering={enteringIds.has(event.id)}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </section>
  )
}
