# Checklists

Verifiable checklists used as evidence gates ([quality gates](../policies/quality-gates.md)). Each item is checked with evidence (command output, link, file:line), not with a tick alone. Format — [checklist template](../templates/checklist.md).

| Checklist | Owner | Gate / workflow |
| --- | --- | --- |
| [Production readiness](production-readiness.md) | `production-readiness-reviewer` | pre-release, new services |
| [Architecture review](architecture-review.md) | `architecture-reviewer` | architecture-change workflow |
| [Security review](security-review.md) | `security-reviewer` | pre-merge security gate |
| [Performance review](performance-review.md) | `performance-reviewer` | hot-path changes |
| [Documentation review](documentation-review.md) | `documentation-curator` | docs changes |
| [Release review](release-review.md) | `release-validator` | pre-release gate |
| [Incident review](incident-review.md) | `root-cause-analyst` | postmortems |
| [Migration review](migration-review.md) | `database-engineer`, `migration-engineer` | migration workflows |
| [AI feature review](ai-feature-review.md) | `ai-evaluator` | ai-feature workflow |
| [Prompt review](prompt-review.md) | `prompt-engineer` | prompt changes |
| [RAG review](rag-review.md) | `rag-engineer` | rag-feature workflow |
| [MCP review](mcp-review.md) | `security-reviewer` | mcp-integration workflow |
| [Repository audit](repository-audit.md) | `repository-auditor` | periodic audit |
