import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import { ArtifactViewerSheet } from '@/components/artifacts/artifact-viewer-sheet'
import { isArtifactOpenable } from '@/lib/artifact-helpers'
import type { Artifact } from '@/types/generation'

type ArtifactViewerContextValue = {
  openArtifact: (artifact: Artifact) => void
  openArtifacts: (artifacts: Artifact[]) => void
  close: () => void
}

const ArtifactViewerContext = createContext<ArtifactViewerContextValue | null>(null)

type ArtifactViewerProviderProps = {
  children: ReactNode
}

export function ArtifactViewerProvider({ children }: ArtifactViewerProviderProps) {
  const [open, setOpen] = useState(false)
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(null)

  const close = useCallback(() => {
    setOpen(false)
    setArtifacts([])
    setSelectedArtifactId(null)
  }, [])

  const openArtifact = useCallback((artifact: Artifact) => {
    if (!isArtifactOpenable(artifact)) {
      return
    }

    setArtifacts([artifact])
    setSelectedArtifactId(artifact.id)
    setOpen(true)
  }, [])

  const openArtifacts = useCallback((nextArtifacts: Artifact[]) => {
    const openable = nextArtifacts.filter(isArtifactOpenable)

    if (openable.length === 0) {
      return
    }

    setArtifacts(openable)
    setSelectedArtifactId(openable[0].id)
    setOpen(true)
  }, [])

  const value = useMemo(
    () => ({
      openArtifact,
      openArtifacts,
      close,
    }),
    [close, openArtifact, openArtifacts],
  )

  const selectedArtifact =
    artifacts.find((artifact) => artifact.id === selectedArtifactId) ?? artifacts[0] ?? null

  return (
    <ArtifactViewerContext.Provider value={value}>
      {children}
      <ArtifactViewerSheet
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            close()
          }
        }}
        artifacts={artifacts}
        selectedArtifact={selectedArtifact}
        onSelectArtifact={setSelectedArtifactId}
      />
    </ArtifactViewerContext.Provider>
  )
}

export function useArtifactViewer() {
  const context = useContext(ArtifactViewerContext)

  if (!context) {
    throw new Error('useArtifactViewer deve ser usado dentro de ArtifactViewerProvider')
  }

  return context
}
