import { useEffect, useState } from 'react'
import { getAutomations } from '../api/mockApi'
import type { AutomationOption, WorkflowNodeData } from '../types/workflow'

interface ConfigPanelProps {
  selectedNodeData?: WorkflowNodeData
  onUpdateNode: (patch: Partial<WorkflowNodeData>) => void
  onDeleteNode: () => void
}

export const ConfigPanel = ({ selectedNodeData, onUpdateNode, onDeleteNode }: ConfigPanelProps) => {
  const [automations, setAutomations] = useState<AutomationOption[]>([])

  useEffect(() => {
    void getAutomations().then(setAutomations)
  }, [])

  if (!selectedNodeData) {
    return (
      <aside className="panel">
        <h2>Configuration</h2>
        <p>Select a node to edit its properties.</p>
      </aside>
    )
  }

  const showTaskFields = selectedNodeData.nodeKind === 'task'
  const showApprovalFields = selectedNodeData.nodeKind === 'approval'
  const showAutomationFields = selectedNodeData.nodeKind === 'automation'

  return (
    <aside className="panel">
      <h2>Configuration</h2>

      <label>
        Label
        <input
          value={selectedNodeData.label}
          onChange={(event) => onUpdateNode({ label: event.target.value })}
        />
      </label>

      <label>
        Description
        <textarea
          value={selectedNodeData.description}
          onChange={(event) => onUpdateNode({ description: event.target.value })}
        />
      </label>

      {showTaskFields ? (
        <>
          <label>
            Assignee
            <input
              value={selectedNodeData.assignee ?? ''}
              onChange={(event) => onUpdateNode({ assignee: event.target.value })}
            />
          </label>
          <label>
            Due In (Days)
            <input
              type="number"
              min={1}
              value={selectedNodeData.dueInDays ?? 1}
              onChange={(event) => onUpdateNode({ dueInDays: Number(event.target.value) })}
            />
          </label>
        </>
      ) : null}

      {showApprovalFields ? (
        <>
          <label>
            Approver Role
            <input
              value={selectedNodeData.approverRole ?? ''}
              onChange={(event) => onUpdateNode({ approverRole: event.target.value })}
            />
          </label>
          <label>
            Condition
            <input
              value={selectedNodeData.condition ?? ''}
              onChange={(event) => onUpdateNode({ condition: event.target.value })}
            />
          </label>
        </>
      ) : null}

      {showAutomationFields ? (
        <label>
          Automation
          <select
            value={selectedNodeData.automationId ?? ''}
            onChange={(event) => onUpdateNode({ automationId: event.target.value })}
          >
            <option value="">Select Automation</option>
            {automations.map((automation) => (
              <option key={automation.id} value={automation.id}>
                {automation.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <button className="danger-btn" onClick={onDeleteNode}>
        Delete Selected Node
      </button>
    </aside>
  )
}
