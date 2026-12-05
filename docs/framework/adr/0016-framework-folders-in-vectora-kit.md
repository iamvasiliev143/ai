# 0016. In a project, the folders Vectora Kit owns live in `vectora-kit/`

Status: proposed
Date: 2026-12-05
Deciders: repository owner (option C of the RFC chosen on 2026-12-05; the framework source keeps its layout; no migration; release as 1.0.0); council: not convened — the owner decided without one
Refines: [0008](0008-installer-and-project-config.md), [0015](0015-vectora-kit-file-names.md)

## Context

ADR 0015 moved Vectora Kit's own files into a visible `vectora-kit/` folder and left the framework folders (`workflows/`, `scripts/`, `templates/` and the rest) as a separate decision. Installed into a project, they took thirteen top-level folders, several with names products already use (`scripts/`, `templates/`, `runtime/`, `docs/`, `evals/`). A folder collision mixes product and framework files without warning, and a person opening the repository cannot tell which folders belong to the product.

The problem exists in projects, not in the framework source, where the framework is the product.

No project has installed Vectora Kit yet, so the change needs no migration, and the compatibility with the pre-3.0 "aios" names that ADR 0015 kept has nobody to serve.

Inventory, options and measurements: [RFC: Where the framework folders live in a project](../rfc/2026-12-05-framework-folders-in-vectora-kit.md).

## Options

1. **Change nothing.** The project root stays crowded and collisions stay possible.
2. **Move the tooling only** (`scripts/`, `runtime/`). Removes the most likely collisions, but a later full move would change the same paths twice.
3. **In a project, put every folder Vectora Kit owns under `vectora-kit/`; keep at the root what the project owns, extends or tunes.** Two ways to get there:
   - a. the same layout in the framework source: what is in the source is copied one to one;
   - b. the framework source keeps its folders at the root, and the installer maps the paths when it copies.
4. **Move everything,** including `.agents/` and `project-brain/`. Rejected for the reason ADR 0015 rejected one folder for all: the installer's folder would hold project knowledge and project skills.

## Decision

Option 3b, in version 1.0.0.

In a project, a folder goes into `vectora-kit/` when Vectora Kit owns it; it stays at the root when the project owns, extends or is expected to tune it.

| Framework source | Installed project |
| --- | --- |
| `scripts/` | `vectora-kit/scripts/` |
| `runtime/` | `vectora-kit/runtime/` |
| `integrations/` | `vectora-kit/integrations/` |
| `templates/` | `vectora-kit/templates/` |
| `workflows/`, `playbooks/`, `checklists/`, `prompts/`, `standards/` | `vectora-kit/<same name>/` |
| `evals/` | `vectora-kit/evals/` |
| `docs/agents.md`, `architecture.md`, `compatibility.md`, `concepts.md`, `getting-started.md`, `installation.md`, `roadmap.md`, `docs/catalog/`, `docs/organization/`, `docs/framework/` | `vectora-kit/docs/` |

Stay at the root in both layouts: `.agents/` (canonical agents and skills, extended by the project — [ADR 0001](0001-ai-organization-architecture.md)), `project-brain/` (project knowledge), `policies/` (tuned by the project and approved by a human), the project's `docs/README.md`, `docs/glossary.md`, `docs/adr/`, `docs/rfc/`, and the files ADR 0015 placed (`vectora-kit.yml`, the Vectora Kit blocks in `AGENTS.md`, `CLAUDE.md`, `package.json` and the rest).

How the two layouts stay consistent ([layout.mjs](../../../scripts/lib/layout.mjs)):

- The manifest keeps source paths. The installer writes each file at its installed path, and the lock records installed paths and the hashes of the files as written, so the update rules of ADR 0008 work unchanged.
- In Markdown, JSON, YAML and TOML files the installer recomputes relative links for the new places and rewrites root-relative paths to moved folders (`templates/adr.md` → `vectora-kit/templates/adr.md`), including the npm scripts it adds and the Vectora Kit blocks. Only paths that exist in the framework source are rewritten. Third-party skills are copied byte for byte, because their folder hashes are checked. Decision records (framework ADRs and RFCs) keep their wording; only their links are adjusted.
- Scripts find the repository root and framework files in either layout (`findRoot`, `kitPath`); `check:framework` validates either layout.
- A source text that names one of the moved folders without meaning it (a skill's own `scripts/` folder) must be written without the slash; CONTRIBUTING says so.

No migration: the pre-3.0 names of ADR 0015 (`.aios.yml`, `.aios/lock.json`, `aios:` block markers, `<file>.aios-new`, `AI_ORG_PROFILE`) are no longer read. This refines ADR 0015, which kept reading them until 4.0. Version numbering restarts at 1.0.0, and the earlier releases are removed.

Option 3a was rejected by the owner: the problem exists only in projects, so the framework source keeps its layout.

## Consequences

- A project root holds `.agents/`, `policies/`, `project-brain/`, `docs/`, `vectora-kit/` and configuration files.
- The installer transforms files when it copies them; an error in the transformation is a broken link or path in every project. The installer tests install into an empty and an existing project and run all framework checks inside them.
- Paths in the framework source are written for the source layout; a path an agent reads in a project is the installed one.
- Reversal: option 3a (the same layout in the source) removes the transformation at the cost of moving the source folders; the installed layout does not change.
