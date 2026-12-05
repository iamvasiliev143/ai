# Changelog

All notable changes to Vectora Kit. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/) as defined in [compatibility](docs/compatibility.md).

## [1.0.2] — 2026-12-05

### Fixed

- In an installed project, a link whose text repeats its target (such as a template path in a skill) now shows the path under `vectora-kit/` in its text as well, not only in its target.
- The `orchestration` skill had its Runtime section twice.

## [1.0.1] — 2026-12-05

### Changed

- Agent autonomy: when publishing a release starts an automatic publish to a package registry, that publish waits for a human approval, for example a protected deployment environment; the agent does not approve it ([release on instruction](policies/autonomy-levels.md#release-on-instruction)).
- Vectora Kit releases are published to npm from GitHub Actions with trusted publishing: no npm token, a provenance statement for every version; the workflow only stages a version, and it becomes public when the owner approves it on npm with two-factor authentication ([ADR 0018](docs/framework/adr/0018-npm-trusted-publishing.md)).

## [1.0.0] — 2026-12-05

First release. Vectora Kit installs an AI engineering organization into any repository: agents with skills, workflows, councils, Project Brain, a runtime and quality gates. Humans own product vision and final approval; agents work within their autonomy level.

### Installation and updates

- `npx @vectora-os/kit init | update | status` from the npm package; Node.js 22 or newer, no dependencies ([installation](docs/installation.md), [ADR 0017](docs/framework/adr/0017-distribution-through-npm.md)).
- An installation manifest classifies every file as managed (owned by Vectora Kit), seed (created once, owned by the project) or block (a shared file where Vectora Kit owns only a marked block, merged npm scripts, deny rules or a line) ([ADR 0008](docs/framework/adr/0008-installer-and-project-config.md)).
- Lock-based updates never overwrite your changes: a file you changed is kept, and when the framework changed it too, the new version is written next to it as `<file>.vectora-new`. Deletions are respected.
- In a project, the folders Vectora Kit owns are installed under `vectora-kit/`, with links and paths rewritten for that layout; the project root keeps what the project owns, extends or tunes: `.agents/`, `project-brain/`, `policies/`, `docs/` and `vectora-kit.yml` ([ADR 0015](docs/framework/adr/0015-vectora-kit-file-names.md), [ADR 0016](docs/framework/adr/0016-framework-folders-in-vectora-kit.md)).
- `vectora-kit.yml` describes the project, its stack, the activation profile, memory, quality strictness and runtimes; agents receive it as project context. Stack detection fills it on `init`.
- npm, pnpm, Yarn and Bun projects: scripts, gates, hints and the seeded CI workflow use the project's package manager; a script name the project already uses gets the `vectora:` prefix.

### AI organization

- 37 agents, one per zone of responsibility, and 142 skills, technologies being skills rather than agents ([ADR 0009](docs/framework/adr/0009-minimal-agent-roster.md); [agent catalog](docs/catalog/agents.md), [skill catalog](docs/catalog/skills.md)).
- 11 activation profiles (`core` with 20 agents, `solo-dev`, `startup`, `web-product`, `ai-product`, `ai-company`, `platform`, `fintech`, `game-dev`, `enterprise`, `full`) with fallback agents for inactive roles ([ADR 0002](docs/framework/adr/0002-activation-profiles.md)).
- Official framework skills taken in as is from the vendors (Angular, NestJS, Next.js, Svelte), pinned by folder hash and linked only when the project stack names them; third-party skills pinned in `skills-lock.json` are validated by hash before they are linked ([ADR 0014](docs/framework/adr/0014-vendor-skills-and-stack-mcp-servers.md)).
- Councils and AI debate for major decisions: blind positions, critique rounds, a tally with `npm run council` and a consensus record for human approval ([ADR 0003](docs/framework/adr/0003-councils-and-consensus.md)).
- 18 workflows, 16 playbooks, 28 templates, 13 checklists and 18 engineering standards.
- Policies for autonomy levels, the approval matrix, quality gates, review and team routing, agent safety, data handling and model usage. An agent publishes a release only on the release owner's explicit instruction for that release ([ADR 0012](docs/framework/adr/0012-release-on-explicit-instruction.md)).

### Runtime, knowledge and quality

- `npm run org`: router that assembles the team for a request (requests in Russian included), task planner, memory loader with skill selection, executor with run state, reviewer routing and evaluator ([ADR 0007](docs/framework/adr/0007-runtime-layer.md)).
- Project Brain: a search layer over the project's lessons, patterns, incidents and decisions (`npm run brain`) ([ADR 0004](docs/framework/adr/0004-project-brain.md)).
- Quality gates from one configuration (`npm run check`, `policies/quality-gates.json`), with manual gates that need evidence in the handoff ([ADR 0005](docs/framework/adr/0005-quality-gates-runner.md)).
- 38 reference eval cases and agent-quality suites (`npm run evals`).
- Runtime adapters for Claude Code, Codex, OpenCode, Cursor, Windsurf and GitHub Copilot (`npm run setup:ai`); generated files carry a marker, and files without it are never deleted ([compatibility](docs/compatibility.md#agent-runtimes)).
- No MCP servers by default; `init` adds only the official servers of the detected frameworks, and `init --no-mcp` keeps the files empty ([ADR 0006](docs/framework/adr/0006-no-default-mcp-servers.md), [ADR 0014](docs/framework/adr/0014-vendor-skills-and-stack-mcp-servers.md)).

### Contributing

- Contributions are accepted under MIT with a Developer Certificate of Origin sign-off on every commit (`git commit -s`), no CLA ([ADR 0013](docs/framework/adr/0013-contributions-under-mit-with-dco.md), [CONTRIBUTING.md](CONTRIBUTING.md)).

[1.0.2]: https://github.com/vectora-os/kit/releases/tag/v1.0.2
[1.0.1]: https://github.com/vectora-os/kit/releases/tag/v1.0.1
[1.0.0]: https://github.com/vectora-os/kit/releases/tag/v1.0.0
