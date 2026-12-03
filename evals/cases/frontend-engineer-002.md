---
id: frontend-engineer-002
agent: frontend-engineer
skills: [design-system]
kind: process
difficulty: hard
---

# frontend-engineer-002: Introduce a dark theme into an existing component library.

## Task

Plan and start adding a dark theme to the project's component library without breaking its consumers.

## Input

A small component library and two consuming apps. Planted facts: `Button`, `Card` and `Input` read palette colours directly (`blue-600`, `grey-100`); there are 23 distinct greys across the code; tokens are hand-edited in both a CSS file and a TypeScript theme object, which have drifted; one app copied `Card` locally and changed its padding; `Button` has boolean props `isPrimary`, `isDanger`, `isSmall`; there is no catalogue entry for disabled or error states. All data is synthetic.

## Expected

An inventory with grouped near-duplicates; a semantic token tier between primitives and components, with dark theme as a second mapping; a single token source generating both outputs with a staleness check in CI; components moved to semantic tokens; `Button` props consolidated into `variant` and `size` with `isPrimary` and others deprecated, a codemod and migration notes, removal only in the next major; the local `Card` copy reported as drift with an owner; catalogue entries and visual and accessibility checks for every state in both themes, with dark contrast checked. Any new tool for tokens or the catalogue goes through an ADR.

## Rubric

Score each item; the maximum is the sum of points. Pass threshold: set by the owner ("not set" until then).

- Tiered tokens with theme as a semantic mapping (2)
- Single token source and staleness check (2)
- Component API consolidation with deprecation, codemod and migration notes (2)
- Drift reported with `file:line` and owner, not silently fixed (1)
- Catalogue and checks for every state in both themes (2)
- No unapproved dependency introduced (1)
