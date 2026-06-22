import { useTranslation } from 'react-i18next'

import { ArtifactContentRenderer } from '@/components/artifacts/artifact-content-renderer'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { getArtifactTypeLabel } from '@/lib/generation-labels'
import { parseArtifactContent } from '@/types/artifact-content'
import type { Artifact } from '@/types/generation'
import { cn } from '@/lib/utils'

type ArtifactViewerSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  artifacts: Artifact[]
  selectedArtifact: Artifact | null
  onSelectArtifact: (artifactId: string) => void
}

export function ArtifactViewerSheet({
  open,
  onOpenChange,
  artifacts,
  selectedArtifact,
  onSelectArtifact,
}: ArtifactViewerSheetProps) {
  const { t } = useTranslation()

  const hasValidContent =
    selectedArtifact !== null &&
    parseArtifactContent(selectedArtifact.type, selectedArtifact.content) !== null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={cn(
          'flex w-full flex-col',
          selectedArtifact?.type === 'MIND_MAP' ? 'sm:max-w-3xl' : 'sm:max-w-xl',
        )}
      >
        <SheetHeader>
          <SheetTitle>
            {selectedArtifact
              ? getArtifactTypeLabel(t, selectedArtifact.type)
              : t('artifacts.viewer.title')}
          </SheetTitle>
          <SheetDescription>{t('artifacts.viewer.description')}</SheetDescription>
        </SheetHeader>

        {artifacts.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {artifacts.map((artifact) => (
              <Button
                key={artifact.id}
                type="button"
                size="sm"
                variant={artifact.id === selectedArtifact?.id ? 'default' : 'outline'}
                onClick={() => onSelectArtifact(artifact.id)}
              >
                {getArtifactTypeLabel(t, artifact.type)}
              </Button>
            ))}
          </div>
        )}

        <div className={cn('flex min-h-0 flex-1 flex-col')}>
          {selectedArtifact && hasValidContent ? (
            <ArtifactContentRenderer
              key={selectedArtifact.id}
              type={selectedArtifact.type}
              content={selectedArtifact.content}
            />
          ) : (
            <p className="text-sm text-muted-foreground">{t('artifacts.viewer.empty')}</p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
