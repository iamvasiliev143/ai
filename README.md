# AI-native repository template

A template for projects where code, tests, documentation and review are done by AI agents (Claude Code, Codex), while a human sets tasks, makes decisions and approves the result. The template defines agent roles, their skills, the task workflow, documentation and ADR rules, and the checks that keep all of this consistent.

Status: process template, no product code. How to apply it to a project — [below](#applying-the-template-to-a-project).

## What's inside

| Path | Purpose |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Entry point for any agent: repository map, commands, invariants, restrictions, skills table. `CLAUDE.md` points to it. |
| `.agents/agents/` | Canonical agent profiles ([agents table](docs/agents.md#agents)): zone, how it works, prohibitions, result. |
| `.agents/skills/` | Canonical agent skills (methods): steps with completion criteria ("Done when") and checklists. |
| [docs/agents.md](docs/agents.md) | Registry of agents and roles, task and feature workflow, states, RACI, authority. |
| [docs/adr/](docs/adr/README.md) | Rules, template and index of architecture decisions. |
| [docs/glossary.md](docs/glossary.md) | Project terms. |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Rules for code, documentation and working with agents. |
| [.mcp.json](.mcp.json), [.codex/config.toml](.codex/config.toml) | Project MCP servers: GitHub and Notion. |
| [.claude/settings.json](.claude/settings.json) | Restrictions on reading `.env*` for Claude Code. |
| [scripts/](scripts/) | Generation of agent files and skill links; `scripts/tests/` — script tests. |
| [.github/](.github/pull_request_template.md) | PR template with the handoff report; CI checks — [manual runs only](.github/workflows/ai-checks.yml). |

Files in `.claude/agents/`, `.claude/skills/` and `.codex/agents/` are generated from `.agents/` and are not stored in git.

## Quick start

Requires the Node.js version from [package.json](package.json) (`engines`); there are no external dependencies.

```bash
git clone <repository-url> && cd <folder>
npm run setup:ai   # skill links for Claude Code and agent files for Claude Code and Codex
npm run check      # docs, agents and skills checks plus script tests
```

For the GitHub MCP server set the `GITHUB_PAT` environment variable — a fine-grained token with minimal permissions on the required repositories (example — [.env.example](.env.example)). Notion connects via OAuth on the agent's first request.

## Commands

| Command | What it does |
| --- | --- |
| `npm run setup:ai` | `skills:link` + `agents:sync` — after cloning and after editing agents or skills |
| `npm run skills:link` | Links `.claude/skills/<name>` → `.agents/skills/<name>` |
| `npm run agents:sync` | Checks the canonical agents and skills, generates `.claude/agents/` and `.codex/agents/` |
| `npm run agents:check` | Only checks the canonical agents and skills |
| `npm run check:docs` | Links and anchors in all Markdown files, incoming links to `docs/` documents, ADR numbering, `agents:check` |
| `npm run check` | All checks before handing off work; the project adds its own (lint, types, tests) here |
| `npm test` | Tests of the template scripts |

## How to work

1. A task gets an owner, allowed files, an input contract and acceptance criteria.
2. The assignee agent works per its skill in a separate branch and hands off a PR with a handoff report.
3. Review is done by another agent in a separate session (`code-reviewer`; for access and secrets — `security-reviewer`).
4. Merging and releases are decided by a human.

Full workflow, roles and authority — [docs/agents.md](docs/agents.md#workflow).

## Applying the template to a project

1. Create a repository from the template (the **Use this template** button on GitHub) or copy the files.
2. **README.md and `package.json`:** describe the project instead of the template, change `name`; the project status lives only in `docs/README.md`.
3. **AGENTS.md:** product name and description, "Repository map", "Commands", "Invariants" — replace the lines in angle brackets.
4. **docs/README.md:** project status and the first product documents (brief, release scope).
5. **First ADRs:** stack, storage, access model — per the `architecture-decisions` skill; index in [docs/adr/README.md](docs/adr/README.md).
6. **Stack skills** (frameworks, UI library, test tools) — per the `skill-engineering` skill; add them to the skills table in `AGENTS.md` and to the skills of `software-engineer` and `code-reviewer`. If the project builds its own MCP server — skills for the MCP Engineer role ([role registry](docs/agents.md#role-registry)).
7. **`npm run check`:** add the project's checks (lint, types, tests) and the same set to CI; enable automatic CI runs on PRs and pushes to `main` ([workflow](.github/workflows/ai-checks.yml)).
8. **GitHub:** protect `main` (PRs only, required CI checks), CODEOWNERS for sensitive paths.
9. **License:** replace the template's [LICENSE](LICENSE) with the project's license.
10. `npm run setup:ai` and `npm run check` must pass without errors.

## License

[MIT](LICENSE).
