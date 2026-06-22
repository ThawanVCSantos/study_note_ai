import { createContext, useContext } from 'react'

import type { Document } from '@/types/workspace'

export type DocumentActionsContextValue = {
  downloadDocument: (document: Document) => void
  requestDetachDocument: (document: Document) => void
  isDownloading: boolean
  isDetaching: boolean
}

export const DocumentActionsContext = createContext<DocumentActionsContextValue | null>(null)

export function useDocumentActions() {
  const context = useContext(DocumentActionsContext)

  if (!context) {
    throw new Error('useDocumentActions deve ser usado dentro de DocumentActionsProvider')
  }

  return context
}
