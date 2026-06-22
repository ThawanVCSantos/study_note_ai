import '@xyflow/react/dist/style.css'

import { useMemo } from 'react'
import { Background, ReactFlow, type NodeTypes } from '@xyflow/react'
import { useTheme } from 'next-themes'

import { MindMapGraphNode } from '@/components/artifacts/mind-map-graph-node'
import { MindMapControls } from '@/components/artifacts/mind-map-controls'
import { buildMindMapFlowGraph } from '@/lib/mind-map-graph'
import { parseMindMapContent } from '@/types/artifact-content'
import { cn } from '@/lib/utils'

const nodeTypes: NodeTypes = {
  mindMap: MindMapGraphNode,
}

type MindMapViewProps = {
  content: unknown
}

export function MindMapView({ content }: MindMapViewProps) {
  const { resolvedTheme } = useTheme()
  const parsed = parseMindMapContent(content)

  const graph = useMemo(
    () => (parsed ? buildMindMapFlowGraph(parsed) : { nodes: [], edges: [] }),
    [parsed],
  )

  const colorMode = resolvedTheme === 'dark' ? 'dark' : 'light'

  if (!parsed || graph.nodes.length === 0) {
    return null
  }

  return (
    <div
      className={cn(
        'mind-map-flow h-full min-h-[420px] flex-1 rounded-lg border border-border bg-muted/20',
      )}
    >
      <ReactFlow
        nodes={graph.nodes}
        edges={graph.edges}
        nodeTypes={nodeTypes}
        colorMode={colorMode}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={16} />
        <MindMapControls />
      </ReactFlow>
    </div>
  )
}
