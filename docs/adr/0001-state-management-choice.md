# ADR-0001: State Management Strategy (DRAFT — NOT FINAL)

**Status:** Draft | **Date:** 2025-02-25 | **Deciders:** TBD

## Context

The dashboard needs shared state for user preferences, sidebar collapse, and feature flags. We must choose between:

- React Context + useReducer
- Zustand
- Jotai
- Redux Toolkit

## Decision (PROPOSED — under review)

Use **Zustand** for global UI state and optional persistence.

## Rationale (draft)

- Minimal boilerplate, no providers.
- DevTools and middleware available.
- Persist middleware fits our “remember sidebar” requirement.

## Consequences

- Team familiarity with Redux is higher; Zustand learning curve exists.
- [ ] Need to decide: one store vs multiple slices (e.g. `useUIStore`, `usePrefsStore`). **Open.**
- [ ] Persist strategy (localStorage vs sessionStorage) not decided. **Open.**

## Alternatives considered (incomplete)

| Option | Pros | Cons |
|--------|------|------|
| Context + useReducer | Built-in, no deps | Re-renders, scaling concerns |
| Redux Toolkit | Familiar, ecosystem | Heavier for our scope |
| Jotai | Atomic, granular | Less familiar, different mental model |

*Discussion: Some prefer Jotai for finer-grained subscriptions; others argue Zustand is enough and avoids another paradigm. Not resolved.*

---

**Next steps:** Schedule design review; resolve store shape and persist strategy before merging.
