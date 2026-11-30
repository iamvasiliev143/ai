---
name: game-development
description: Game development — game loop and fixed timestep, frame budget, entity-component-system, data-driven design, physics and input, asset pipelines, save versioning, determinism for replays and netcode, profiling frame time. Use for game code in Unity, Godot, Unreal or web engines (game, gameplay, ECS, frame budget, netcode, save system).
metadata:
  category: languages-frameworks
---

# Game development

## Purpose

Build gameplay that is fun to iterate on and stays within the frame budget.

**Use when:** game engine and gameplay tasks.

**Not for:** engine selection.

## Inputs

- Design docs, target platforms, frame budget.

## Outputs

- Gameplay code, data, profiling results.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "game development"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Loop.** Fixed timestep for simulation; render interpolation.
   Done when simulation is frame-rate independent.
2. **Data.** Tunables in data, not code.
   Done when designers can tweak without code changes.
3. **Budget.** Profile hot systems; avoid per-frame allocation.
   Done when p99 frame time within budget.
4. **Saves.** Versioned save format with migrations.
   Done when old saves load.

## Best practices

- Deterministic logic separated from presentation.
- Pool frequently spawned objects.

## Common mistakes

- Logic tied to frame rate.
- Unversioned saves.

## Example

Wave system data-driven via JSON; pooled projectiles; frame p99 9 ms on target hardware.

## Reusable prompt

```text
Apply the Game development skill (.agents/skills/game-development/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Design or review the gameplay system for timestep, data-driven tuning, frame budget and save compatibility.
Return: Gameplay code, data, profiling results..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
