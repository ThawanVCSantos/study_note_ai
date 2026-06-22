import { useCallback, useMemo, useState, type ReactNode } from 'react'

import { DetachSourceDialog } from '@/components/workspaces/detach-source-dialog'
import { DocumentActionsContext } from '@/contexts/document-actions-context.ts'
import { useDetachDocument, useDownloadDocument } from '@/hooks/use-workspaces'
import type { Document } from '@/types/workspace'

type DocumentActionsProviderProps = {
  workspaceId: string
  children: ReactNode
}

export function DocumentActionsProvider({ workspaceId, children }: DocumentActionsProviderProps) {
  const downloadMutation = useDownloadDocument(workspaceId)
  const detachMutation = useDetachDocument(workspaceId)
  const [documentToDetach, setDocumentToDetach] = useState<Document | null>(null)

  const downloadDocument = useCallback(
    (document: Document) => {
      downloadMutation.mutate({
        documentId: document.id,
        filename: document.original_name,
      })
    },
    [downloadMutation],
  )

  const requestDetachDocument = useCallback((document: Document) => {
    setDocumentToDetach(document)
  }, [])

  const value = useMemo(
    () => ({
      downloadDocument,
      requestDetachDocument,
      isDownloading: downloadMutation.isPending,
      isDetaching: detachMutation.isPending,
    }),
    [
      detachMutation.isPending,
      downloadDocument,
      downloadMutation.isPending,
      requestDetachDocument,
    ],
  )

  return (
    <DocumentActionsContext.Provider value={value}>
      {children}
      <DetachSourceDialog
        open={documentToDetach !== null}
        document={documentToDetach}
        isPending={detachMutation.isPending}
        onOpenChange={(open) => {
          if (!open) {
            setDocumentToDetach(null)
          }
        }}
        onConfirm={() => {
          if (!documentToDetach) {
            return
          }

          detachMutation.mutate(documentToDetach, {
            onSuccess: () => {
              setDocumentToDetach(null)
            },
          })
        }}
      />
    </DocumentActionsContext.Provider>
  )
}
