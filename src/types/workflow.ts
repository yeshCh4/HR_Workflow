import type { Edge, Node } from 'reactflow'

export type NodeKind = 'start' | 'task' | 'approval' | 'automation' | 'end'

export interface WorkflowNodeData {
  nodeKind: NodeKind
  label: string
  description: string
  assignee?: string
  dueInDays?: number
  approverRole?: string
  condition?: string
  automationId?: string
}

export type WorkflowNode = Node<WorkflowNodeData>
export type WorkflowEdge = Edge

export interface AutomationOption {
  id: string
  name: string
  description: string
}

export interface SimulationPayload {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

export interface SimulationResult {
  status: 'ok' | 'error'
  logs: string[]
}
