import { ScrollArea } from '@/components/ui/scroll-area'
import { MarkdownContent } from '@/components/common/markdown-content'
import { parseTextArtifactContent } from '@/types/artifact-content'

type TextArtifactViewProps = {
  content: unknown
}

export function TextArtifactView({ content }: TextArtifactViewProps) {
  const parsed = parseTextArtifactContent(content)

  if (!parsed) {
    return null
  }

  return (
    <ScrollArea className="h-full min-h-0 flex-1">
      <div className="pr-4">
        <MarkdownContent content={parsed.text} />
      </div>
    </ScrollArea>
  )
}
