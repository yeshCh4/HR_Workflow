import type { WorkflowEdge, WorkflowNode } from '../types/workflow'

interface ValidationContext {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

const getNodeIdsByType = (nodes: WorkflowNode[], type: WorkflowNode['type']) =>
  nodes.filter((node) => node.type === type).map((node) => node.id)

const buildOutgoingMap = (edges: WorkflowEdge[]) => {
  const map = new Map<string, string[]>()

  for (const edge of edges) {
    const current = map.get(edge.source) ?? []
    current.push(edge.target)
    map.set(edge.source, current)
  }

  return map
}

const buildIncomingMap = (edges: WorkflowEdge[]) => {
  const map = new Map<string, string[]>()

  for (const edge of edges) {
    const current = map.get(edge.target) ?? []
    current.push(edge.source)
    map.set(edge.target, current)
  }

  return map
}

const findReachableNodes = (startId: string, edges: WorkflowEdge[]) => {
  const outgoingMap = buildOutgoingMap(edges)
  const visited = new Set<string>([startId])
  const queue = [startId]

  while (queue.length > 0) {
    const current = queue.shift() as string
    const targets = outgoingMap.get(current) ?? []

    for (const target of targets) {
      if (!visited.has(target)) {
        visited.add(target)
        queue.push(target)
      }
    }
  }

  return visited
}

export const validateWorkflow = ({ nodes, edges }: ValidationContext): string[] => {
  const errors: string[] = []
  const startIds = getNodeIdsByType(nodes, 'start')
  const endIds = getNodeIdsByType(nodes, 'end')

  if (startIds.length !== 1) {
    errors.push('Workflow must contain exactly one Start node.')
  }

  if (endIds.length !== 1) {
    errors.push('Workflow must contain exactly one End node.')
  }

  const incomingMap = buildIncomingMap(edges)
  const outgoingMap = buildOutgoingMap(edges)

  for (const startId of startIds) {
    if ((incomingMap.get(startId) ?? []).length > 0) {
      errors.push('Start node cannot have incoming connections.')
    }
  }

  for (const endId of endIds) {
    if ((outgoingMap.get(endId) ?? []).length > 0) {
      errors.push('End node cannot have outgoing connections.')
    }
  }

  const [startId] = startIds
  if (startId) {
    const reachable = findReachableNodes(startId, edges)
    const unreachable = nodes.filter((node) => !reachable.has(node.id))

    if (unreachable.length > 0) {
      errors.push(`All nodes must be reachable from Start. Unreachable: ${unreachable.map((node) => node.data.label).join(', ')}`)
    }
  }

  return errors
}
