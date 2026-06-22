import type { GenerationStatus } from '@/types/generation'
import type { ArtifactType, Generation } from '@/types/generation'
import type { WorkspaceDetails } from '@/types/workspace'
import type { WorkspaceEvent } from '@/types/workspace-event'
import { notifyRelativeTimeTick } from '@/hooks/use-relative-time-tick'

const OPTIMISTIC_PREFIX = 'optimistic-'

export function createOptimisticGeneration(
  artifactType: ArtifactType,
  documents: WorkspaceDetails['documents'],
): { generation: Generation; event: WorkspaceEvent; optimisticId: string; optimisticEventId: string } {
  const optimisticId = `${OPTIMISTIC_PREFIX}${crypto.randomUUID()}`
  const optimisticEventId = `${OPTIMISTIC_PREFIX}event-${crypto.randomUUID()}`
  const now = new Date().toISOString()

  const generation: Generation = {
    id: optimisticId,
    status: 'PENDING',
    created_at: now,
    started_at: null,
    finished_at: null,
    documents,
    artifacts: [
      {
        id: `${OPTIMISTIC_PREFIX}artifact-${crypto.randomUUID()}`,
        type: artifactType,
        status: 'PENDING',
        content: {},
      },
    ],
  }

  const event: WorkspaceEvent = {
    id: optimisticEventId,
    type: 'GENERATION_STARTED',
    document: null,
    generation,
    created_at: now,
  }

  return { generation, event, optimisticId, optimisticEventId }
}

export function appendOptimisticGeneration(
  workspace: WorkspaceDetails,
  generation: Generation,
  event: WorkspaceEvent,
): WorkspaceDetails {
  notifyRelativeTimeTick()

  return {
    ...workspace,
    generations: [generation, ...workspace.generations],
    events: [...workspace.events, event],
  }
}

export function reconcileOptimisticGeneration(
  workspace: WorkspaceDetails,
  optimisticId: string,
  generationId: string,
  status: GenerationStatus,
): WorkspaceDetails {
  notifyRelativeTimeTick()

  return {
    ...workspace,
    generations: workspace.generations.map((generation) =>
      generation.id === optimisticId ? { ...generation, id: generationId, status } : generation,
    ),
    events: workspace.events.map((event) => {
      const linkedGeneration = event.generation

      if (!linkedGeneration || linkedGeneration.id !== optimisticId) {
        return event
      }

      return {
        ...event,
        generation: {
          ...linkedGeneration,
          id: generationId,
          status,
        },
      }
    }),
  }
}

export function patchGenerationStatus(
  workspace: WorkspaceDetails,
  generationId: string,
  status: GenerationStatus,
): WorkspaceDetails {
  const generationExists = workspace.generations.some((generation) => generation.id === generationId)

  if (!generationExists) {
    return workspace
  }

  notifyRelativeTimeTick()

  return {
    ...workspace,
    generations: workspace.generations.map((generation) =>
      generation.id === generationId ? { ...generation, status } : generation,
    ),
  }
}

export function isTerminalGenerationStatus(status: GenerationStatus): boolean {
  return status === 'COMPLETED' || status === 'FAILED'
}
