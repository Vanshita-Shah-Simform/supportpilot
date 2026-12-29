---
paths:
  - "apps/web/**"
  - "apps/widget/**"
---
# Frontend style (React + TS)

- Function components, named exports, one component per file (target <150 lines; **hard cap 200 for any file**). `Props` interface above the component.
- Logic lives in custom hooks (own files) or pure utils, not in JSX. Reuse `shared/` pieces before creating new ones. Details: skill `react-component`.
- TS strict, no `any`. Shared types come from `packages/shared`.
- Server state: TanStack Query. Local UI state: `useState`/`useReducer`. No global store unless needed.
- API calls only in `features/*/api` and hooks — never inside components.
- Styling: Tailwind utility classes; extract a component, not a class soup. No new UI libraries without asking (bundle size, free-tier mindset).
- Hooks `useXxx`, handlers `handleXxx`, booleans `isXxx/hasXxx`.
- Every async view handles loading, empty, and error states.
- Accessibility: semantic HTML, labels, keyboard focus, aria for the chat widget.
- Widget: dependency-light, <50 KB gzipped target, no global CSS leakage (Shadow DOM or scoped prefix).
