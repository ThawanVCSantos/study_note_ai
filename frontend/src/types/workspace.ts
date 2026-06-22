export type Workspace = {
  id: string
  name: string
  last_activity_at: string
  total_documents: number
}

export type WorkspaceCreate = {
  name: string
}

export type WorkspaceUpdate = {
  name: string
}

export type Document = {
  id: string
  original_name: string
}

import type { WorkspaceEvent } from '@/types/workspace-event'
import type { Generation } from '@/types/generation'

export type WorkspaceDetails = {
  id: string
  name: string
  documents: Document[]
  events: WorkspaceEvent[]
  generations: Generation[]
}
