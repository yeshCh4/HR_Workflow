import type { NodeKind } from '../types/workflow'

const nodeTypes: { type: NodeKind; label: string }[] = [
  { type: 'start', label: 'Start Node' },
  { type: 'task', label: 'Task Node' },
  { type: 'approval', label: 'Approval Node' },
  { type: 'automation', label: 'Automated Step Node' },
  { type: 'end', label: 'End Node' },
]

export const Palette = () => {
  const onDragStart = (event: React.DragEvent<HTMLButtonElement>, nodeType: NodeKind) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <aside className="panel">
      <h2>Node Palette</h2>
      <p>Drag a node into the canvas.</p>
      <div className="palette-list">
        {nodeTypes.map((nodeType) => (
          <button
            key={nodeType.type}
            className="palette-item"
            draggable
            onDragStart={(event) => onDragStart(event, nodeType.type)}
          >
            {nodeType.label}
          </button>
        ))}
      </div>
    </aside>
  )
}
