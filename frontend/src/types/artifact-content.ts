import type { ArtifactType } from '@/types/generation'

export type ArtifactThemeItem = {
  bg: string
  text: string
}

export type ArtifactTheme = {
  light: ArtifactThemeItem
  dark: ArtifactThemeItem
}

export type TextArtifactContent = {
  text: string
}

export type FlashCardItem = {
  front: string
  back: string
  theme: ArtifactTheme
}

export type FlashCardContent = {
  cards: FlashCardItem[]
}

export type QuizQuestion = {
  question: string
  options: string[]
  correct_index: number
}

export type QuizContent = {
  questions: QuizQuestion[]
}

export type MindMapNode = {
  id: string
  label: string
  parent_id: string | null
  theme: ArtifactTheme
}

export type MindMapContent = {
  /** Id do nó central (deve existir em `nodes`). */
  root: string
  nodes: MindMapNode[]
}

const DEFAULT_THEME: ArtifactTheme = {
  light: { bg: '#FFFFFF', text: '#111827' },
  dark: { bg: '#1F2937', text: '#F9FAFB' },
}

function parseArtifactTheme(value: unknown): ArtifactTheme {
  if (!isRecord(value)) {
    return DEFAULT_THEME
  }

  if (isRecord(value.light) && isRecord(value.dark)) {
    return {
      light: {
        bg: typeof value.light.bg === 'string' ? value.light.bg : DEFAULT_THEME.light.bg,
        text: typeof value.light.text === 'string' ? value.light.text : DEFAULT_THEME.light.text,
      },
      dark: {
        bg: typeof value.dark.bg === 'string' ? value.dark.bg : DEFAULT_THEME.dark.bg,
        text: typeof value.dark.text === 'string' ? value.dark.text : DEFAULT_THEME.dark.text,
      },
    }
  }

  if (typeof value.bg === 'string' && typeof value.text === 'string') {
    return {
      light: { bg: value.bg, text: value.text },
      dark: { bg: '#1F2937', text: '#F9FAFB' },
    }
  }

  return DEFAULT_THEME
}

export type ArtifactContentByType = {
  SUMMARY: TextArtifactContent
  SIMPLIFICATION: TextArtifactContent
  FLASH_CARD: FlashCardContent
  QUIZ: QuizContent
  MIND_MAP: MindMapContent
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseTextArtifactContent(content: unknown): TextArtifactContent | null {
  if (!isRecord(content) || typeof content.text !== 'string') {
    return null
  }

  return { text: content.text }
}

export function parseFlashCardContent(content: unknown): FlashCardContent | null {
  if (!isRecord(content) || !Array.isArray(content.cards)) {
    return null
  }

  const cards = content.cards.filter(
    (card): card is FlashCardItem =>
      isRecord(card) &&
      typeof card.front === 'string' &&
      typeof card.back === 'string' &&
      isRecord(card.theme),
  )

  if (cards.length === 0) {
    return null
  }

  return { cards }
}

export function parseQuizContent(content: unknown): QuizContent | null {
  if (!isRecord(content) || !Array.isArray(content.questions)) {
    return null
  }

  const questions = content.questions.filter(
    (question): question is QuizQuestion =>
      isRecord(question) &&
      typeof question.question === 'string' &&
      Array.isArray(question.options) &&
      question.options.every((option) => typeof option === 'string') &&
      typeof question.correct_index === 'number',
  )

  if (questions.length === 0) {
    return null
  }

  return { questions }
}

export function parseMindMapContent(content: unknown): MindMapContent | null {
  if (!isRecord(content) || typeof content.root !== 'string' || !Array.isArray(content.nodes)) {
    return null
  }

  const nodes = content.nodes
    .filter(
      (node) =>
        isRecord(node) &&
        typeof node.id === 'string' &&
        typeof node.label === 'string' &&
        (node.parent_id === null || typeof node.parent_id === 'string'),
    )
    .map((node) => ({
      id: node.id as string,
      label: node.label as string,
      parent_id: node.parent_id as string | null,
      theme: parseArtifactTheme(node.theme),
    }))

  if (nodes.length === 0) {
    return null
  }

  return { root: content.root, nodes }
}

export function parseArtifactContent<T extends ArtifactType>(
  type: T,
  content: unknown,
): ArtifactContentByType[T] | null {
  switch (type) {
    case 'SUMMARY':
    case 'SIMPLIFICATION':
      return parseTextArtifactContent(content) as ArtifactContentByType[T] | null
    case 'FLASH_CARD':
      return parseFlashCardContent(content) as ArtifactContentByType[T] | null
    case 'QUIZ':
      return parseQuizContent(content) as ArtifactContentByType[T] | null
    case 'MIND_MAP':
      return parseMindMapContent(content) as ArtifactContentByType[T] | null
    default:
      return null
  }
}
