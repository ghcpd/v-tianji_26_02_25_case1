# Discussion: Error Boundaries and Consistency of Loading/Error UX

**Status:** Open Community Discussion  
**Initiative:** ADR-0002 follow-up | Raised by: Maintainers  
**Participants:** All contributors and users who care about robustness and UX consistency

---

## Context

Today, the app has **no error boundaries** and **no shared loading or error UI components.** The README explicitly lists both as open questions:

- *"Should we use one global error boundary or per-route boundaries?"*
- *"Should 404 and error handling be part of the router config or the layout?"*

Currently, `HomeView` is static (no data fetching), and there are no API calls anywhere, so the absence of loading spinners or error states is not yet painful. But when we add async data to the first page—whether that's a Settings form loading user preferences or a Reports page fetching historical data—we'll face an immediate decision: *Where does the loading spinner go? How is an error surfaced?*

### Why this matters

Without a documented convention, Contributors adding their first async feature will likely implement different patterns:

- **Developer A** adds a loading state inside the component: `const [loading, setLoading] = useState(false)`
- **Developer B** fetches data in a parent route loader and wraps the page in `<Suspense>`
- **Developer C** puts an error toast in the top-right corner
- **Developer D** shows an inline error message under a form field

None of these is "wrong," but they create inconsistency that erodes the user experience gradually. More importantly, **the lack of error boundaries means an uncaught error anywhere can crash the entire app**, leaving a white screen with no recovery path.

### Current state

```tsx
// No error boundaries anywhere
// No shared loading components
// No shared error components
// Layout provides structure but no error containment
```

---

## Why this decision matters *now*

**Timing:** The first data-fetching feature is likely weeks away (Settings, Reports, or a feature flag system). If we decide on a pattern *before* that PR lands, we can:

1. Review the first async page against a shared contract ("here's how we show loading and errors").
2. Avoid tech debt: one-off solutions become precedent for all future pages.
3. Unblock contributors: clear expectations reduce review churn.
4. Improve UX: if all pages signal loading and error the same way, users learn the pattern faster.

Conversely, if we defer this discussion, we'll either:

- Review each PR's loading/error approach ad hoc, leading to inconsistency.
- Have to standardize later when we've already shipped five different patterns—more refactoring.

---

## Perspectives and trade-offs

### 🎯 Perspective A: Single global error boundary, each page owns its loading/error state

**Advocates argue:**

> "Add one error boundary at the app root (e.g., in `main.tsx` or around `App.tsx`). It catches unhandled errors and shows a generic fallback (e.g., 'Something went wrong'). For loading and error *presentation*—spinners, toast, inline messages—leave it to each page until we have real API calls. Then we can see what patterns actually emerge and standardize based on data, not guessing."

**Strengths:**
- **Minimal structure:** One boundary is simple to implement and understand.
- **Defers non-urgent decisions:** We don't standardize loading/error components until we know we need them.
- **Each page can choose:** If a Settings form wants an inline error and Reports wants a toast, that's okay for now.
- **Low risk:** Unlikely to regret having a safety net (global error boundary).
- **Targets chaos directly:** Prevents white-screen crashes immediately.

**Trade-offs:**
- **Silent inconsistency:** Without a convention, different pages will look different when loading or error, confusing users.
- **Tech debt risk:** Early patterns might become the standard by accident, hard to refactor later.
- **No recovery path for page-level errors:** If Settings crashes due to bad data, the user must reload the whole app (not just the Settings page).
- **Debugging:** Developers might not notice they've chosen *yet another* loading pattern.

---

### 🎯 Perspective B: Per-route or per-layout error boundaries + shared loading/error components

**Advocates argue:**

> "Decide the pattern *now*: every route should have an error boundary, and we should create a small set of shared components: `<PageLoading>`, `<PageError>`, `<DataError>`. If one page crashes, the layout stays mounted—sidebar, nav, etc. still work. The user can navigate away or retry. And consistent UX means users know what 'loading' looks like everywhere."

**Strengths:**
- **Resilience:** Errors are isolated to one page; the rest of the app continues working.
- **Consistency:** All pages show loading and errors the same way (once defined).
- **Faster review:** New pages are measured against a contract: "does it use `<PageLoading>` and `<PageError>`?"
- **Better UX:** Users know what to expect; they learn the pattern and trust it.
- **Graceful degradation:** Users can stay in the app and retry or navigate elsewhere.

**Trade-offs:**
- **Upfront structure:** Need to build and document the shared components and boundary structure.
- **Discipline required:** Contributors must follow the pattern or inconsistency creeps back in.
- **Speculative:** We're guessing at what components we'll need before we have concrete examples.
- **More boilerplate:** Every route needs to be wrapped in a boundary; more code.

---

### 🎯 Perspective C: Couple error boundaries to the router (errorElement in React Router)

**Advocates argue:**

> "If we adopt `createBrowserRouter` (Opinion B in routing), use `errorElement` to handle route-level errors. 404s are handled by the router. Runtime errors in a page use the nearest route boundary. Loaders can throw errors that bubble to `errorElement`. This gives us one integrated system for route and error mapping—no separate boundaries to manage."

**Strengths:**
- **Unified:** Routing and error handling are one concept; easier to reason about.
- **Declarative:** Error handling is visible in the route manifest.
- **Type-safe (with TanStack Router):** Errors and routes are co-located.
- **Built-in:** No need to invent a boundary pattern; React Router does it.

**Trade-offs:**
- **Couples to router choice:** Only viable if we choose Opinion B or C in routing.
- **Doesn't replace global boundary:** Still need a safety net for errors outside the router (main app, root layout, context providers).
- **Requires router literacy:** Contributors must understand how `errorElement` and loaders work.

---

## Open questions

Please weigh in on any of these:

1. **Global safety net:** Regardless of choice A/B/C, should we *always* have a global error boundary to catch truly unexpected errors? (Most would agree: probably yes, but worth confirming.)

2. **Page-level isolation:** If Page A's data fetch fails, should:
   - The entire app show an error (white screen)?
   - Just Page A show an error while the layout stays active?
   - Page A show an inline error field that the user can fix and retry?

3. **Loading states:** Should loading be:
   - Visible immediately (e.g., spinner as soon as the fetch begins)?
   - Delayed (e.g., only show spinner if loading > 1 second, to avoid flashing)?
   - Per-field (e.g., "Settings -> Preferences is loading", not the whole page)?
   - Implicit (trust the router/loader; no explicit "loading" state)?

4. **Shared components:** If we adopt Perspective B, what should the MVP look like?
   - `<PageLoading />` — full-page spinner?
   - `<PageError message={...} onRetry={...} />` — error card with retry button?
   - `<FieldError />` — inline field-level errors in forms?
   - Toast notifications for transient errors?

5. **404 handling:** Where should 404 pages live?
   - In the router config (React Router: `path: "*"` fallback)?
   - In the layout?
   - In a separate error page component?

6. **Testing:** Once we standardize, how should we test error boundaries and loading states?
   - Vitest unit tests for components?
   - E2E tests (Playwright/Cypress) simulating network failures?
   - Both?

---

## What we're looking for

We'd appreciate input from:

- **React Router veterans:** How do you typically structure error handling? Do you use `errorElement`? Global boundaries? What's worked?
- **UX designers or product folks:** From a user's perspective, what consistency matters most? Is a spinner enough, or do you want tone/messaging?
- **Contributors who've added error handling:** What patterns have you found natural? What felt awkward or led to bugs?
- **Accessibility advocates:** How should error states be announced or described for screen readers?
- **People concerned about instability:** What would give you confidence that the app won't crash when new features are added?

---

## Next steps

1. This discussion will run for ~1 week (or until we have a working consensus).
2. Based on feedback, we'll update ADR-0002 and/or create a new ADR on error handling and loading states.
3. We'll add to the README and `CONTRIBUTING.md`:
   - A decision on globally error boundary (almost certainly "yes").
   - A pattern for page-level error handling (A, B, or hybrid).
   - Starter code for any shared components (e.g., `<PageLoading />`, `<PageError />`).
4. The first data-fetching PR will be reviewed against this new standard.

Thanks for helping us build a more robust app! 💪
