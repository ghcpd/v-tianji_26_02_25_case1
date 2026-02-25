import type { ReactNode } from 'react'
import { useUIStore } from '../store/useUIStore'
import { Sidebar } from './Sidebar'

interface LayoutProps {
  children: ReactNode
}

/**
 * Layout wraps sidebar + main. Error boundary placement is open:
 * one global vs per-route — see README open questions.
 */
export function Layout({ children }: LayoutProps) {
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed)

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar collapsed={sidebarCollapsed} />
      <main
        style={{
          flex: 1,
          padding: 24,
          marginLeft: sidebarCollapsed ? 64 : 240,
          transition: 'margin-left 0.2s ease',
        }}
      >
        {children}
      </main>
    </div>
  )
}
