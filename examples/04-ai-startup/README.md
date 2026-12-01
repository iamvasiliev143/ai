# Example: AI startup

A startup building a support assistant: Next.js frontend, NestJS backend, Anthropic API, pgvector retrieval. This page is generated from a real `ai-os init` into a synthetic project of that shape (framework 1.0.0).

## Before

```text
package.json
```

## Install

```bash
npx iamvasiliev143/ai-os init --profile ai-company --runtimes claude,codex,opencode
```

Installer notes:

- detected: type ai-product, profile ai-company, stack {"frontend":["nextjs"],"backend":["nestjs"],"ai":["anthropic","pgvector"],"database":["postgres"]}

## After

Top-level entries added or changed: `.agents`, `.aios`, `.aios.yml`, `.claude`, `.codex`, `.env.example`, `.github`, `.gitignore`, `.mcp.json`, `AGENTS.md`, `CLAUDE.md`, `checklists`, `docs`, `evals`, `integrations`, `package.json`, `playbooks`, `policies`, `project-brain`, `prompts`, `runtime`, `scripts`, `skills-lock.json`, `standards`, `templates`, `workflows`.

Generated [`.aios.yml`](aios.yml) (stored here as `aios.yml`):

```yaml
# AI Engineering OS — project configuration (docs/installation.md).
# Detected by ai-os init; edit freely — this file belongs to the project.
version: 1
project:
  name: helpdesk-ai
  type: ai-product
stack:
  frontend:
    - nextjs
  backend:
    - nestjs
  ai:
    - anthropic
    - pgvector
  database:
    - postgres
agents:
  profile: ai-company
  auto_stack: true
  extra: []
memory:
  enabled: true
quality:
  strict: false
runtimes:
  - claude
  - codex
  - opencode
```

npm scripts after install: `dev`, `setup:ai`, `check`, `check:docs`, `check:links`, `check:framework`, `gates`, `skills:link`, `agents:sync`, `agents:check`, `catalog`, `catalog:check`, `brain`, `council`, `evals`, `org`, `new`.

Active agents (32) — profile plus agents added for the detected stack:

`agent-engineer`, `ai-engineer`, `ai-evaluator`, `ai-model-decision`, `api-engineer`, `backend-engineer`, `code-reviewer`, `council-facilitator`, `database-engineer`, `delivery-manager`, `devops-engineer`, `frontend-engineer`, `incident-commander`, `knowledge-curator`, `mcp-engineer`, `ml-engineer`, `performance-engineer`, `privacy-specialist`, `product-manager`, `prompt-engineer`, `qa-engineer`, `rag-engineer`, `researcher`, `search-engine-decision`, `security-architect`, `security-reviewer`, `skill-engineer`, `software-architect`, `software-engineer`, `sre`, `tech-lead`, `technical-writer`

## First tasks

```text
$ npm run org -- route "build a chatbot that answers questions over our help center"
Workflow: rag-feature  (candidates: rag-feature 3.97, ai-feature 2.55, mcp-integration 1.97)
Lead: product-manager

$ npm run org -- route "we leaked an API key in a commit"
Workflow: security-incident  (candidates: security-incident 3.42)
Lead: incident-commander
```

## Gates right after install

Framework gates pass; project gates wait for configuration in `policies/quality-gates.json`:

```text
  PASS            docs-links
  PASS            agents-schema
  PASS            catalog
  PASS            framework
  PASS            brain
  PASS            evals
  NOT CONFIGURED  lint — configure in policies/quality-gates.json
  NOT CONFIGURED  format — configure in policies/quality-gates.json
  NOT CONFIGURED  types — configure in policies/quality-gates.json
  NOT CONFIGURED  project-tests — configure in policies/quality-gates.json
  NOT CONFIGURED  architecture-rules (optional) — configure in policies/quality-gates.json
  NOT CONFIGURED  secret-scan — configure in policies/quality-gates.json
  NOT CONFIGURED  dependency-audit (optional) — configure in policies/quality-gates.json
  MANUAL          security-review — evidence: security-reviewer PASS when access, secrets, trust boundaries or invariants change (templates/security-report.md)
gates: no blocking failures (manual gates need evidence in the handoff or release record)
```
