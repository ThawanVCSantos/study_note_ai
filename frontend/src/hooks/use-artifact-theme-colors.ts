import { useTheme } from 'next-themes'

import type { ArtifactTheme } from '@/types/artifact-content'

export function useArtifactThemeColors(theme: ArtifactTheme | undefined) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  if (!theme) {
    return undefined
  }

  const palette = isDark ? theme.dark : theme.light

  return {
    backgroundColor: palette.bg,
    color: palette.text,
  }
}
