# Examples

What installing Vectora Kit into a real project looks like. The integration examples are generated from actual `vectora-kit init` runs into synthetic projects of each shape; nothing in them is written by hand.

## Integration examples

| Example | Project | Install flags | Active agents |
| --- | --- | --- | --- |
| [01-node-api](01-node-api/README.md) | Express + PostgreSQL API, solo developer | `--profile solo-dev` | 15 |
| [02-nest-microservice](02-nest-microservice/README.md) | Existing NestJS service with its own scripts and AGENTS.md | auto-detected | 23 |
| [03-angular-app](03-angular-app/README.md) | Angular storefront with GraphQL, Claude Code and Cursor | `--runtimes claude,cursor` | 26 |
| [04-ai-startup](04-ai-startup/README.md) | Next.js + NestJS + Anthropic API + pgvector | `--profile ai-company --runtimes claude,codex,opencode` | 32 |

## Walkthrough

| Example | Shows |
| --- | --- |
| [Team invitations](team-invitations/README.md) | New-feature workflow end to end: PRD → decision → Architecture Council with a real tally → task cards → reviews → release |
