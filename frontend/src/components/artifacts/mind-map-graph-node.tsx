import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { useTheme } from 'next-themes'

import type { MindMapFlowNodeData } from '@/lib/mind-map-graph'
import { cn } from '@/lib/utils'

function MindMapGraphNodeComponent({ data }: NodeProps<Node<MindMapFlowNodeData>>) {
  const { resolvedTheme } = useTheme()
  const palette = resolvedTheme === 'dark' ? data.theme.dark : data.theme.light

  return (
    <div
      className={cn(
        'rounded-lg border px-3 py-2 text-center text-xs leading-snug shadow-sm',
        data.isRoot && 'font-semibold ring-2 ring-primary/30',
      )}
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        maxWidth: 180,
      }}
    >
      <Handle type="target" position={Position.Top} className="!bg-border" />
      <span className="line-clamp-3">{data.label}</span>
      <Handle type="source" position={Position.Bottom} className="!bg-border" />
    </div>
  )
}

export const MindMapGraphNode = memo(MindMapGraphNodeComponent)
