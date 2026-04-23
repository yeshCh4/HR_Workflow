import type { AutomationOption, SimulationPayload, SimulationResult } from '../types/workflow'
import { validateWorkflow } from '../utils/workflowValidation'

const automations: AutomationOption[] = [
  { id: 'create-account', name: 'Create IT Account', description: 'Creates user account in identity provider.' },
  { id: 'send-welcome-kit', name: 'Send Welcome Kit', description: 'Dispatches onboarding package via HR vendor.' },
  { id: 'provision-laptop', name: 'Provision Laptop', description: 'Creates device request in ITSM system.' },
]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const getAutomations = async (): Promise<AutomationOption[]> => {
  await sleep(300)
  return automations
}

export const simulateWorkflow = async (payload: SimulationPayload): Promise<SimulationResult> => {
  await sleep(600)
  const validationErrors = validateWorkflow(payload)

  if (validationErrors.length > 0) {
    return {
      status: 'error',
      logs: ['Simulation rejected because workflow is invalid.', ...validationErrors],
    }
  }

  const startNode = payload.nodes.find((node) => node.type === 'start')
  if (!startNode) {
    return { status: 'error', logs: ['No Start node found.'] }
  }

  const visited = new Set<string>()
  const logs: string[] = []
  let currentId: string | undefined = startNode.id

  while (currentId) {
    if (visited.has(currentId)) {
      logs.push('Loop detected. Stopping simulation to prevent infinite execution.')
      break
    }

    visited.add(currentId)
    const currentNode = payload.nodes.find((node) => node.id === currentId)
    if (!currentNode) {
      logs.push(`Missing node for id: ${currentId}`)
      break
    }

    logs.push(`Executed ${(currentNode.type ?? 'unknown').toUpperCase()} -> ${currentNode.data.label}`)
    const outgoingEdges = payload.edges.filter((edge) => edge.source === currentId)

    if (outgoingEdges.length === 0) {
      currentId = undefined
    } else {
      currentId = outgoingEdges[0].target
    }
  }

  logs.push('Simulation completed.')
  return { status: 'ok', logs }
}
