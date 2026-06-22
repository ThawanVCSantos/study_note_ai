import type { TFunction } from 'i18next'

import type { ArtifactType } from '@/types/generation'

export function getArtifactTypeLabel(t: TFunction, artifactType: ArtifactType): string {
  return t(`generations.artifactTypes.${artifactType}`)
}

export function getArtifactTypesLabel(t: TFunction, artifactTypes: ArtifactType[]): string {
  return artifactTypes.map((artifactType) => getArtifactTypeLabel(t, artifactType)).join(', ')
}
