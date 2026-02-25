# Design Debates (unresolved)

This file captures conflicting opinions so they can be discussed and resolved in ADRs or RFCs.

## 1. State: One store vs multiple stores

**Side A:** One Zustand store (`useAppStore`) with slices (ui, prefs, etc.). Single place to inspect and persist.

**Side B:** Multiple stores (`useUIStore`, `usePrefsStore`, `useFeatureStore`). Clearer ownership and smaller re-render surface; no single giant store.

**Current code:** One store for UI only. Prefs and feature flags not yet implemented. Decision deferred (ADR-0001).

---

## 2. Routing: Inline vs router config vs TanStack

**Side A:** Inline `<Routes>` in `App.tsx`; add lazy loading only when route count grows.

**Side B:** `createBrowserRouter` + route manifest from day one; `React.lazy` for every top-level route.

**Side C:** Adopt TanStack Router for type-safe routes and search params; accept extra dependency.

**Current code:** No router; single view. Chosen approach will affect `App.tsx` and whether we add `routes.ts` or TanStack Router.

---

## 3. Design tokens: CSS variables vs TS theme

**Side A:** Keep current approach: CSS custom properties in `index.css` only. No design token pipeline.

**Side B:** Introduce a theme object in TypeScript (or style-dictionary) and generate CSS from it for consistency and tooling.

No code change yet; tokens are ad-hoc (see `index.css`).

---

Contributors: please add new debate sections in the same format and link to ADR drafts when they exist.
