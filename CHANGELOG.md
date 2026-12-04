# Changelog

All notable changes to Vectora Kit (named AI Engineering OS until 1.1). Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/) as defined in [docs/compatibility.md](docs/compatibility.md).

## [3.0.0] — 2026-12-04

### Changed (breaking)

- **Vectora Kit's files are named after Vectora Kit** ([ADR 0015](docs/framework/adr/0015-vectora-kit-file-names.md)). `.aios.yml` → `vectora-kit.yml`; `.aios/lock.json` → `vectora-kit/lock.json`; `aios.manifest.json` → `vectora-kit/manifest.json`; block markers `aios:start`/`aios:end` → `vectora-kit:start`/`vectora-kit:end`; `<file>.aios-new` → `<file>.vectora-new`; npm script `aios:<name>` → `vectora:<name>`; `.cursor/rules/aios.mdc` and `.windsurf/rules/aios.md` → `vectora-kit.mdc` and `vectora-kit.md`; `AI_ORG_PROFILE` → `VECTORA_PROFILE`.
- Migration: run `vectora-kit update`, then `npm run setup:ai`. `update` renames the configuration, moves the lock, replaces the block markers, renames pending `.aios-new` files and replaces its old npm scripts (a script you changed is kept). Rename `AI_ORG_PROFILE` in CI and scripts yourself. Until 4.0 the old names are still read, with a warning ([installation](docs/installation.md#from-a-version-before-30)).

### Added

- Official framework skills, taken in as is from the vendors' repositories: Angular, NestJS, Next.js and Svelte (7 skills; [ADR 0014](docs/framework/adr/0014-vendor-skills-and-stack-mcp-servers.md), [intake report](docs/framework/vendor-skills.md)). They are pinned in `.agents/vendor-skills.lock.json`, update with the framework, and are linked only when `vectora-kit.yml` declares their stack. A project pin of the same name in `skills-lock.json` still wins. They replace the framework's `angular` skill. Vendor skills that install other skills, sign up to services or act outside the project were rejected; the instructions of this kind left in accepted skills are listed in the intake report, and the [agent safety policy](policies/agent-safety.md#third-party-instructions) says agents do not follow them.
- `vectora-kit init` adds the official MCP servers of the detected frameworks to `.mcp.json` and `.codex/config.toml`: Angular CLI (read-only), Next.js DevTools (pinned, usage telemetry off) and Svelte (written disabled: its autofixer receives component source code) ([integrations/mcp.md](integrations/mcp.md#servers-for-the-project-stack); security assessment in ADR 0014). `init --no-mcp` keeps the files empty; `update` does not touch them.
- Stack detection recognizes SvelteKit (`@sveltejs/kit`) as Svelte.
- Design skills: `ui-design` (visual hierarchy, spacing and type scales, colour roles, the interactive state contract, component geometry rules), `design-system` (tiered design tokens and themes, a token pipeline, component API conventions, the component catalogue, contribution, versioning and deprecation, drift detection) and `visual-regression-testing` (snapshot selection, deterministic rendering, a pinned environment, thresholds and masks, baseline review, triage). Attached to `frontend-engineer`, `mobile-engineer` (`ui-design`), `qa-engineer` (`visual-regression-testing`) and `software-engineer` (`design-system`, `visual-regression-testing`), which stands in for `frontend-engineer` in the `core` profile.
- `accessibility` covers non-text contrast, colour as the only cue, focus not obscured, reflow, text resize and spacing, target size, and content on hover or focus.
- Eval cases for the design skills (`frontend-engineer-001`, `-002`, `-003`, `qa-engineer-003`) with pass thresholds set by the owner.
- An optional `visual-regression` gate in `policies/quality-gates.json`: reported as not configured until a project with screenshot tests sets its command; it never blocks.
- Contributions to the framework source are accepted under MIT, with a Developer Certificate of Origin sign-off on every commit (`git commit -s`) and no CLA ([ADR 0013](docs/framework/adr/0013-contributions-under-mit-with-dco.md), [CONTRIBUTING.md](CONTRIBUTING.md#license-of-contributions-and-sign-off)). The required `dco` check runs only in this repository; projects that install Vectora Kit get neither the check nor the rule.

### Changed

- `skills:link` no longer links a third-party skill (`skills-lock.json` or `.agents/vendor-skills.lock.json`) whose folder differs from its pinned hash, and exits non-zero; before, only `agents:check` caught it, after the skill had reached agent sessions.
- The installed `ai-checks.yml` template and the repository workflows use `actions/checkout` v7.0.1 and `actions/setup-node` v7.2.0, pinned to commit digests with a `# vX.Y.Z` comment. The project copy of the workflow keeps that comment, so Renovate in a project still sees the version. Checkout v7 refuses fork pull request code under `pull_request_target` and `workflow_run` unless `allow-unsafe-pr-checkout` is set; the template runs on `pull_request`, so it is not affected.
- The project copy of `ai-checks.yml` uses `pnpm/action-setup` v6.1.1 and `oven-sh/setup-bun` v2.2.0, pinned to commit digests with a `# vX.Y.Z` comment, instead of the floating `@v6` and `@v2` tags. Renovate now tracks both through a custom manager on `scripts/lib/ci-workflow.mjs`, and their updates never merge automatically, like the installed template's.
- An agent may publish a release (version tag and release notes on the repository host) on the release owner's explicit instruction for that release, after the release is merged and its checks pass ([ADR 0012](docs/framework/adr/0012-release-on-explicit-instruction.md), [release on instruction](policies/autonomy-levels.md#release-on-instruction)). The release decision, merging, deploying and production stay with humans. A project that wants the stricter rule adds it as a project invariant.

## [2.0.0] — 2026-12-02

### Changed (breaking)

- **Agent roster: 110 → 37 agents**, one per zone of responsibility; technologies are skills ([ADR 0009](docs/framework/adr/0009-minimal-agent-roster.md)). The core profile still has 20 agents. Merged agents passed their roles, skills, trigger keywords, scope and KPIs to their successors; for example, the 20 `*-decision` agents became one read-only `decision-analyst`, and the security specialists became `security-engineer` and `security-reviewer`. `knowledge-curator` is now `context-engineer` in the AI platform department: it owns Project Brain, the project part of `AGENTS.md`, context packs and their token budgets.
- Migration: `retiredAgents` in `.agents/org.config.json` maps every removed agent to its successor. `vectora-kit update` renames removed agents in `.aios.yml` `agents.extra` and lists each rename. Old ids in a project's own workflows still resolve to the successor; `check:framework` names the successor for each such actor, so rename them by hand.
- Councils have fewer, non-overlapping members (`policies/councils.json`); dependency changes are reviewed by `security-reviewer`, CI pipelines by `devops-engineer`.

### Added

- Team assembly: `npm run org -- route` returns the **team** — the workflow's actors plus the specialists of the zones (concerns) the request touches, from [policies/team-routing.json](policies/team-routing.json). `npm run org -- start` keeps the specialists that are not workflow actors with the run, and every dispatched card lists them.
- Requests in Russian are routed through a lexicon of word stems in the same file (`npm run org -- route "Добавь OAuth через GitHub"` → `new-feature`, with the security specialists in the team).

### Fixed

- Independent review routing: the schema rule no longer sends documents such as `workflows/migration.md` to `database-engineer`, and in profiles without `performance-reviewer` the performance review falls back to `code-reviewer` instead of `performance-engineer`, the author of the optimization.
- The Project Brain and router tokenizer split words at combining marks (`й`, `ё`, accented Latin letters); it now drops the marks, so such words stay whole.

## [1.1.0] — 2026-12-01

### Changed

- Renamed to **Vectora Kit** and moved to the [vectora-os](https://github.com/vectora-os) organization: `npx vectora-os/kit init` (old `iamvasiliev143/ai` and `iamvasiliev143/ai-os` URLs redirect), the command is `vectora-kit`, the package is `vectora-kit`. Project files keep their names (`.aios.yml`, `.aios/lock.json`, `aios.manifest.json`, `aios:start` blocks, `*.aios-new`), so existing installs update with no migration; agent files generated under the old name are recognized and replaced by `agents:sync`.

### Added

- Third-party skills pinned in `skills-lock.json` work end to end (`scripts/lib/skills-lock.mjs`): validated in their own format plus a folder-hash check (same algorithm as the `skills` CLI), always linked into `.claude/skills`, skipped by `check:links`, listed in the catalog, and left alone by `ai-os update` even when they replace a same-named framework skill. Before, the documented as-is intake failed `agents:check` and the skill was never linked.

### Fixed

- `check:docs` called `npm run`, so it failed with `EBADDEVENGINES` in pnpm, Yarn and Bun projects whose `devEngines` forbid npm. It now runs the three checks with `node` directly.
- The installer and the `brain`, `council`, `gates` and `new` scripts exited silently, doing nothing, when started through a symlink or a short Windows path — which is how `pnpm dlx` starts a bin. The entry check now compares real paths (`scripts/lib/entry.mjs`).
- pnpm, Yarn and Bun projects: quality gates ran project scripts with `npm run`, which fails where `devEngines.packageManager` forbids npm (`EBADDEVENGINES`). Gates and installer hints now use the project's package manager (`scripts/lib/package-manager.mjs`); installation docs show `pnpm dlx`, `yarn dlx` and `bunx`.
- pnpm, Yarn and Bun forward `--` to the script, so `pnpm run brain -- check` (and the `brain` gate) failed with a usage error. Gates pass arguments in the form the package manager expects, and every AI OS command ignores a leading `--`.
- The seeded `ai-checks.yml` workflow ran `npm run` and installed no dependencies, so it failed in pnpm, Yarn and Bun projects and could not run project gates. `init` now builds it for the project's package manager: setup step, cached install from the lockfile, Node version from `.nvmrc` / `.node-version` (`scripts/lib/ci-workflow.mjs`). An npm project without a lockfile still gets the template unchanged.
- Hints named `npm run` regardless of the project: `org` next steps, task cards and delegation prompts, `brain`, `council` and `new` usage, the project context and the agent preamble in generated agent files now use the project's package manager.

## [1.0.0] — 2026-11-30

First versioned release: the framework becomes installable into any repository.

### Added

- Installer run from GitHub with `npx iamvasiliev143/ai-os init`: `ai-os init | update | status` with an installation manifest (managed, seed and block files), `.aios/lock.json` and three-way protection of local changes (`<file>.aios-new`); stack detection on `init`.
- Project configuration `.aios.yml`: project, stack (stack-based agent activation), profile, memory, quality strictness, runtimes; injected into agents as Project context.
- Profiles as files in `.agents/profiles/`, adding `solo-dev`, `startup`, `enterprise`, `game-dev`, `fintech`, `ai-company`.
- Runtime adapters for OpenCode, Cursor, Windsurf and GitHub Copilot next to Claude Code and Codex; generated files carry a marker and files without it are never deleted.
- Runtime layer (`npm run org`): router, task planner, memory loader with skill selection, executor with run state, reviewer routing, evaluator.
- Agent-quality eval suites with concept-coverage scoring.
- Integration examples generated from real installs: Node API, NestJS microservice, Angular app, AI startup.

### Changed

- Positioning: "AI Engineering OS for any repository" instead of a copy-to-use template.
- Framework ADRs moved to `docs/framework/adr/`; `docs/adr/` is reserved for the project's own decisions.
- `AGENTS.md`, `docs/README.md` and `.gitignore` split into a project part and an AI OS block.
- Framework files link only to files installed with the framework, enforced by `npm run check:framework`.
- No MCP servers are connected by default.

### Before 1.0

The repository was a copy-to-use template with 110 agents, 133 skills, workflows, playbooks, councils, Project Brain and quality gates.
