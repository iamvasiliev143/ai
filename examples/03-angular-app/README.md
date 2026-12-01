# Example: Angular application

An Angular storefront talking to a GraphQL backend. This page is generated from a real `vectora-kit init` into a synthetic project of that shape (framework 1.0.0).

## Before

```text
package.json
```

## Install

```bash
npx vectora-os/kit init --runtimes claude,cursor
```

Installer notes:

- detected: type frontend-app, profile web-product, stack {"frontend":["angular"],"api":["graphql"]}

## After

Top-level entries added or changed: `.agents`, `.aios`, `.aios.yml`, `.claude`, `.codex`, `.env.example`, `.github`, `.gitignore`, `.mcp.json`, `AGENTS.md`, `CLAUDE.md`, `checklists`, `docs`, `evals`, `integrations`, `package.json`, `playbooks`, `policies`, `project-brain`, `prompts`, `runtime`, `scripts`, `skills-lock.json`, `standards`, `templates`, `workflows`.

Generated [`.aios.yml`](aios.yml) (stored here as `aios.yml`):

```yaml
# Vectora Kit — project configuration (docs/installation.md).
# Detected by vectora-kit init; edit freely — this file belongs to the project.
version: 1
project:
  name: storefront
  type: frontend-app
stack:
  frontend:
    - angular
  api:
    - graphql
agents:
  profile: web-product
  auto_stack: true
  extra: []
memory:
  enabled: true
quality:
  strict: false
runtimes:
  - claude
  - cursor
```

npm scripts after install: `start`, `build`, `setup:ai`, `check`, `check:docs`, `check:links`, `check:framework`, `gates`, `skills:link`, `agents:sync`, `agents:check`, `catalog`, `catalog:check`, `brain`, `council`, `evals`, `org`, `new`.

Active agents (26) — profile plus agents added for the detected stack:

`accessibility-tester`, `agent-engineer`, `ai-evaluator`, `api-engineer`, `automation-engineer`, `backend-engineer`, `code-reviewer`, `council-facilitator`, `database-engineer`, `delivery-manager`, `devops-engineer`, `frontend-engineer`, `incident-commander`, `knowledge-curator`, `performance-engineer`, `privacy-specialist`, `product-manager`, `qa-engineer`, `researcher`, `security-architect`, `security-reviewer`, `skill-engineer`, `software-architect`, `software-engineer`, `sre`, `technical-writer`

## First tasks

```text
$ npm run org -- route "build an accessible checkout dialog"
Workflow: mcp-integration  (candidates: mcp-integration 1.97, new-feature 1.9)
Lead: software-engineer (for mcp-engineer)

$ npm run org -- route "upgrade angular to the next major version"
Workflow: dependency-upgrade  (candidates: dependency-upgrade 5.05, emergency-response 2.43, migration 2.11)
Lead: software-engineer (for dependency-engineer)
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
