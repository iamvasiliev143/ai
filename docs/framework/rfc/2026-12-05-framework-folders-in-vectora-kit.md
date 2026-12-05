# RFC: Where the framework folders live in a project

Author: software-architect. Status: decided — [ADR 0016](../adr/0016-framework-folders-in-vectora-kit.md).
Affected ADRs: [0008](../adr/0008-installer-and-project-config.md) (manifest, lock-based updates), [0015](../adr/0015-vectora-kit-file-names.md) (Vectora Kit's own files; this question was left out of it as a separate decision), [0001](../adr/0001-ai-organization-architecture.md) (canonical sources in `.agents/`).

## Question and urgency

Should the folders Vectora Kit installs into a project (`.agents/`, `workflows/`, `policies/`, `scripts/` and the rest) move into the `vectora-kit/` folder that ADR 0015 created for the installer's own files, and if so, which of them?

Nothing breaks today without a decision. The question is timed by the next major version: 4.0 already removes the pre-3.0 `aios` names, and a path move is a breaking change of the same kind, so it either lands in 4.0 or waits for 5.0. Deciding now also settles whether `vectora-kit/` stays a folder for two installer files or becomes the home of the framework.

## Current state

What the installer puts into a project, by owner (classes from the manifest, `vectora-kit/manifest.json`; update rules from ADR 0008):

| Path | Class | Who changes it |
| --- | --- | --- |
| `workflows/`, `playbooks/`, `templates/`, `checklists/`, `standards/`, `prompts/`, `runtime/`, `integrations/`, `evals/` | managed, whole folder | Vectora Kit; the project may edit a file, `update` keeps the edit and writes `<file>.vectora-new` |
| `policies/` | managed, whole folder | Vectora Kit, but the project is expected to tune it: [quality-gates.json](../../../policies/quality-gates.json), [review-routing.json](../../../policies/review-routing.json), the approval matrix |
| `.agents/` | managed agents, skills, profiles, preamble | Vectora Kit and the project: project and stack skills, third-party skills pinned in `skills-lock.json`; runtimes generate `.claude/`, `.codex/` and the rest from it ([runtimes](../../../scripts/lib/runtimes.mjs)) |
| `scripts/` | managed `scripts/*.mjs`, `scripts/lib/**` | Vectora Kit, inside a folder many projects already have for their own scripts |
| `docs/` | managed framework documents, seed indexes, block in `docs/README.md` | shared with the project's own documentation |
| `project-brain/` | managed READMEs and config, seed context | the project: all knowledge records |
| `vectora-kit.yml`, `vectora-kit/` | seed; installer only | decided by ADR 0015 |

Facts measured on this repository (2026-12-05):

- 474 tracked files under the ten framework folders, `.agents/` and `scripts/`; the manifest has 34 managed patterns.
- 232 Markdown files mention a path in `workflows/`, `playbooks/`, `templates/`, `checklists/`, `standards/`, `policies/`, `prompts/`, `runtime/`, `integrations/` or `evals/`; 83 of them are under `.agents/` (relative links like `../../../templates/rfc.md`).
- 34 code and configuration files reference `.agents/`, `workflows/`, `policies/` or `templates/`; the npm scripts block points to `scripts/` and `runtime/`; [validate-framework.mjs](../../../scripts/validate-framework.mjs) hard-codes the framework folder names in its link check.
- A project's own files (its ADRs, the project part of `AGENTS.md`, its CI) also link to these paths, and `update` must not rewrite them.

## Problems a move would solve

1. **Root clutter.** A host repository gets thirteen top-level folders, and a person opening it cannot tell which belong to the product.
2. **Name collisions in existing codebases.** `scripts/`, `templates/`, `runtime/`, `integrations/`, `docs/`, `standards/` and `evals/` are common product folder names. A file collision ends in `<file>.vectora-new`; a folder collision silently mixes product and framework files in one folder (a product's `scripts/` gains `setup.mjs`, `gates.mjs`, `lib/`). How often this happens is unknown — see the measurement plan.
3. **Ownership at a glance.** ADR 0015 split files by owner for the installer's own files; the framework folders still do not say whose they are.

## Constraints

- Quality gates and `check:framework` keep working; they are not weakened to let the move pass ([invariants](../../../AGENTS.md#invariants)).
- A file the project changed is never lost or silently orphaned on update ([ADR 0008](../adr/0008-installer-and-project-config.md)).
- Agents search with `ripgrep`, which skips hidden folders by default — the reason ADR 0015 chose a visible `vectora-kit/` ([ADR 0015](../adr/0015-vectora-kit-file-names.md)).
- Files the project owns are not put into a folder the installer owns — the reason ADR 0015 rejected "everything in one folder" ([ADR 0015](../adr/0015-vectora-kit-file-names.md)).
- Canonical agents and skills stay the single source the runtime files are generated from ([ADR 0001](../adr/0001-ai-organization-architecture.md)).
- A breaking change of installed paths is a major version with a migration section in the changelog ([compatibility](../../compatibility.md)).
- No new dependencies.

## Prerequisite for any move: move-aware update

Today the lock is keyed by path. If a managed file moves, `update` sees a deletion plus an addition: an unchanged file is moved correctly, but a file the project changed stays at the old path ("kept: … was removed from Vectora Kit but you changed it") while a pristine copy appears at the new path — the project's edit stops taking effect without an error. Options B and C below therefore need a move map (old path → new path) next to the names in [kit-files.mjs](../../../scripts/lib/kit-files.mjs): `update` moves the project's file, re-keys the lock, and then applies the usual three-way rules. Links inside project-owned files cannot be rewritten; `update` lists them, and the old paths are read with a warning for one major version, as ADR 0015 does for the `aios` names.

## Options

- **A. Change nothing.** Folders stay at the root. Optionally document in [installation](../../installation.md) which folders the kit installs and what to do on a name collision.
- **B. Move the tooling only.** `scripts/` (framework part) → `vectora-kit/scripts/`, `runtime/` → `vectora-kit/runtime/`. These are code with no project content, the most collision-prone names, and they are referenced mostly by the npm scripts block, which the installer owns and rewrites itself.
- **C. Move every folder the framework owns.** B plus `workflows/`, `playbooks/`, `templates/`, `checklists/`, `standards/`, `prompts/`, `integrations/`, `evals/` and the framework documents of `docs/` into `vectora-kit/`. `.agents/`, `project-brain/`, `policies/` and the project's `docs/` stay at the root because the project owns, extends or tunes them. Detailed in the [proposed layout](#proposed-layout).
- **D. Move everything,** including `.agents/` and `project-brain/`. Listed for completeness: it repeats the option ADR 0015 rejected — a folder the installer owns would hold project knowledge and project skills.

| Axis | A. Change nothing | B. Tooling only | C. All framework-owned folders | D. Everything |
| --- | --- | --- | --- | --- |
| Correctness and invariants | No change | Needs move-aware update; small path surface (npm scripts block, `check:framework`, a few docs) | Needs move-aware update; ~230 Markdown files and the link check change; project links to `policies/…` etc. go stale | As C, plus project-owned content inside an installer folder — conflicts with ADR 0015's ownership rule |
| Security and data isolation | No change | No change in trust boundaries; `.claude/settings.json` deny rules that name paths must follow | As B; `policies/` stays, but standards and checklists agents follow move — the agent preamble and AGENTS.md block must point to the new place in the same release | As C, and `policies/` moves too |
| Performance (measurement or measurement plan) | — | No runtime effect expected; measure `npm run check` time before and after | Longer paths in agent context; measure AGENTS.md block and generated agent prompts size in tokens before and after | As C |
| Cost | None | Small: one release, migration code reused for C later | Large: one release mostly of path rewrites, plus a review of every skill | Largest |
| Operations | Collisions handled by `.vectora-new` as today | Projects re-run `setup:ai`; CI calling `node scripts/…` directly must change | As B, plus every bookmark and human habit ("see `policies/`") changes | As C |
| Complexity and maintenance | Root stays crowded | Low; clearer split "product scripts vs kit scripts" | `vectora-kit/` becomes the framework; root keeps only what the project owns — the clearest rule | One folder, but the rule becomes "do not touch, except…" |
| Reversibility | — | Easy: names are constants, old paths read for one major | Hard: a second move would churn every link again | Hard |
| Discoverability for agents | Folders visible at the root | Same | Still visible (`vectora-kit/` is not hidden); one extra path segment | As C |

## Proposed layout

Option C, agreed with the owner on 2026-12-05 as the proposal for the council. The rule: a folder moves into `vectora-kit/` when Vectora Kit owns it; it stays at the root when the project owns, extends or is expected to tune it.

Moves into `vectora-kit/`:

| From | To | Why |
| --- | --- | --- |
| `scripts/*.mjs`, `scripts/lib/`, `scripts/README.md` | `vectora-kit/scripts/` | Tooling code; `scripts/` is the most common product folder name. Referenced mostly from the npm scripts block, which the installer rewrites itself. |
| `runtime/` | `vectora-kit/runtime/` | Tooling code; a common product folder name. |
| `integrations/` | `vectora-kit/integrations/` | Runtime and CI adapters; the project does not edit them. |
| `templates/` | `vectora-kit/templates/` | Framework artifact templates; products often have their own `templates/` (emails, HTML). |
| `workflows/`, `playbooks/`, `checklists/`, `prompts/` | `vectora-kit/<same name>/` | Framework methods; a project edit is still kept through `<file>.vectora-new`. |
| `standards/` | `vectora-kit/standards/` | Framework engineering standards; a project that adapts one keeps its edit through `<file>.vectora-new`, like any managed file. |
| `evals/` | `vectora-kit/evals/` | Reference cases for the framework's agents; product AI evals live with the product code, and `evals/` is common in ML projects. |
| Framework documents: `docs/agents.md`, `architecture.md`, `concepts.md`, `compatibility.md`, `getting-started.md`, `installation.md`, `roadmap.md`, `docs/catalog/`, `docs/organization/`, `docs/framework/` | `vectora-kit/docs/` | Leaves `docs/` entirely to the project. |

Stays at the root:

| Path | Why |
| --- | --- |
| `.agents/` | Canonical source of agents and skills that runtime files are generated from ([ADR 0001](../adr/0001-ai-organization-architecture.md)); the project adds its own and third-party skills there. |
| `project-brain/` | Project knowledge; moving it into an installer folder is the option ADR 0015 rejected. |
| `policies/` | The project is expected to tune it (`quality-gates.json`, `review-routing.json`, the approval matrix); these are the organization's rules a human approves and should be in plain sight. |
| `docs/README.md`, `docs/glossary.md`, `docs/adr/`, `docs/rfc/` | Owned by the project; the ADR checker relies on `docs/adr/`. |
| `vectora-kit.yml`, `AGENTS.md`, `CLAUDE.md`, `.github/`, `.mcp.json` | Decided by ADR 0015 or fixed by tool conventions. |

Result: three framework folders stay at the root (`.agents/`, `project-brain/`, `policies/`) plus `vectora-kit/`, instead of thirteen today.

Delivery:

- Release 4.0, together with the removal of the pre-3.0 `aios` names.
- The [move-aware update](#prerequisite-for-any-move-move-aware-update) comes first, in the same release: the move map lives in [kit-files.mjs](../../../scripts/lib/kit-files.mjs), `update` moves a changed file to its new path and re-keys the lock.
- Links inside project-owned files are listed by `update`, not rewritten; scripts read the old paths with a warning until 5.0.

## Open questions (left for the record)

1. Is there evidence of the collision problem (an installation into a repository with its own `scripts/`, `templates/` or `runtime/`), or is the motivation root clutter only? The measurement plan answers it; it affects the confidence, not the layout.
2. Does `docs/catalog/` belong with the framework documents? It is generated from `.agents/`, which includes the project's own agents and skills.

## Measurement plan

- Collisions: run `vectora-kit init` on synthetic fixtures with common layouts (Node, Python, Go, monorepo with `scripts/`, `templates/`, `docs/`) and count files that land in a folder the product already had.
- Context size: tokens of the AGENTS.md block and of generated agent prompts before and after, same profile.
- Gate time: `npm run check` before and after, same machine.

## Recommendation

C as in the [proposed layout](#proposed-layout), in 4.0, built on the move-aware update. Reason: one rule anyone can apply ("the kit's folders are in `vectora-kit/`, the project's are at the root"), the most likely collisions are gone, and the cost of the link rewrite is paid once, in the release that already breaks paths. B was the smaller step, but a later B → C would churn the same links twice. Confidence: medium — the collision benefit is assumed until the measurement plan checks it, and the link rewrite across ~230 documents is the main delivery risk. Reversal conditions: the council finds the rewrite too risky for one release → B in 4.0, the rest in 5.0; agents measurably find standards or methods worse after the move (evals before and after) → reconsider which folders stay at the root.

## Consultations

Not held: the owner decided without a council. The questions prepared for the roles stay as a checklist for the implementation:

- `devops-engineer` — CI and npm scripts in projects that call `node scripts/…` directly; migration in CI.
- `context-engineer` — paths in the AGENTS.md block, the preamble and generated agent prompts; token budget.
- `security-reviewer` — deny rules in `.claude/settings.json` and the policies agents obey must move in the same release; no window where an agent cannot find them.
- `technical-writer` — link rewrite across the skills and documents, `check:framework` link rules.
- `qa-engineer` — test fixtures for the move-aware update: unchanged, changed, deleted and conflicting files at a moved path.

## Decision

Option C as in the [proposed layout](#proposed-layout), with `docs/catalog/` moving with the framework documents. Decided by the repository owner on 2026-12-05 without convening the council; the consultations above were not held. Recorded in [ADR 0016](../adr/0016-framework-folders-in-vectora-kit.md).
