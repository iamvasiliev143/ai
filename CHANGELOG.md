# Changelog

All notable changes to AI Engineering OS. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/) as defined in [docs/compatibility.md](docs/compatibility.md).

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
