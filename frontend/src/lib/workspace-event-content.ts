import type { TFunction } from 'i18next'

import { getCompletedArtifacts } from '@/lib/artifact-helpers'
import type { ArtifactType } from '@/types/generation'
import type { WorkspaceEvent, WorkspaceEventType } from '@/types/workspace-event'

type WorkspaceEventContent = {
  title: string
  description: string
  artifactTypes: ArtifactType[]
}

const GENERATION_EVENT_TYPES = new Set<WorkspaceEventType>([
  'GENERATION_STARTED',
  'GENERATION_COMPLETED',
  'GENERATION_FAILED',
])

function getGenerationArtifactTypes(event: WorkspaceEvent): ArtifactType[] {
  if (!GENERATION_EVENT_TYPES.has(event.type) || !event.generation) {
    return []
  }

  if (event.type === 'GENERATION_COMPLETED') {
    return getCompletedArtifacts(event.generation).map((artifact) => artifact.type)
  }

  return event.generation.artifacts.map((artifact) => artifact.type)
}

export function getWorkspaceEventContent(
  event: WorkspaceEvent,
  t: TFunction,
): WorkspaceEventContent {
  const interpolation = { name: event.document?.original_name ?? '' }

  return {
    title: t(`timelineEvents.${event.type}.title`, interpolation),
    description: t(`timelineEvents.${event.type}.description`, interpolation),
    artifactTypes: getGenerationArtifactTypes(event),
  }
}

export function getWorkspaceEventArtifactTypeLabels(
  event: WorkspaceEvent,
  t: TFunction,
): string[] {
  return getGenerationArtifactTypes(event).map((type) => t(`generations.artifactTypes.${type}`))
}
