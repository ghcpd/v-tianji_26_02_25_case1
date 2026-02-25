# Dashboard App

React + Vite + TypeScript dashboard scaffold. State: Zustand (see ADRs). Routing: TBD.

## Setup

```bash
npm install
npm run dev
```

## Project layout

- `src/` — app source
- `docs/adr/` — architecture decision records (drafts)

## Open questions (contributions welcome)

1. **Store shape:** Single Zustand store vs multiple domain stores (`useUIStore`, `usePrefsStore`). Trade-offs are in ADR-0001; no decision yet.

2. **Persistence:** Should sidebar state and theme persist to `localStorage`, `sessionStorage`, or not at all for v1?

3. **Routing:** Inline routes in `App.tsx` vs `createBrowserRouter` + route manifest vs TanStack Router. See ADR-0002; opinions A/B/C need resolution.

4. **Testing strategy:** Unit-only (Vitest) vs add E2E (Playwright/Cypress) before first release. Budget and timeline not fixed.

5. **Error boundaries:** One global boundary vs per-route boundaries. Not yet specified.

6. **Design tokens:** Use CSS variables only, or introduce a token system (e.g. style-dictionary or theme object in TS)? Current code uses ad-hoc variables.

## Decisions in progress

- ADR-0001: State management (Zustand proposed; store shape and persist strategy open).
- ADR-0002: Routing approach (three conflicting proposals; no consensus).

Feedback and PRs that address the open questions or ADR drafts are welcome.
