interface SandboxPanelProps {
  validationErrors: string[]
  logs: string[]
  isSimulating: boolean
  onSimulate: () => void
}

export const SandboxPanel = ({ validationErrors, logs, isSimulating, onSimulate }: SandboxPanelProps) => {
  return (
    <section className="sandbox">
      <div className="sandbox-actions">
        <h2>Workflow Sandbox</h2>
        <button onClick={onSimulate} disabled={isSimulating}>
          {isSimulating ? 'Simulating...' : 'Run Simulation'}
        </button>
      </div>

      {validationErrors.length > 0 ? (
        <div className="error-box">
          {validationErrors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      ) : null}

      <div className="log-box">
        {logs.length === 0 ? (
          <p>No logs yet. Run simulation to view execution trace.</p>
        ) : (
          logs.map((log) => <p key={log}>{log}</p>)
        )}
      </div>
    </section>
  )
}
