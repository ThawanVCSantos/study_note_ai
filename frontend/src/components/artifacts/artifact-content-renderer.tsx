import type { ArtifactType } from '@/types/generation'
import { parseArtifactContent } from '@/types/artifact-content'

import { FlashCardView } from '@/components/artifacts/flash-card-view'
import { MindMapView } from '@/components/artifacts/mind-map-view'
import { QuizView } from '@/components/artifacts/quiz-view'
import { TextArtifactView } from '@/components/artifacts/text-artifact-view'

type ArtifactContentRendererProps = {
  type: ArtifactType
  content: unknown
}

export function ArtifactContentRenderer({ type, content }: ArtifactContentRendererProps) {
  if (!parseArtifactContent(type, content)) {
    return null
  }

  switch (type) {
    case 'SUMMARY':
    case 'SIMPLIFICATION':
      return <TextArtifactView content={content} />
    case 'FLASH_CARD':
      return <FlashCardView content={content} />
    case 'QUIZ':
      return <QuizView content={content} />
    case 'MIND_MAP':
      return <MindMapView content={content} />
    default:
      return null
  }
}
