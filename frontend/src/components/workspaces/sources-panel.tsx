import { useState } from 'react'
import { FileText, Link2, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AddSourceDialog } from '@/components/workspaces/add-source-dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useDocumentActions } from '@/contexts/document-actions-context.ts'
import { useAttachDocument, useAttachPageFromUrl } from '@/hooks/use-workspaces'
import { useItemEntrance } from '@/hooks/use-item-entrance'
import { listItemEnterClass } from '@/lib/motion'
import type { Document } from '@/types/workspace'
import { cn } from '@/lib/utils'

type SourcesPanelProps = {
  workspaceId: string
  documents: Document[]
  isLoading?: boolean
}

function isPageSource(name: string): boolean {
  return name.endsWith('.html')
}

export function SourcesPanel({ workspaceId, documents, isLoading = false }: SourcesPanelProps) {
  const { t } = useTranslation()
  const { downloadDocument, requestDetachDocument, isDownloading, isDetaching } = useDocumentActions()
  const attachDocument = useAttachDocument(workspaceId)
  const attachPageFromUrl = useAttachPageFromUrl(workspaceId)
  const [dialogOpen, setDialogOpen] = useState(false)
  const enteringIds = useItemEntrance(
    `${workspaceId}:sources`,
    documents.map((document) => document.id),
  )

  const handleUploadFile = (file: File) => {
    attachDocument.mutate(file, {
      onSuccess: () => {
        setDialogOpen(false)
      },
    })
  }

  const handleAttachUrl = (url: string) => {
    attachPageFromUrl.mutate(url, {
      onSuccess: () => {
        setDialogOpen(false)
      },
    })
  }

  const actionsDisabled = isDownloading || isDetaching

  return (
    <>
      <aside className="flex min-h-0 w-full shrink-0 flex-col overflow-hidden border-b border-border md:w-72 md:border-r md:border-b-0 lg:w-80">
        <div className="shrink-0 px-4 py-4">
          <h2 className="text-sm font-medium">{t('sources.title')}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{t('sources.description')}</p>
        </div>

        <div className="shrink-0 px-4 pb-4">
          <Button variant="outline" className="w-full" onClick={() => setDialogOpen(true)}>
            <Plus className="size-4" />
            {t('sources.addSource')}
          </Button>
        </div>

        <Separator className="shrink-0" />

        <ScrollArea className="h-0 min-h-0 flex-1">
          {isLoading ? (
            <div className="flex flex-col gap-2 p-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-9 rounded-lg" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              {t('sources.empty')}
            </p>
          ) : (
            <div className="flex w-full min-w-0 flex-col gap-1 p-2">
              {documents.map((document) => {
                const Icon = isPageSource(document.original_name) ? Link2 : FileText

                return (
                  <div
                    key={document.id}
                    className={cn(
                      'grid w-full min-w-0 grid-cols-[minmax(0,1fr)_2.25rem] items-center rounded-lg transition-colors hover:bg-muted/50',
                      enteringIds.has(document.id) && listItemEnterClass,
                    )}
                  >
                    <button
                      type="button"
                      title={document.original_name}
                      className="flex min-w-0 cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={actionsDisabled}
                      onClick={() => downloadDocument(document)}
                    >
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{document.original_name}</span>
                    </button>

                    <button
                      type="button"
                      title={t('sources.detach')}
                      aria-label={t('sources.detach')}
                      className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={actionsDisabled}
                      onClick={() => requestDetachDocument(document)}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </aside>

      <AddSourceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onUploadFile={handleUploadFile}
        onAttachUrl={handleAttachUrl}
        isUploading={attachDocument.isPending}
        isCapturing={attachPageFromUrl.isPending}
      />
    </>
  )
}
