# Example: Node.js API

A small Express + PostgreSQL REST API maintained by one developer. This page is generated from a real `ai-os init` into a synthetic project of that shape (framework 1.0.0).

## Before

```text
package.json
src/index.js
```

## Install

```bash
npx iamvasiliev143/ai-os init --profile solo-dev
```

Installer notes:

- detected: type service, profile solo-dev, stack {"backend":["express"],"database":["postgres"]}

## After

Top-level entries added or changed: `.agents`, `.aios`, `.aios.yml`, `.claude`, `.codex`, `.env.example`, `.github`, `.gitignore`, `.mcp.json`, `AGENTS.md`, `CLAUDE.md`, `checklists`, `docs`, `evals`, `integrations`, `package.json`, `playbooks`, `policies`, `project-brain`, `prompts`, `runtime`, `scripts`, `skills-lock.json`, `standards`, `templates`, `workflows`.

Generated [`.aios.yml`](aios.yml) (stored here as `aios.yml`):

```yaml
# AI Engineering OS — project configuration (docs/installation.md).
# Detected by ai-os init; edit freely — this file belongs to the project.
version: 1
project:
  name: orders-api
  type: service
stack:
  backend:
    - express
  database:
    - postgres
agents:
  profile: solo-dev
  auto_stack: true
  extra: []
memory:
  enabled: true
quality:
  strict: false
runtimes:
  - claude
  - codex
```

npm scripts after install: `start`, `test`, `setup:ai`, `check`, `check:docs`, `check:links`, `check:framework`, `gates`, `skills:link`, `agents:sync`, `agents:check`, `catalog`, `catalog:check`, `brain`, `council`, `evals`, `org`, `new`.

Active agents (15) — profile plus agents added for the detected stack:

`api-engineer`, `backend-engineer`, `code-reviewer`, `database-engineer`, `devops-engineer`, `incident-commander`, `knowledge-curator`, `product-manager`, `qa-engineer`, `researcher`, `security-reviewer`, `software-architect`, `software-engineer`, `sre`, `technical-writer`

## First tasks

```text
$ npm run org -- route "add pagination to GET /orders"
Workflow: new-feature  (candidates: new-feature 2.38)
Lead: product-manager

$ npm run org -- route "orders endpoint is slow, p95 doubled"
Workflow: performance-optimization  (candidates: performance-optimization 5.1, new-feature 2.38)
Lead: null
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
