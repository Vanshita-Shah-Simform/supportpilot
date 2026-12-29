---
name: react-component
description: Create a React+TS component or feature slice (hook, api, types, states) following project frontend style. Use when adding or changing UI.
---
# react-component

Follow `.claude/rules/frontend-style.md`.

## Before writing
1. **Search first.** Look in `shared/ui`, `shared/hooks`, `shared/lib` and the feature for an existing component/hook/util. Reuse or extend it; never duplicate.
2. Used by 2+ features (or likely to be) → `shared/`. Otherwise → `features/<f>/components/`.

## Structure & size
3. **Hard cap: 200 lines per file** (any file). Target: components <150, hooks <100. Over the target → split.
4. One component per file, `PascalCase.tsx`, named export, `Props` interface above it. Hooks `useXxx.ts`, utils `camelCase.ts`.
5. Split big UI into small presentational children; keep JSX shallow (≤3 levels of nesting before extracting).

## Separation of concerns
6. **Components render; they don't think.** No business logic, data fetching, or heavy transforms inside the component body.
7. Any non-trivial logic (state machines, derived data, effects, handlers with rules) → a **custom hook in its own file** (`features/<f>/hooks/useXxx.ts`). Pure calculations → plain functions in `lib/` or `utils/` (unit-testable, no React).
8. Data layer: `features/<f>/api/*.ts` (requests) + a TanStack Query hook. Components only consume hooks.
9. Container/presentational split when a view has logic: `XxxContainer` (uses hooks) → `Xxx` (pure props → JSX).
10. Types in `types.ts` (or `packages/shared` if the API contract). No inline anonymous object types repeated across files.

## Quality
11. No magic strings/numbers: constants in `constants.ts`. No duplicated JSX: extract a component or map over data.
12. Props: minimal, typed, no prop drilling past 2 levels (use composition, context, or a hook). No `any`.
13. Handle **loading / empty / error** states. Use `useMemo`/`useCallback` only when measured or needed for stable deps.
14. Accessibility: semantic elements, labels, roles, keyboard support, focus management.
15. Tailwind classes; shared variants via a small helper. **No new libraries without asking.**

## Tests
16. Hooks and pure functions: unit tests. Components: Vitest + Testing Library for the main behavior and error state.

## Done check
Reused existing pieces? Logic out of JSX? Files ≤200? States handled? Lint + typecheck + tests green?
