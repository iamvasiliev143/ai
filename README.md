# AI-native engineering organization

An open-source framework that turns a repository into an **operating system for an AI software company**: 110 specialized agents in 12 departments, 133 reusable skills, 18 workflows, 16 playbooks, councils with multi-agent consensus, a persistent Project Brain, quality gates, evals and KPIs — for Claude Code and Codex. Humans own product vision and final approval; everything else is delegated to agents, with independent review and evidence at every step.

Status: framework template — no product code. How to apply it to a project — [below](#applying-the-template-to-a-project).

```text
AI coding assistant → AI development team → AI software company → autonomous engineering organization
                                                   ▲ this repository             ▲ roadmap
```

## What's inside

| Layer | What | Where |
| --- | --- | --- |
| Organization | 110 agents in 12 departments (product and delivery, architecture, decision board, engineering, infrastructure, security, quality, review, operations, documentation, engineering excellence, AI platform); each with mission, scope, inputs, outputs, tools, constraints, escalation, example, KPIs, success criteria, prompt template | [agent catalog](docs/catalog/agents.md), [structure](docs/organization/structure.md) |
| Methods | 133 skills (process, architecture, patterns, APIs, stacks, data, messaging, cloud, delivery, reliability, security, quality, AI, docs), each with purpose, inputs, outputs, steps, best practices, mistakes, example, reusable prompt | [skill catalog](docs/catalog/skills.md) |
| Processes | 18 workflows with actors, parallel groups, checkpoints, gates, escalation; 16 playbooks for outages, breaches, rollbacks, DR, leaks, performance | [workflows](workflows/README.md), [playbooks](playbooks/README.md) |
| Governance | Autonomy levels, approval matrix and RACI, 4 councils with debate mode and a deterministic consensus tally, agent safety, data and model policies | [policies](policies/README.md), [councils](docs/organization/councils.md) |
| Memory | Project Brain: context, ADRs, RFCs, patterns, anti-patterns, lessons, incidents, reports, release history — one search command | [project-brain](project-brain/README.md) |
| Quality | Gates from one config, 13 checklists, 18 engineering standards, 28 templates, eval cases, a 50-metric KPI dictionary | [gates](policies/quality-gates.md), [checklists](checklists/README.md), [standards](standards/README.md), [templates](templates/README.md), [evals](evals/README.md), [metrics](docs/organization/metrics.md) |
| Tooling | Zero-dependency Node.js scripts: generation, validation, catalog, brain search, council tally, gate runner, scaffolding | [scripts](scripts/README.md) |

Design and data flow — [framework architecture](docs/architecture.md). Vocabulary — [concepts](docs/concepts.md).

## Quick start

Requires the Node.js version from [package.json](package.json) (`engines`); there are no external dependencies.

```bash
git clone <repository-url> && cd <folder>
npm run setup:ai                       # agents and skill links for the default "core" profile (20 agents)
npm run check                          # pre-merge quality gates
npm run setup:ai -- --profile full     # or load the whole organization (110 agents)
```

Then describe a task to Claude Code or Codex at the repository root; the main session routes it through the organization ([getting started](docs/getting-started.md)). GitHub access goes through the `gh` CLI (`gh auth login`); no MCP servers are connected by default — to add one, see [integrations/mcp.md](integrations/mcp.md).

## Commands

| Command | What it does |
| --- | --- |
| `npm run setup:ai [-- --profile <name>]` | `skills:link` + `agents:sync` for the active profile |
| `npm run check` | Pre-merge quality gates (`npm run gates -- --stage pre-merge`) |
| `npm run gates -- --stage pre-release [--strict] [--list]` | Release gates; `--strict` fails on unconfigured gates |
| `npm run check:docs` | Links and anchors, agents and skills schema, catalog freshness |
| `npm run check:framework` | Directory READMEs, incoming links, required sections, actor and path references |
| `npm run agents:sync` / `agents:check` | Validate all agents and skills; generate runtime agents for the profile |
| `npm run skills:link` | Link the profile's skills into `.claude/skills/` |
| `npm run catalog` / `catalog:check` | Regenerate / verify `docs/catalog/` |
| `npm run brain -- query "<text>"` | Search Project Brain; also `new`, `check`, `stats` |
| `npm run council -- tally <dir> --council <name>` | Consensus record from council positions |
| `npm run evals` | Validate eval cases and show coverage |
| `npm run new -- agent\|skill\|adr\|rfc …` | Scaffold artifacts to their standards |
| `npm test` | Tests of the framework scripts |

## How work flows

1. A human states a goal; the orchestrating session picks a [workflow](workflows/README.md), consults Project Brain and routes steps to agents (or their fallbacks).
2. Each step is a task card with an owner, allowed files and acceptance criteria; independent steps run in parallel in separate worktrees.
3. Major decisions go to a [council](docs/organization/councils.md): blind positions, critique, tally, recorded dissent → human decision.
4. Every change passes the [quality gates](policies/quality-gates.md) and an independent review in a fresh session.
5. Humans approve, merge and release; lessons go back into [Project Brain](project-brain/README.md).

Full task workflow, states and authority — [docs/agents.md](docs/agents.md); a worked example — [team invitations](examples/team-invitations/README.md).

## Applying the template to a project

1. Create a repository from the template (the **Use this template** button on GitHub) or copy the files.
2. **README.md and `package.json`:** describe the project instead of the template, change `name`; the project status lives only in `docs/README.md`.
3. **AGENTS.md:** product name and description, "Repository map", "Invariants" — replace the lines in angle brackets.
4. **Project Brain context:** fill in [business context](project-brain/context/business-context.md), [architecture overview](project-brain/context/architecture-overview.md), [repository map](project-brain/context/repository-map.md), [code ownership](project-brain/context/code-ownership.md), [dependencies](project-brain/context/dependencies.md).
5. **Framework ADRs:** review [ADR 0001–0006](docs/adr/README.md) and accept or amend them; then the first project ADRs (stack, storage, access model) per the `architecture-decisions` skill.
6. **Profile:** choose or define a profile in [.agents/org.config.json](.agents/org.config.json) (`core`, `web-product`, `ai-product`, `platform`, `full`), then `npm run setup:ai`.
7. **Stack skills:** adapt or add skills for your stack per `skill-engineering` (`npm run new -- skill <id> --category languages-frameworks --agent <agent>`).
8. **Quality gates:** add lint, format, type check, tests, secret scan and dependency audit as npm scripts and set their `command` in [policies/quality-gates.json](policies/quality-gates.json); enable automatic CI runs on PRs and pushes to `main` ([workflow](.github/workflows/ai-checks.yml)).
9. **KPI targets:** set targets for the metrics you track in [docs/organization/metrics.md](docs/organization/metrics.md).
10. **GitHub:** protect `main` (PRs only, required CI checks), CODEOWNERS for sensitive paths ([GitHub integration](integrations/github.md)).
11. **License:** replace the template's [LICENSE](LICENSE) with the project's license.
12. `npm run setup:ai` and `npm run gates -- --stage pre-merge --strict` must pass without errors.

## License

[MIT](LICENSE).
