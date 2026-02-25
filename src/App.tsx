/**
 * App root. Routing is intentionally minimal here per "Opinion A" in ADR-0002.
 * TODO: Revisit when we adopt createBrowserRouter or TanStack Router (Opinions B/C).
 */
import { Layout } from './components/Layout'
import { HomeView } from './views/HomeView'

function App() {
  return (
    <Layout>
      <HomeView />
    </Layout>
  )
}

export default App
