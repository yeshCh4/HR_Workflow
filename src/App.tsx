import { useCallback, useMemo, useState } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
} from 'reactflow'
import './App.css'
import { simulateWorkflow } from './api/mockApi'
import { ConfigPanel } from './components/ConfigPanel'
import { Palette } from './components/Palette'
import { SandboxPanel } from './components/SandboxPanel'
import { WorkflowNode } from './components/nodes/WorkflowNode'
import type { NodeKind, WorkflowNode as TWorkflowNode, WorkflowNodeData } from './types/workflow'
import { validateWorkflow } from './utils/workflowValidation'

const buildNodeData = (nodeKind: NodeKind): WorkflowNodeData => ({
  nodeKind,
  label: `${nodeKind.charAt(0).toUpperCase()}${nodeKind.slice(1)} Step`,
  description: '',
})

const initialNodes: TWorkflowNode[] = [
  {
    id: 'start-1',
    type: 'start',
    position: { x: 250, y: 100 },
    data: { nodeKind: 'start', label: 'Start', description: 'Workflow starts here.' },
  },
  {
    id: 'end-1',
    type: 'end',
    position: { x: 250, y: 380 },
    data: { nodeKind: 'end', label: 'End', description: 'Workflow ends here.' },
  },
]

const FlowBuilder = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNodeData>(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedNodeId, setSelectedNodeId] = useState<string>()
  const [simulationLogs, setSimulationLogs] = useState<string[]>([])
  const [isSimulating, setIsSimulating] = useState(false)
  const reactFlow = useReactFlow()

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId),
    [nodes, selectedNodeId],
  )
  const validationErrors = useMemo(() => validateWorkflow({ nodes, edges }), [nodes, edges])

  const nodeTypes = useMemo(
    () => ({
      start: WorkflowNode,
      task: WorkflowNode,
      approval: WorkflowNode,
      automation: WorkflowNode,
      end: WorkflowNode,
    }),
    [],
  )

  const onConnect = useCallback(
    (connection: Connection) => {
      const sourceNode = nodes.find((node) => node.id === connection.source)
      const targetNode = nodes.find((node) => node.id === connection.target)

      if (sourceNode?.type === 'end' || targetNode?.type === 'start') {
        return
      }

      setEdges((previous) => addEdge(connection, previous))
    },
    [nodes, setEdges],
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const nodeKind = event.dataTransfer.getData('application/reactflow') as NodeKind
      if (!nodeKind) return

      const position = reactFlow.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      const newId = `${nodeKind}-${crypto.randomUUID().slice(0, 8)}`
      const newNode: TWorkflowNode = {
        id: newId,
        type: nodeKind,
        position,
        data: buildNodeData(nodeKind),
      }

      setNodes((previous) => [...previous, newNode])
    },
    [reactFlow, setNodes],
  )

  const onUpdateNode = (patch: Partial<WorkflowNodeData>) => {
    if (!selectedNodeId) return
    setNodes((previous) =>
      previous.map((node) => (node.id === selectedNodeId ? { ...node, data: { ...node.data, ...patch } } : node)),
    )
  }

  const onDeleteNode = () => {
    if (!selectedNodeId) return
    setEdges((previous) => previous.filter((edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId))
    setNodes((previous) => previous.filter((node) => node.id !== selectedNodeId))
    setSelectedNodeId(undefined)
  }

  const onSimulate = async () => {
    setIsSimulating(true)
    const result = await simulateWorkflow({ nodes, edges })
    setSimulationLogs(result.logs)
    setIsSimulating(false)
  }

  return (
    <main className="layout">
      <Palette />

      <section className="canvas-wrap">
        <header>
          <h1>HR Workflow Designer</h1>
          <p>Build, validate, and simulate HR workflows with custom node types.</p>
        </header>

        <div className="canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            fitView
          >
            <MiniMap />
            <Controls />
            <Background />
          </ReactFlow>
        </div>

        <SandboxPanel
          validationErrors={validationErrors}
          logs={simulationLogs}
          onSimulate={onSimulate}
          isSimulating={isSimulating}
        />
      </section>

      <ConfigPanel
        selectedNodeData={selectedNode?.data}
        onUpdateNode={onUpdateNode}
        onDeleteNode={onDeleteNode}
      />
    </main>
  )
}

function App() {
  return (
    <ReactFlowProvider>
      <FlowBuilder />
    </ReactFlowProvider>
  )
}

export default App
