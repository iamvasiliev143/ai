# Example: NestJS microservice

An existing NestJS billing service with PostgreSQL, Kafka and Docker, owned by a team that already has its own scripts and AGENTS.md. This page is generated from a real `vectora-kit init` into a synthetic project of that shape (framework 1.0.0).

## Before

```text
package.json
AGENTS.md
Dockerfile
```

## Install

```bash
npx vectora-os/kit init 
```

Installer notes:

- detected: type service, profile core, stack {"backend":["nestjs"],"database":["postgres"],"messaging":["kafka"],"infrastructure":["docker"]}
- package.json: "check" already exists — Vectora Kit script added as "vectora:check"

## After

Top-level entries added or changed: `.agents`, `.claude`, `.codex`, `.env.example`, `.github`, `.gitignore`, `.mcp.json`, `AGENTS.md`, `CLAUDE.md`, `checklists`, `docs`, `evals`, `integrations`, `package.json`, `playbooks`, `policies`, `project-brain`, `prompts`, `runtime`, `scripts`, `skills-lock.json`, `standards`, `templates`, `vectora-kit`, `vectora-kit.yml`, `workflows`.

Generated [`vectora-kit.yml`](vectora-kit.yml):

```yaml
# Vectora Kit — project configuration (docs/installation.md).
# Detected by vectora-kit init; edit freely — this file belongs to the project.
version: 1
project:
  name: billing-service
  type: service
stack:
  backend:
    - nestjs
  database:
    - postgres
  messaging:
    - kafka
  infrastructure:
    - docker
agents:
  profile: core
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

npm scripts after install: `build`, `check`, `test`, `setup:ai`, `vectora:check`, `check:docs`, `check:links`, `check:framework`, `gates`, `skills:link`, `agents:sync`, `agents:check`, `catalog`, `catalog:check`, `brain`, `council`, `evals`, `org`, `new`.

Active agents (23) — profile plus agents added for the detected stack:

`agent-engineer`, `ai-evaluator`, `api-engineer`, `backend-engineer`, `code-reviewer`, `council-facilitator`, `database-engineer`, `delivery-manager`, `devops-engineer`, `incident-commander`, `context-engineer`, `performance-engineer`, `privacy-specialist`, `product-manager`, `qa-engineer`, `researcher`, `security-architect`, `security-reviewer`, `skill-engineer`, `software-architect`, `software-engineer`, `sre`, `technical-writer`

## First tasks

```text
$ npm run org -- route "send a webhook when an invoice is paid"
Workflow: none matched  (candidates: )
Lead: —

$ npm run org -- route "should we use Kafka or RabbitMQ for invoice events"
Workflow: architecture-change  (candidates: architecture-change 4.32)
Lead: software-architect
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
