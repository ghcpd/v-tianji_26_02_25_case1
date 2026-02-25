import { useUIStore } from '../store/useUIStore'

interface SidebarProps {
  collapsed: boolean
}

/**
 * Sidebar state could be persisted (localStorage/sessionStorage). Strategy not decided — ADR-0001.
 * Persist middleware would go here or in store; leaving unimplemented to trigger discussion.
 */
export function Sidebar({ collapsed }: SidebarProps) {
  const setCollapsed = useUIStore((s) => s.setSidebarCollapsed)

  return (
    <aside
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: collapsed ? 64 : 240,
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-muted)',
        transition: 'width 0.2s ease',
        display: 'flex',
        flexDirection: 'column',
        alignItems: collapsed ? 'center' : 'flex-start',
        padding: 16,
      }}
    >
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'var(--color-text)',
          cursor: 'pointer',
          padding: 8,
          borderRadius: 'var(--radius)',
        }}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? '→' : '←'}
      </button>
      {!collapsed && (
        <nav style={{ marginTop: 24 }}>
          <a href="/" style={{ color: 'var(--color-accent)', textDecoration: 'none' }}>
            Home
          </a>
        </nav>
      )}
    </aside>
  )
}
