---
name: mobile-development
description: Mobile apps — native and cross-platform (React Native, Flutter) trade-offs, offline-first data and sync, push notifications, deep links, permissions, secure storage, app lifecycle, release trains and store review, version skew with APIs, mobile testing. Use for iOS, Android and cross-platform work (mobile, iOS, Android, React Native, Flutter, offline, push).
metadata:
  category: languages-frameworks
---

# Mobile development

## Purpose

Build mobile features that work offline, respect platforms and survive version skew.

**Use when:** mobile app tasks.

**Not for:** backend APIs.

## Inputs

- Designs, API contracts, platform guidelines.

## Outputs

- App code, tests, device matrix results.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "mobile development"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Offline.** Local store, sync queue, conflict policy.
   Done when offline flows work.
2. **Platform.** Permissions with rationale; secure storage for tokens.
   Done when no tokens in plain storage.
3. **Skew.** Old app versions keep working: tolerant parsing, forced-update path.
   Done when unknown enum values handled.
4. **Test.** Unit, UI tests, device matrix.
   Done when matrix passes.

## Best practices

- Feature flags for remote disable.
- Crash and performance monitoring from day one.

## Common mistakes

- Assuming network.
- Secrets in the bundle.

## Example

Notes app: SQLite store, sync with last-writer-wins and conflict banner, tolerant JSON decoding.

## Reusable prompt

```text
Apply the Mobile development skill (.agents/skills/mobile-development/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Design or review the mobile feature for offline behaviour, platform security, version skew and tests.
Return: App code, tests, device matrix results..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
