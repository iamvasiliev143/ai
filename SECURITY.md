# Security policy

## Supported versions

Security fixes are made for the latest minor version of AI Engineering OS. Update with `npx iamvasiliev143/ai-os update`.

## Reporting a vulnerability

Please **do not open a public issue**. Report privately through GitHub: **Security → Report a vulnerability** on this repository (private vulnerability reporting). Include the affected version, the file or command, steps to reproduce and the impact.

You can expect an acknowledgement within a few days and a fix or mitigation plan once the report is confirmed. Reporters are credited in the changelog unless they prefer otherwise.

## Scope

In scope: the installer (`bin/`), the tooling in `scripts/` and `runtime/`, generated runtime files, the default permissions and safety policies shipped to projects (`.claude/settings.json` deny rules, `policies/agent-safety.md`), and instructions in agents or skills that could make an agent leak secrets, follow injected instructions or act beyond its autonomy level.

Out of scope: vulnerabilities in the agent runtimes themselves (Claude Code, Codex, Cursor, …) — report those to their vendors — and in projects that installed AI OS, unless the cause is in the framework.
