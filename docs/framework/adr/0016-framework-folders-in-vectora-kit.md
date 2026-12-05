# 0016. The folders Vectora Kit owns live in `vectora-kit/`

Status: proposed
Date: 2026-12-05
Deciders: repository owner (option C of the RFC chosen on 2026-12-05); council: not convened — the owner decided without one
Refines: [0008](0008-installer-and-project-config.md), [0015](0015-vectora-kit-file-names.md)

## Context

ADR 0015 moved Vectora Kit's own files into a visible `vectora-kit/` folder and left the framework folders (`.agents/`, `workflows/`, `policies/`, `scripts/` and the rest) as a separate decision. In a project they take thirteen top-level folders, several with names products already use (`scripts/`, `templates/`, `runtime/`, `docs/`, `evals/`). A folder collision mixes product and framework files without warning, and a person opening the repository cannot tell which folders belong to the product.

Inventory, options and measurements: [RFC: Where the framework folders live in a project](../rfc/2026-12-05-framework-folders-in-vectora-kit.md).

## Options

1. **Change nothing.** No migration; the root stays crowded and collisions stay possible.
2. **Move the tooling only** (`scripts/`, `runtime/`). Removes the most likely collisions with little link churn, but a later full move would rewrite the same links twice.
3. **Move every folder Vectora Kit owns; keep at the root what the project owns, extends or tunes.**
4. **Move everything,** including `.agents/` and `project-brain/`. Rejected for the reason ADR 0015 rejected one folder for all: the installer's folder would hold project knowledge and project skills.

## Decision

Option 3, in version 4.0.

The rule: a folder moves into `vectora-kit/` when Vectora Kit owns it; it stays at the root when the project owns, extends or is expected to tune it.

| Before 4.0 | From 4.0 |
| --- | --- |
| `scripts/*.mjs`, `scripts/lib/`, `scripts/README.md` | `vectora-kit/scripts/` |
| `runtime/` | `vectora-kit/runtime/` |
| `integrations/` | `vectora-kit/integrations/` |
| `templates/` | `vectora-kit/templates/` |
| `workflows/`, `playbooks/`, `checklists/`, `prompts/`, `standards/` | `vectora-kit/<same name>/` |
| `evals/` | `vectora-kit/evals/` |
| `docs/agents.md`, `architecture.md`, `concepts.md`, `compatibility.md`, `getting-started.md`, `installation.md`, `roadmap.md`, `docs/catalog/`, `docs/organization/`, `docs/framework/` | `vectora-kit/docs/` |

Stay at the root: `.agents/` (canonical agents and skills, extended by the project — [ADR 0001](0001-ai-organization-architecture.md)), `project-brain/` (project knowledge), `policies/` (tuned by the project and approved by a human), the project's `docs/README.md`, `docs/glossary.md`, `docs/adr/`, `docs/rfc/`, and the files ADR 0015 placed (`vectora-kit.yml`, the Vectora Kit blocks in `AGENTS.md`, `CLAUDE.md`, `package.json` and the rest).

`docs/catalog/` moves with the framework documents: it is generated, and the project does not edit it, even though it lists the project's own agents and skills.

The new paths live in [kit-files.mjs](../../../scripts/lib/kit-files.mjs) together with a move map (old path → new path).

Migration:

- `vectora-kit update` moves files by the move map before applying the update rules of ADR 0008: a file the project changed is moved with its changes, the lock is re-keyed to the new path, and a pending `<file>.vectora-new` moves with its file. Without this, a changed file would stay at the old path while a fresh copy appeared at the new one, and the project's edit would stop taking effect without an error.
- The Vectora Kit blocks (`AGENTS.md`, `docs/README.md`, npm scripts, `.gitignore`, `.claude/settings.json` deny rules) are rewritten with the new paths; `npm run setup:ai` regenerates the runtime files.
- Links to old paths in the project's own files are not rewritten; `update` lists them. Until 5.0 the scripts accept the old locations with a warning that names the new one.

## Consequences

- Breaking change to installed contracts (file locations): major version 4.0, with a migration section in the changelog. It ships together with the removal of the pre-3.0 `aios` names.
- A project's CI or scripts that call `node scripts/…` or `node runtime/…` directly must change; the changelog says so.
- Every relative link to a moved folder changes: about 230 Markdown files in this repository, including 83 under `.agents/`. `check:framework` and the link check enforce the new paths.
- The agent preamble and the `AGENTS.md` block must point to the new locations in the same release, so agents never look for standards or checklists in a place that no longer exists.
- Accepted ADRs keep the old paths in their text; they describe the state when they were written.
- Reversal: paths are constants in one module and the move map works in either direction, but every moved link would change again; reversal is expensive and should come with evidence (for example, agents' eval results worse after the move than before).
