/**
 * Placeholder home view. Real routes (e.g. Settings, Reports) depend on ADR-0002 outcome.
 * No lazy loading here — aligns with Opinion A; Opinion B would use React.lazy for each view.
 */
export function HomeView() {
  return (
    <div>
      <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Dashboard</h1>
      <p style={{ color: 'var(--color-muted)', marginTop: 8 }}>
        Routing and code-splitting strategy TBD. See docs/adr.
      </p>
    </div>
  )
}
