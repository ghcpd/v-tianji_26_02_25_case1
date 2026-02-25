# ADR-0002: Client-Side Routing (DRAFT — conflicting opinions)

**Status:** Draft | **Date:** 2025-02-25 | **Deciders:** TBD

## Context

We need routing for dashboard views: Home, Settings, Reports. No SSR requirement for v1.

## Proposed decision

Use **React Router v6** with file-based route config (e.g. `createBrowserRouter` + a routes manifest).

## Conflicting opinions (to be resolved)

**Opinion A:** Keep routing minimal — a single `Router` and `<Routes>` in `App.tsx` with inline route definitions. No lazy loading yet; add when we have more than 5 routes.

**Opinion B:** Introduce a `routes.ts` (or `routes.tsx`) and `createBrowserRouter` from day one. Use `React.lazy` for every top-level route to enforce code-splitting and avoid a single large bundle.

**Opinion C:** Consider TanStack Router for type-safe routes and search params. Heavier dependency but better DX long-term.

| Approach | Pros | Cons |
|----------|------|------|
| Inline Routes | Simple, fewer files | Grows messy; no built-in code-split |
| createBrowserRouter + manifest | Clear structure, data APIs | More setup |
| TanStack Router | Type-safe, great DX | New dependency, learning curve |

## Open questions

1. Do we need route-level code splitting in v1, or is a single bundle acceptable?
2. Should 404 and error boundaries be part of the router config or handled in layout?
3. Any requirement for protected routes (auth) in this ADR scope?

---

**Next steps:** Design debate session; pick one of A/B/C and document rationale. Update this ADR when decided.
