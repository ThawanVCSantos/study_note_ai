import type { Generation } from '@/types/generation'
import type { Document } from '@/types/workspace'

export type WorkspaceEventType =
  | 'WORKSPACE_CREATED'
  | 'DOCUMENT_ATTACHED'
  | 'DOCUMENT_DETACHED'
  | 'GENERATION_STARTED'
  | 'GENERATION_COMPLETED'
  | 'GENERATION_FAILED'

export type WorkspaceEvent = {
  id: string
  type: WorkspaceEventType
  document: Document | null
  generation: Generation | null
  created_at: string
}
