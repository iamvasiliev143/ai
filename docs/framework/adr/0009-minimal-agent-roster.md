# 0009. Minimal agent roster: one agent per zone of responsibility, team assembly by concerns

Status: accepted
Date: 2026-12-02
Deciders: repository owner; council: not convened (framework change requested by the owner — to be reviewed by the Engineering Council before acceptance)
Refines: [0002](0002-activation-profiles.md), [0007](0007-runtime-layer.md)

## Context

The organization had 110 agents in 12 departments. [ADR 0002](0002-activation-profiles.md) limited the context cost per session with profiles, but the number of agents kept costing elsewhere:

- **Routing dilution.** Many agents with overlapping descriptions compete for the same words. `npm run org -- route "add OAuth login via GitHub"` ranked `cicd-engineer` first (for the word "GitHub"); no security agent was in the result, although the task is about authentication.
- **Duplication.** 20 decision agents (`database-decision`, `queue-decision`, `orm-decision`, …) ran one and the same process (the `decision-analysis` skill) over different option lists; 11 security agents and 9 architecture roles overlapped in the same way. Technologies were split into agents although the methods already live in skills.
- **Maintenance.** Every agent carries KPIs, prompt templates, eval coverage and references in workflows, councils and profiles. Eval coverage was 21 of 110.
- **Languages.** A request in Russian (`"Добавь OAuth через GitHub"`) matched no workflow: routing terms are English and the tokenizer split Cyrillic words at combining marks (`й`).

The product goal of Vectora is context, orchestration and memory, not the number of agents. A user describes a task; the system assembles the team.

## Options

1. **Keep the roster; tune descriptions and profiles.** No migration, but duplication and routing noise stay, and every new technology would ask for a new agent.
2. **One agent per zone of responsibility; technologies in skills; the router assembles the team by zones (concerns).** Fewer, clearer agents; a migration for projects that name removed agents.
3. **Generate agents on the fly per task.** No fixed roster, but nothing is reviewable, evaluable or stable between sessions, and it needs a model-calling runtime that [ADR 0007](0007-runtime-layer.md) deliberately avoided.

## Decision

Option 2.

**Rules for the roster**

- An agent exists only for a distinct **zone of responsibility** with its own outputs and KPIs, or for a distinct **authority**: read-only independent review, council facilitation, incident command.
- A **technology is a skill**, not an agent (`postgresql`, `kafka`, `react`, `oauth-oidc`, …). An engineer agent loads the skills of the stack it works on.
- Technology choices of every kind go to one read-only `decision-analyst`; the decision area and its starting options are a table in that agent, the area's specifics come from skills.
- **Orchestration is not an agent.** The main session routes with the `orchestration` skill and the deterministic runtime; an "orchestrator" agent would add a model call and context without adding authority.
- **Context is a zone.** `knowledge-curator` becomes `context-engineer`: Project Brain, the project part of `AGENTS.md`, context packs and their token budgets, summaries.

**Roster: 110 → 37 agents** (core stays at 20). The full mapping is `retiredAgents` in [.agents/org.config.json](../../../.agents/org.config.json); in short:

| Successor | Absorbed |
| --- | --- |
| `product-manager` | portfolio-manager |
| `delivery-manager` | engineering-manager, program-manager, project-manager, scrum-master |
| `software-architect` | enterprise-architect, principal-engineer, solution-architect, staff-engineer, platform-architect, tech-lead, technical-debt-manager |
| `decision-analyst` (new) | the 20 `*-decision` agents |
| `software-engineer` | refactoring-engineer, modernization-engineer, migration-engineer, dependency-engineer |
| `api-engineer` | sdk-engineer |
| `database-engineer` | data-architect |
| `performance-engineer` | performance-tester |
| `ai-engineer` | rag-engineer, mcp-engineer, prompt-engineer |
| `devops-engineer` | cicd-engineer, kubernetes-engineer, platform-engineer |
| `cloud-engineer` | cloud-architect, terraform-engineer, network-engineer |
| `sre` | chaos-engineer, failure-simulator, root-cause-analyst |
| `security-engineer` | application-security-engineer, cloud-security-engineer, infrastructure-security-engineer, supply-chain-security-engineer, iam-specialist |
| `security-reviewer` | owasp-specialist, secrets-scanner, dependency-reviewer |
| `privacy-specialist` | compliance-engineer |
| `qa-engineer` | automation-engineer, regression-specialist, compatibility-tester, exploratory-tester, accessibility-tester |
| `code-reviewer` | pr-reviewer, architecture-reviewer, repository-auditor |
| `release-validator` | production-readiness-reviewer |
| `technical-writer` | api-documentation-writer, architecture-writer, tutorial-writer, documentation-curator |
| `developer-experience-engineer` | technical-coach |
| `context-engineer` | knowledge-curator (renamed) |

Kept as they are: `frontend-engineer`, `backend-engineer`, `mobile-engineer`, `game-engineer`, `ml-engineer`, `observability-engineer`, `finops-engineer`, `security-architect`, `performance-reviewer`, `release-manager`, `incident-commander`, `researcher`, `agent-engineer`, `ai-evaluator`, `council-facilitator`, `skill-engineer`. Each successor took over the roles, skills, trigger keywords, scope and KPIs of the agents it absorbed.

**Team assembly.** [policies/team-routing.json](../../../policies/team-routing.json) holds:

- a **lexicon**: word stems of other languages → English routing terms (Russian first), matched by prefix after normalization;
- **concerns**: zones of responsibility (security, privacy, data, API, frontend, mobile, performance, reliability, testing, supply chain, observability, cost, infrastructure, cloud, AI, decision, research, documentation, release), each with terms and the specialists it adds. A term matches only as a whole word or phrase of the request.

`npm run org -- route` returns the **team**: the workflow's actors in sequence order, then the specialists of the concerns the request touches, each resolved to the active profile, one entry per assignee; agents with no assignee in the profile are reported as unresolved. With no matching workflow the team comes from the concerns alone. `npm run org -- start` stores the specialists outside the plan with the run, and every dispatched card lists them: editing agents to consult, read-only agents as the reviewers to come — never as authors. Word similarity to agent descriptions remains as a hint ("related agents"), not as the team.

## Consequences

- Agent descriptions loaded into every session (characters of the `description` fields divided by 4, the same method before and after): `full` profile 42,239 → 15,995 characters, 10,560 → 3,999 tokens (−62%); `core` profile 9,000 → 8,986 characters, 2,250 → 2,247 tokens. Successor descriptions were rewritten by hand so that the default profile does not grow.
- Fewer agents to choose from, maintain and evaluate: eval coverage moves from 21/110 to 21/37, and to 24/37 with cases for the broadest successors (`security-engineer`, `ai-engineer`, `cloud-engineer`) and for zones absorbed by core agents (accessibility in `qa-engineer`, root cause analysis in `sre`, a second decision area in `decision-analyst`). Councils have fewer, non-overlapping members ([councils.json](../../../policies/councils.json)).
- Successor agents are broader: their descriptions and skill lists are longer. Each successor keeps the constraints, escalations and out-of-scope boundaries of the agents it absorbed. Read-only work absorbed by an editing agent stays read-only: root cause analysis, FMEA and pre-mortems in `sre` produce reports only and are reviewed by `code-reviewer`; the devil's advocate in councils is `researcher`, which is read-only and votes in no council. An independent reviewer that would fall back to an editing agent is covered by `code-reviewer` instead. If an absorbed zone proves to need its own agent (measured by evals or review findings, not by intuition), it comes back through an ADR with that evidence.
- Breaking change for installed projects that name removed agents (`.aios.yml agents.extra`, their own workflows or playbooks): a major version per [compatibility](../../compatibility.md). Mitigation: `retiredAgents` maps each removed id to its successor — `vectora-kit update` renames them in `agents.extra`, the runtime resolves old ids in project workflows, and `check:framework` names the successor for a removed actor.
- Accepted ADRs 0001–0008 are not rewritten; agent names in them are historical.
- Routing stays lexical and deterministic ([ADR 0007](0007-runtime-layer.md)). The lexicon covers frequent words, not the whole language; a missed request still falls back to `--workflow <id>` and to the orchestrating session's judgement. Changes to `team-routing.json` are an Engineering Council decision; the security concern also needs the Security Council.
- Measuring: context cost per profile before and after (`ai-evaluator`), and routing regressions as tests (`scripts/tests/runtime.test.mjs`: English and Russian routes, the OAuth team, and requests that must not pull a zone in).
