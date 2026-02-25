# Discussion: Store Shape and State Persistence Strategy

**Status:** Open Community Discussion  
**Initiative:** ADR-0001 follow-up | Raised by: Maintainers  
**Participants:** All contributors and users with opinions on state management

---

## Context

We currently have a single Zustand store (`useUIStore` in `src/store/useUIStore.ts`) that manages only UI state: `sidebarCollapsed` and its setter. This was chosen for its simplicity and DevTools support, but **ADR-0001 deliberately left two critical questions open:**

1. **Store shape:** Should we use a single monolithic store or split into multiple domain-specific stores (e.g., `useUIStore`, `usePrefsStore`, `useFeatureStore`)?
2. **Persistence:** Should any state persist across page reloads—and if so, via `localStorage`, `sessionStorage`, or not at all for v1?

### Current state

- **No persistence:** The sidebar collapse state does not survive a page refresh.
- **No documentation:** The choice to use one store is pragmatic but not documented as intentional policy, so it's unclear whether adding a second store should follow the same file or be split.
- **Future slices uncertain:** The README and ADR mention themes and user preferences as likely candidates, but there's no convention yet for where to add them.

---

## Why this matters now

**Timing:** We're at a point where new features (e.g., Settings, Reports, theme switching) are likely to arrive soon. If we don't establish a pattern *now*, we risk:

- **Inconsistency:** One contributor adds `usePrefsStore.ts` while another adds a `preferences` slice to the existing store, both valid but conflicting.
- **Refactoring later:** Starting with one store and then splitting it across multiple files requires updating all selectors and imports in consuming components—doable but disruptive.
- **Unclear trade-offs:** Without a documented rationale, future PRs will re-litigate the same questions because the decision (or the decision to defer) isn't visible.

On the flip side, **premature structure** can introduce complexity we don't need yet, so we want to decide *intentionally* rather than by accident.

---

## Perspectives and trade-offs

### 🎯 Perspective A: Single store, defer persistence

**Advocates argue:**

> "Keep one store for now—it's easier to reason about, there's one place to attach middleware later, and we can defer persistence until we have a concrete product requirement (e.g., 'sidebar state must survive refresh for auto-save workflow')."

**Strengths:**
- Simpler mental model; one place to inspect in React DevTools.
- No need to decide slice boundaries until we actually have multiple domains.
- Can add persistence in one go later without changing the architecture.
- Lower risk for v1: fewer moving parts, easier to test.

**Trade-offs:**
- If we later split the store, every component using selectors will need updates.
- Ambiguity for contributors: no rule for where to add new state (sidebar expander vs theme vs feature flags).
- Risks "one store with everything" creep as features accumulate.

---

### 🎯 Perspective B: Multiple stores from the start, structured domains

**Advocates argue:**

> "Establish a pattern now: `useUIStore` for layout state, `usePrefsStore` for user preferences, `useFeatureStore` for flags. Each is simpler, has a clear owner, and deriving or testing a single slice is easier. Code-splittable and debuggable."

**Strengths:**
- Clear boundaries reduce cognitive load when targeting a feature.
- Easier to test or mock individual slices.
- Selectors are smaller and less likely to need refactoring.
- Scales naturally as the app grows.

**Trade-offs:**
- More files and setup boilerplate upfront.
- Risk of over-engineering if some slices stay trivial.
- Requires discipline: contributors must follow the pattern or create inconsistency anyway.

---

### 🎯 Perspective C: Hybrid - one store initially, with documented graduation path

**Advocates argue:**

> "Use one store now but document a rule: 'If a slice grows beyond X lines or is frequently subscribed separately, extract it to a domain store.' This gives us a clear trigger for splitting without guessing."

**Strengths:**
- Defers complexity until we have signal (size, usage patterns) that division is justified.
- Avoids guessing at slice boundaries before we know the domain.
- Easier than A if we do need to split: we have a documented reason.

**Trade-offs:**
- Still requires refactoring when we graduate to multiple stores.
- Harder for new contributors: "when should I put something in the main store vs. a new one?" remains unclear.

---

## Open questions

Please weigh in on any or all of these:

1. **Scope of v1:** Is "remember sidebar state across reloads" a requirement, or is it nice-to-have? This affects whether we implement persistence now or wait.

2. **Store persistence design:** If we do persist, should it be:
   - Opt-in per slice (e.g., `persist: true` on sidebar, `persist: false` on feature flags)?
   - All-or-nothing (everything or nothing)?
   - A different mechanism (e.g., a separate `usePersistedState` hook)?

3. **Storage backend:** If we persist, which is better for v1?
   - `localStorage`: survives across sessions, convenient but risks leaking state on shared devices.
   - `sessionStorage`: only within a tab/browser session, more privacy-respecting.
   - No persistence initially, add when we have a requirement.

4. **Onboarding:** Regardless of choice A/B/C, how should we document the pattern so new contributors know where to add state? (e.g., a simple decision table in the README?)

---

## What we're looking for

We'd appreciate input from:

- **Contributors who've worked with Zustand before:** Have you hit issues with single vs. multiple stores? What felt natural?
- **Those familiar with scaling projects:** At what point did splitting stores become necessary? What signals told you it was time?
- **People who care about consistency:** What kind of rule or checklist would make it easy to decide "new state goes where"?
- **Anyone who's frustrated with the current setup:** What's missing or confusing?

---

## Next steps

1. This discussion will run for ~1 week (or until we have consensus/clear themes).
2. Based on feedback, we'll update ADR-0001 with a decision and document it in `ARCHITECTURE.md` or similar.
3. If we choose multiple stores, we'll create a simple example (e.g., `usePrefsStore`) to demonstrate the pattern.
4. If we defer persistence, we'll add a ticket to the backlog: "Implement persistence layer" with clear criteria for when to revisit.

Thanks for thinking this through with us! 🙏
