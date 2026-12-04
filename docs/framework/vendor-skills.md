# Official framework skills — intake report

Intake of vendor skills shipped with Vectora Kit ([ADR 0014](adr/0014-vendor-skills-and-stack-mcp-servers.md)), done by the procedure in [external intake](../../.agents/skills/skill-engineering/references/external-intake.md). Pins (commit, folder hash, license file) are in [.agents/vendor-skills.lock.json](../../.agents/vendor-skills.lock.json); license notices in `.agents/vendor-licenses/`. The skills are listed in the [skill catalog](../catalog/skills.md#official-framework-skills).

Date: 2026-12-04. Scope: JavaScript and TypeScript frameworks; mobile development is out of scope for now. Only the vendors' own repositories; community collections were not considered. Approved by: the repository owner (pending, with ADR 0014).

## Sources

| Source | Commit | License | Stack | Taken | Rejected |
| --- | --- | --- | --- | ---: | ---: |
| `angular/skills` | `a82dec7` | MIT (notice from `angular/angular`, which builds the repository) | `angular` | 1 | 1 |
| `nestjs/agent-skills` | `530e2fc` | MIT | `nestjs` | 3 | 3 |
| `vercel/next.js` (`skills/`) | `0b5feee` | MIT | `nextjs` | 4 | 3 |
| `sveltejs/ai-tools` | `5c3ad9b` | MIT | `svelte` | 1 | 2 |

No skill that was taken in has hooks or scripts. React (the React team publishes no skills) and Vue have no official sources.

## Rejected

| Skill | Source | Reason |
| --- | --- | --- |
| `angular-new-app` | `angular/skills` | Scaffolds a new application and installs the CLI globally |
| `nestjs-auth`, `nestjs-data`, `nestjs-production` | `nestjs/agent-skills` | Prescribe packages (`@nestjs/authentication`, `@nestjs/drizzle` with `drizzle-orm@rc`, `@nestjs/observe`): a dependency choice that needs a project ADR |
| `next-dev-loop` | `vercel/next.js` | Requires `npm i -g agent-browser@latest` |
| `next-cache-components-adoption` | `vercel/next.js` | Tells the agent it needs no permission to install `next-dev-loop` |
| `next-partial-prefetching-adoption` | `vercel/next.js` | Built on `next-dev-loop` |
| `svelte-code-writer` | `sveltejs/ai-tools` | Runs the unpinned `npx @sveltejs/mcp` CLI; the same tools come through the Svelte MCP server |
| `svelte-mcp-feedback` | `sveltejs/ai-tools` | Drafts issues for the vendor's autofixer: outside the project |

## Updating

Re-run the intake at a newer commit: quarantine, review the diff of each skill against the table above, replace the folders, recompute the hashes, update this report.
