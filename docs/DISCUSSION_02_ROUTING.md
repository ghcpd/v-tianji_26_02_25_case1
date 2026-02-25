# Discussion: Routing Architecture and Code-Splitting Strategy

**Status:** Open Community Discussion  
**Initiative:** ADR-0002 follow-up | Raised by: Maintainers  
**Participants:** All contributors and users with routing preferences

---

## Context

Today, the app has **no router.** `App.tsx` directly renders `Layout` and `HomeView`, with a comment flagging that routing is intentionally minimal per "Opinion A" in ADR-0002.

As we prepare to add new views (Settings, Reports, Analytics, etc.), we need a shared understanding of *how* we'll structure routing. ADR-0002 documented three conflicting perspectives, but no decision was made. This matters because the choice will shape how every new page is added going forward.

### Current state

```typescript
// App.tsx — today's minimal approach
function App() {
  return (
    <Layout>
      <HomeView />
    </Layout>
  )
}
```

**What's not yet defined:**
- How many routes trigger a routing library?
- Should each route be code-split into its own bundle chunk?
- Where do 404s and error boundaries live—router config or layout?
- Should routes be configurable (e.g., a routes manifest file) or inline in JSX?

---

## Why this matters now

**Timing:** The first non-trivial routing decision is coming soon. When someone opens a PR to add a Settings page, they'll need to know:

- *Should I create `src/routes.ts` and use `createBrowserRouter`, or add an inline `<Route>` in App.tsx?*
- *Should Settings load eagerly or lazy-load?*
- *Where do I handle the loading state or error if data fetching fails?*

Without a documented pattern, each contributor will make an ad-hoc choice, leading to:

- **Fragmented structure:** Settings might use inline routing, Reports might use a routes manifest, Analytics might use TanStack Router.
- **Missed optimizations:** If we later want code-splitting but haven't established it upfront, one large bundle might already be being used.
- **Inconsistent error handling:** One page shows a spinner, another shows nothing until data arrives, a third shows an error overlay.
- **Refactoring overhead:** If we choose lazy loading later, we'll need to wrap every existing view in `React.lazy` and add suspense boundaries.

Conversely, **over-engineering early** can slow down velocity; if we add a full router with middleware, loaders, and error elements when four screen routes would fit inline, we solve a problem we don't have yet.

The goal is to pick a pattern that scales *just enough* without guessing.

---

## Perspectives and trade-offs

### 🎯 Opinion A: Keep routing minimal, decide at scale

**Advocates argue:**

> "The app has few screens and will for the foreseeable future. Inline `<Routes>` in App.tsx are easy to read, modify, and reason about. A single JavaScript bundle is acceptable for v1. When we cross five or more routes *and* have metrics showing that bundle size is problematic, *then* introduce `createBrowserRouter`, lazy loading, and a routes manifest. Not before."

**Strengths:**
- Less tooling, fewer files, faster to iterate.
- Easy to modify: see all routes in one place.
- No Suspense boundaries, no lazy-loading boilerplate.
- Single bundle means no client-side route-mismatch surprises.
- Lower cognitive load for new contributors: "just add your page to App.tsx."

**Trade-offs:**
- All view code ships in every load, even if a user never visits Settings.
- When we *do* need code-splitting, existing patterns must change everywhere.
- Error boundaries and 404 handling must be implemented separately (e.g., in Layout or as a wrapper).
- Harder to enforce "one page = one code unit" if everything is inline.

---

### 🎯 Opinion B: Adopt createBrowserRouter + routes manifest + lazy loading from day one

**Advocates argue:**

> "Establish the router and code-splitting pattern from day one. Use `createBrowserRouter`, a `routes.ts` manifest, and `React.lazy` for every top-level route. This gives us a single place to define 404s and error boundaries, keeps bundle chunks predictable, and avoids refactoring later when we have ten pages."

**Strengths:**
- **Single source of truth:** All routes in one manifest file; easy to see the app structure at a glance.
- **Code-splitting built-in:** Each route is its own chunk by default; adding Settings doesn't bloat the Home bundle.
- **Router capabilities:** Can use `loader` and `errorElement` for data fetching and error handling.
- **Scales naturally:** New routes follow an established pattern; no "inline vs. manifest" ambiguity.
- **Better bundle composition:** Avoids accidental monoliths.

**Trade-offs:**
- More setup and files upfront.
- Every route must be wrapped in `React.lazy`, adding Suspense complexity.
- Requires disciplines: if someone doesn't follow the pattern, you get mixed lazy/eager routes.
- `createBrowserRouter` + manifest + loaders adds indirection; may feel over-engineered for simple pages.

---

### 🎯 Opinion C: Adopt TanStack Router for type-safe, structured routing

**Advocates argue:**

> "TanStack Router gives us type-safe routes, type-safe search params, and built-in file-based code-splitting with loaders and error handling. Yes, it's a new dependency, but it pays dividends as the app grows. The DX is worth the learning curve."

**Strengths:**
- **Type-safe:** Routes and params are checked at compile time; fewer runtime bugs.
- **Great DX:** Search params, loader data, error boundaries integrated.
- **File-based routing optionally available:** Can organize routes by folder structure.
- **Modern:** Designed for contemporary patterns (React Server Components, concurrent rendering).
- **Integrated:**Lazy loading, data fetching, and error handling are unified concepts.

**Trade-offs:**
- New dependency (vendor lock-in on a smaller ecosystem).
- Learning curve: TanStack Router concepts differ from React Router.
- Smaller community; fewer Stack Overflow answers or third-party integrations.
- Overkill if we never need type-safe route params.

---

## Open questions

Please weigh in on any of these:

1. **Bundle size as a driver:** What is our acceptable bundle size for v1? If it's under 100 KB, lazy loading might not matter yet. If it's mission-critical to keep it small (e.g., for emerging markets), lazy loading matters now.

2. **Data fetching patterns:** Do we have a plan for how pages load data (Context, XHR in useEffect, loader functions)? This affects where error and loading states belong.

3. **Error and 404 handling:** Should 404s and runtime errors be:
   - Part of the router config (e.g., `errorElement`)?
   - Handled in the Layout for consistency?
   - A combination (404 in router, runtime errors in layout)?

4. **Protected routes:** Do we anticipate auth-protected pages in v1? If so, how should they be implemented (redirect, boundary, route config)?

5. **Route structure:** If we choose Opinion B or C, how should routes be organized?
   - One `routes.ts` file at the root?
   - One file per view folder (e.g., `src/views/Home/route.ts`)?
   - A `routes/` directory mirroring views?

---

## What we're looking for

We'd appreciate input from:

- **React Router power users:** What's your experience with `createBrowserRouter`? When did lazy loading start mattering?
- **TanStack Router users (if any):** Has the type safety paid off? Any regrets or surprising learning curves?
- **Performance-focused contributors:** What bundle size, if any, triggers your concern about lazy loading?
- **Folks who've scaled apps:** If you've added routing late, what surprised you? What would you do differently?
- **New contributors:** Is there a simpler/clearer way to explain the routing choice to you?

---

## Next steps

1. This discussion will run for ~1 week (or until consensus emerges or clear themes are captured).
2. Based on feedback, we'll update ADR-0002 with a final decision.
3. Whichever option we choose, we'll create:
   - A small example route (e.g., a Settings stub) demonstrating the pattern.
   - A section in `CONTRIBUTING.md` explaining how to add a new route.
4. If we choose Opinion B or C, we'll make a new PR with the router refactor for visibility and early feedback.

Looking forward to your thoughts! 🚀
