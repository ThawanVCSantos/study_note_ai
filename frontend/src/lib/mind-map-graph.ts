import dagre from '@dagrejs/dagre'
import type { Edge, Node } from '@xyflow/react'

import type { MindMapContent, MindMapNode } from '@/types/artifact-content'

const NODE_WIDTH = 180
const NODE_HEIGHT = 48

export type MindMapFlowNodeData = {
  label: string
  theme: MindMapNode['theme']
  isRoot: boolean
}

export function resolveMindMapRootNode(content: MindMapContent): MindMapNode | undefined {
  const nodesById = new Map(content.nodes.map((node) => [node.id, node]))

  return (
    nodesById.get(content.root) ??
    content.nodes.find((node) => node.parent_id === null) ??
    content.nodes[0]
  )
}

export function buildMindMapFlowGraph(content: MindMapContent): {
  nodes: Node<MindMapFlowNodeData>[]
  edges: Edge[]
} {
  const nodesById = new Map(content.nodes.map((node) => [node.id, node]))
  const rootNode = resolveMindMapRootNode(content)

  if (!rootNode) {
    return { nodes: [], edges: [] }
  }

  const rootId = rootNode.id

  const flowNodes: Node<MindMapFlowNodeData>[] = content.nodes.map((node) => ({
    id: node.id,
    type: 'mindMap',
    data: {
      label: node.label,
      theme: node.theme,
      isRoot: node.id === rootId,
    },
    position: { x: 0, y: 0 },
  }))

  const flowEdges: Edge[] = content.nodes
    .filter((node) => node.parent_id !== null && nodesById.has(node.parent_id))
    .map((node) => ({
      id: `${node.parent_id}-${node.id}`,
      source: node.parent_id!,
      target: node.id,
      type: 'smoothstep',
      animated: false,
    }))

  const layoutedNodes = layoutMindMapNodes(flowNodes, flowEdges)

  return { nodes: layoutedNodes, edges: flowEdges }
}

function layoutMindMapNodes(
  nodes: Node<MindMapFlowNodeData>[],
  edges: Edge[],
): Node<MindMapFlowNodeData>[] {
  if (nodes.length === 0) {
    return nodes
  }

  const graph = new dagre.graphlib.Graph()
  graph.setDefaultEdgeLabel(() => ({}))
  graph.setGraph({
    rankdir: 'TB',
    nodesep: 48,
    ranksep: 72,
    marginx: 24,
    marginy: 24,
  })

  nodes.forEach((node) => {
    graph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT })
  })

  edges.forEach((edge) => {
    graph.setEdge(edge.source, edge.target)
  })

  dagre.layout(graph)

  return nodes.map((node) => {
    const position = graph.node(node.id)

    return {
      ...node,
      position: {
        x: position.x - NODE_WIDTH / 2,
        y: position.y - NODE_HEIGHT / 2,
      },
    }
  })
}
