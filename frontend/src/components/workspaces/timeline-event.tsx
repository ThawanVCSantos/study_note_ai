import {
  CheckCircle2,
  FileText,
  FolderOpen,
  Loader2,
  Trash2,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { RelativeTime } from '@/components/common/relative-time'
import { useArtifactViewer } from '@/contexts/artifact-viewer-context'
import { useDocumentActions } from '@/contexts/document-actions-context.ts'
import { useValueTransition } from '@/hooks/use-value-transition'
import { getOpenableArtifacts } from '@/lib/artifact-helpers'
import {
  getWorkspaceEventArtifactTypeLabels,
  getWorkspaceEventContent,
} from '@/lib/workspace-event-content'
import { badgeUpdateClass, listItemEnterClass } from '@/lib/motion'
import type { WorkspaceEvent, WorkspaceEventType } from '@/types/workspace-event'
import { cn } from '@/lib/utils'

const eventIcons: Record<WorkspaceEventType, LucideIcon> = {
  WORKSPACE_CREATED: FolderOpen,
  DOCUMENT_ATTACHED: FileText,
  DOCUMENT_DETACHED: Trash2,
  GENERATION_STARTED: Loader2,
  GENERATION_COMPLETED: CheckCircle2,
  GENERATION_FAILED: XCircle,
}

const badgeClasses: Record<WorkspaceEventType, string> = {
  WORKSPACE_CREATED: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
  DOCUMENT_ATTACHED: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  DOCUMENT_DETACHED: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
  GENERATION_STARTED: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  GENERATION_COMPLETED: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  GENERATION_FAILED: 'bg-red-500/10 text-red-700 dark:text-red-400',
}

const GENERATION_EVENT_TYPES = new Set<WorkspaceEventType>([
  'GENERATION_STARTED',
  'GENERATION_COMPLETED',
  'GENERATION_FAILED',
])

const DOCUMENT_DOWNLOAD_EVENT_TYPES = new Set<WorkspaceEventType>(['DOCUMENT_ATTACHED'])

type TimelineEventItemProps = {
  event: WorkspaceEvent
  isLast: boolean
  isEntering?: boolean
}

export function TimelineEventItem({ event, isLast, isEntering = false }: TimelineEventItemProps) {
  const { t } = useTranslation()
  const { openArtifact, openArtifacts } = useArtifactViewer()
  const { downloadDocument, isDownloading } = useDocumentActions()
  const Icon = eventIcons[event.type]
  const { title, description } = getWorkspaceEventContent(event, t)
  const artifactTypeLabels = getWorkspaceEventArtifactTypeLabels(event, t)
  const isTypeTransitioning = useValueTransition(event.type)
  const openableArtifacts = getOpenableArtifacts(event.generation)
  const isGenerationEvent = GENERATION_EVENT_TYPES.has(event.type)
  const isDocumentDownloadEvent =
    DOCUMENT_DOWNLOAD_EVENT_TYPES.has(event.type) && event.document !== null
  const isClickable =
    (isGenerationEvent && openableArtifacts.length > 0) || isDocumentDownloadEvent

  const handleClick = () => {
    if (isDocumentDownloadEvent && event.document) {
      downloadDocument(event.document)
      return
    }

    if (!isGenerationEvent || openableArtifacts.length === 0) {
      return
    }

    if (openableArtifacts.length === 1) {
      openArtifact(openableArtifacts[0])
      return
    }

    openArtifacts(openableArtifacts)
  }

  return (
    <div
      id={`timeline-event-${event.id}`}
      className={cn('relative flex gap-4 pb-8', isEntering && listItemEnterClass)}
    >
      {!isLast && (
        <span
          aria-hidden
          className="absolute top-10 left-4 h-[calc(100%-1.5rem)] w-px bg-border"
        />
      )}

      <div
        className={cn(
          'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background transition-colors duration-500',
          isTypeTransitioning && badgeUpdateClass,
        )}
      >
        <Icon
          className={cn(
            'size-4 text-muted-foreground',
            event.type === 'GENERATION_STARTED' && 'animate-spin',
          )}
        />
      </div>

      <div
        className={cn('min-w-0 flex-1 pt-0.5', isClickable && 'cursor-pointer rounded-lg hover:bg-muted/30')}
        onClick={isClickable && !isDownloading ? handleClick : undefined}
        onKeyDown={
          isClickable
            ? (keyboardEvent) => {
                if (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ') {
                  keyboardEvent.preventDefault()
                  handleClick()
                }
              }
            : undefined
        }
        role={isClickable ? 'button' : undefined}
        tabIndex={isClickable ? 0 : undefined}
      >
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={cn(
              'border-transparent',
              badgeClasses[event.type],
              isTypeTransitioning && badgeUpdateClass,
            )}
          >
            {t(`eventTypes.${event.type}`)}
          </Badge>
          <RelativeTime date={event.created_at} className="text-xs text-muted-foreground" />
        </div>
        <p className="text-sm font-medium">{title}</p>
        {artifactTypeLabels.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {artifactTypeLabels.map((label) => (
              <Badge key={label} variant="outline" className="border-transparent bg-muted text-muted-foreground">
                {label}
              </Badge>
            ))}
          </div>
        )}
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  )
}
