import type { Artifact, Generation } from '@/types/generation'
import { parseArtifactContent } from '@/types/artifact-content'

export function getCompletedArtifacts(generation: Generation | null | undefined): Artifact[] {
  if (!generation) {
    return []
  }

  return generation.artifacts.filter(
    (artifact) => artifact.status === 'COMPLETED' && parseArtifactContent(artifact.type, artifact.content),
  )
}

export function isArtifactOpenable(artifact: Artifact): boolean {
  return (
    artifact.status === 'COMPLETED' &&
    parseArtifactContent(artifact.type, artifact.content) !== null
  )
}

export function getOpenableArtifacts(generation: Generation | null | undefined): Artifact[] {
  if (!generation) {
    return []
  }

  return generation.artifacts.filter(isArtifactOpenable)
}
