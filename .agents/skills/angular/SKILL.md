---
name: angular
description: Angular — standalone components, signals and RxJS interop, change detection (OnPush, zoneless), dependency injection, typed reactive forms, routing with guards and resolvers, HTTP interceptors, lazy loading, testing. Use for Angular code (Angular, signals, RxJS, standalone, OnPush, reactive forms).
metadata:
  category: languages-frameworks
---

# Angular

## Purpose

Build Angular apps with clear reactive state and efficient change detection.

**Use when:** Angular components and apps.

**Not for:** component library specifics (project UI skill).

## Inputs

- Designs, API contracts, code.

## Outputs

- Components, services, tests.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "angular"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Structure.** Standalone components, lazy-loaded routes per feature.
   Done when feature routes load lazily.
2. **State.** Signals for local/view state; RxJS for streams; convert at the edges.
   Done when no manual subscriptions without cleanup.
3. **Detection.** OnPush everywhere; avoid function calls in templates.
   Done when no needless re-renders.
4. **Forms and tests.** Typed reactive forms; component tests with harnesses.
   Done when validation paths tested.

## Best practices

- `takeUntilDestroyed` or async pipe for subscriptions.
- Interceptors for auth and errors.

## Common mistakes

- Nested subscribes.
- Default change detection on large lists.

## Example

Orders feature: lazy route, `ordersStore` with signals, typed filter form, `trackBy` on list.

## Reusable prompt

```text
Apply the Angular skill (.agents/skills/angular/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Design or review the Angular feature: structure, signals/RxJS state, change detection and tests.
Return: Components, services, tests..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
