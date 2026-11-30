# Documentation

<!-- Table of contents. Every new document in docs/ is added here or to its parent document — otherwise npm run check:docs reports "no incoming links". The aios block is managed by AI Engineering OS; add project documents outside it. -->

Status: framework source — the AI organization, its methods, runtime and installer are in place; there is no product.

## Product

<!-- Brief, requirements, product boundaries. Business context lives in project-brain/context/business-context.md. -->

## Architecture

- [Architecture decisions (ADR)](adr/README.md) — rules and this project's index.
- [RFCs](rfc/README.md) — open questions before decisions.
- [Glossary](glossary.md) — project terms.

<!-- aios:start — managed by AI Engineering OS; edit outside this block -->
## AI Engineering OS

- [Installation, configuration and commands](installation.md) — `ai-os init`, `.aios.yml`, profiles, runtimes, updates.
- [Getting started](getting-started.md) — first task in fifteen minutes.
- [Concepts](concepts.md) — agents, skills, profiles, workflows, councils, Project Brain, runtime, gates in one page.
- [Framework architecture](architecture.md) — layers, data flow, repository layout, extension points.
- [Compatibility and versioning](compatibility.md) — supported agent runtimes and framework versions.
- [Organization structure](organization/structure.md) — departments, routing, activation profiles, escalation.
- [Agent catalog](catalog/agents.md) and [skill catalog](catalog/skills.md) — generated rosters.
- [Agents and workflow](agents.md) — how a task moves, states, authority, changing agents and skills.
- [Councils](organization/councils.md) and [debate and consensus](organization/debate-and-consensus.md) — collective decisions.
- [Metrics dictionary](organization/metrics.md) — KPI definitions for every agent.
- [Framework decisions](framework/adr/README.md) — ADRs of AI Engineering OS itself.
- [Roadmap and future vision](roadmap.md) — where the framework goes next.
<!-- aios:end -->
