import { Handle, Position, type NodeProps } from 'reactflow'
import type { WorkflowNodeData } from '../../types/workflow'

const colorByType = {
  start: '#2e7d32',
  task: '#1565c0',
  approval: '#6a1b9a',
  automation: '#ef6c00',
  end: '#424242',
}

export const WorkflowNode = ({ data, type }: NodeProps<WorkflowNodeData>) => {
  const borderColor = colorByType[data.nodeKind]
  const showTarget = type !== 'start'
  const showSource = type !== 'end'

  return (
    <div className="workflow-node" style={{ borderColor }}>
      {showTarget ? <Handle type="target" position={Position.Top} /> : null}
      <div className="node-type">{data.nodeKind.toUpperCase()}</div>
      <div className="node-label">{data.label}</div>
      <div className="node-description">{data.description || 'No description'}</div>
      {showSource ? <Handle type="source" position={Position.Bottom} /> : null}
    </div>
  )
}
