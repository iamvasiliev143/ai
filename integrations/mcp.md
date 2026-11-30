# MCP

No MCP servers are connected by default ([ADR 0006](../docs/framework/adr/0006-no-default-mcp-servers.md)): the framework's tooling is local scripts, and GitHub is reached through the `gh` CLI. [.mcp.json](../.mcp.json) (Claude Code) and [.codex/config.toml](../.codex/config.toml) (Codex) are empty and stay in sync.

## Connecting a server

1. Run the [MCP integration workflow](../workflows/mcp-integration.md).
2. Assess provenance, permissions, behaviour and context cost with [`mcp-security`](../.agents/skills/mcp-security/SKILL.md) and the [MCP review checklist](../checklists/mcp-review.md). Every server adds its tool descriptions to each session.
3. Security Council recommendation, ADR accepted by a human.
4. Add the server to both config files; list it in `enabledMcpjsonServers` in [.claude/settings.json](../.claude/settings.json); document any environment variable in [.env.example](../.env.example) (name only, never a value).
5. Grant it to agents explicitly (`agent-engineer`); read-only by default.

## Opt-in servers

Ready-made snippets for servers a project may choose to add. Use them only after step 3.

GitHub (when `gh` is not enough, e.g. agents must move cards in GitHub Projects):

```json
{ "mcpServers": { "github": { "type": "http", "url": "https://api.githubcopilot.com/mcp/", "headers": { "Authorization": "Bearer ${GITHUB_PAT}" } } } }
```

```toml
[mcp_servers.github]
url = "https://api.githubcopilot.com/mcp/"
bearer_token_env_var = "GITHUB_PAT"
```

`GITHUB_PAT` — a fine-grained token with minimal permissions on the required repositories, set in the environment.

Notion (when the team plans in Notion — see [Notion](notion.md)):

```json
{ "mcpServers": { "notion": { "type": "http", "url": "https://mcp.notion.com/mcp" } } }
```

```toml
[mcp_servers.notion]
url = "https://mcp.notion.com/mcp"
```

OAuth happens on the first request; the human chooses the workspace scope.

## Building a server

Use [`mcp-server-development`](../.agents/skills/mcp-server-development/SKILL.md) (`mcp-engineer`). A natural candidate is an MCP server over Project Brain (`npm run brain -- query --json`) — see the [roadmap](../docs/roadmap.md).

## Register

| Server | Purpose | Permissions | ADR |
| --- | --- | --- | --- |
| — | none connected | — | [0006](../docs/framework/adr/0006-no-default-mcp-servers.md) |
