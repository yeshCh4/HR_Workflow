# HR Workflow Designer (React + React Flow)

Mini HR Workflow Designer that lets HR admins visually build, configure, validate, and simulate workflows such as onboarding and approvals.

## Tech Stack

- React + TypeScript + Vite
- React Flow (canvas + graph interaction)
- Local mock API module (no backend dependency)

## How to Run

```bash
npm install
npm run dev
```

Open the local Vite URL shown in terminal.

For production build:

```bash
npm run build
npm run preview
```

## Delivered Features

### 1) Core Application

- Vite-based React + TypeScript project.
- React Flow canvas with pan/zoom, minimap, and controls.

### 2) Workflow Builder

- Drag and drop nodes from a left-side palette into canvas.
- Connect nodes with edges.
- Select and edit node properties in right-side configuration panel.
- Delete selected node with automatic cleanup of connected edges.
- Constraint validation:
  - exactly one Start and one End node
  - Start node has no incoming edges
  - End node has no outgoing edges
  - all nodes must be reachable from Start
  - connect guard: cannot connect into Start or out of End

### 3) Custom Node Types

- Start Node
- Task Node
- Approval Node
- Automated Step Node
- End Node

All node types are visually distinct via type-based border color and rendered with custom React Flow node component.

### 4) Node Configuration Panel

Dynamic type-safe forms with controlled inputs:

- Common fields: `label`, `description`
- Task fields: `assignee`, `dueInDays`
- Approval fields: `approverRole`, `condition`
- Automation fields: `automationId` (select from mock API)

### 5) Mock API Layer

Implemented in `src/api/mockApi.ts`:

- `getAutomations()` => mocks `GET /automations`
- `simulateWorkflow(payload)` => mocks `POST /simulate`

Both functions are async and include artificial delay to emulate API latency.

### 6) Workflow Sandbox

- Serializes in-memory nodes/edges and sends payload to simulation API.
- Shows validation errors when workflow constraints fail.
- Displays execution logs in a sandbox panel.
- Handles loop detection and terminal-state completion logs.

## Architecture

### UI Layer

- `src/App.tsx`: composition root, React Flow state orchestration, simulation trigger.
- `src/components/Palette.tsx`: drag source for node creation.
- `src/components/ConfigPanel.tsx`: dynamic node editor panel.
- `src/components/SandboxPanel.tsx`: validation + execution logs UI.
- `src/components/nodes/WorkflowNode.tsx`: reusable custom node renderer.

### Domain/State Layer

- React Flow hooks:
  - `useNodesState` for node graph state
  - `useEdgesState` for edge graph state
- Node data and simulation contracts are typed in `src/types/workflow.ts`.

### Rules/Validation Layer

- `src/utils/workflowValidation.ts` centralizes graph constraints.
- Reused by both UI (pre-simulation feedback) and mock API (`simulateWorkflow`) to avoid duplicated business logic.

### API Layer

- `src/api/mockApi.ts` is isolated from UI components.
- Easy to swap to real HTTP adapters later without changing component behavior.

## Design Decisions

- **Single source of truth for validation:** Shared validation utility prevents mismatch between UI and simulation.
- **Type-safe node data model:** All node configuration fields are explicitly typed, enabling safe dynamic forms.
- **Composable panels:** Palette, Config, and Sandbox are independent components for easier extension.
- **Progressive complexity:** Minimal but scalable architecture suitable for interview scope and future backend integration.

## Assumptions

- Workflow simulation follows the first outgoing edge from each node (deterministic linear traversal for demo).
- Multiple outgoing branches are allowed structurally, but simulation currently executes one path.
- At least one Start and one End node should always exist in a valid workflow.

## Complete vs Future Work

### Complete

- End-to-end workflow designer UI with custom nodes
- Drag/drop + connect + edit + delete
- Core graph constraints and validation feedback
- Mock automations API and simulation API
- Execution log sandbox and project documentation

### Future Enhancements

- Branch-aware simulation (evaluate all outgoing paths)
- Rich node schema validation (required fields per node type)
- Undo/redo, copy/paste, keyboard shortcuts
- Persist workflows (local storage / backend)
- Workflow versioning and import/export file support
- Test suite (unit tests for validation + component tests)

## Project Structure

```text
src/
  api/mockApi.ts
  components/
    nodes/WorkflowNode.tsx
    Palette.tsx
    ConfigPanel.tsx
    SandboxPanel.tsx
  types/workflow.ts
  utils/workflowValidation.ts
  App.tsx
```
