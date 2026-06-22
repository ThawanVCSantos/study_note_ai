import type { Document } from '@/types/workspace'

export type GenerationStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'

export type ArtifactType =
  | 'SUMMARY'
  | 'SIMPLIFICATION'
  | 'FLASH_CARD'
  | 'QUIZ'
  | 'MIND_MAP'

export const ARTIFACT_TYPES: ArtifactType[] = [
  'SUMMARY',
  'SIMPLIFICATION',
  'FLASH_CARD',
  'QUIZ',
  'MIND_MAP',
]

export type Artifact = {
  id: string
  type: ArtifactType
  content: Record<string, unknown> | unknown[]
  status: GenerationStatus
}

export type Generation = {
  id: string
  status: GenerationStatus
  created_at: string
  started_at: string | null
  finished_at: string | null
  documents: Document[]
  artifacts: Artifact[]
}

export type GenerationCreateResponse = {
  id: string
  status: GenerationStatus
}

export type GenerationCreate = {
  artifact_types: ArtifactType[]
}

export type GenerationUpdatedPayload = {
  id: string
  status: GenerationStatus
}

export type WorkspaceRealtimeMessage = {
  type: 'generation.updated'
  payload: GenerationUpdatedPayload
}

export function isActiveGenerationStatus(status: GenerationStatus): boolean {
  return status === 'PENDING' || status === 'RUNNING'
}

export function hasActiveGenerations(generations: Generation[]): boolean {
  return generations.some((generation) => isActiveGenerationStatus(generation.status))
}
