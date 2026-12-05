# Contributing to Vectora Kit

Thank you for improving the framework. This file is about contributing to **this repository** (the framework source). How a project that installed Vectora Kit works with its agents is described in the installed docs: [docs/agents.md](docs/agents.md) and [docs/installation.md](docs/installation.md).

## Setup

Requires Node.js 22 or newer; there are no dependencies to install. Agents reach GitHub through the GitHub MCP server declared in `.mcp.json` ([ADR 0011](docs/framework/adr/0011-github-mcp-for-the-framework-repository.md)): set `GITHUB_PAT` in your environment to a fine-grained token for this repository (contents, pull requests, checks, issues). Never put it in a file.

```bash
git clone https://github.com/vectora-os/kit.git && cd kit
npm run setup:ai     # generate agents and link skills (profile from vectora-kit.yml)
npm test             # framework tests: installer, runtime, council, brain, gates, schemas
npm run check        # all pre-merge gates, the same as CI
```

## License of contributions and sign-off

Vectora Kit is licensed under the [MIT License](LICENSE), and contributions are accepted under the same license: by opening a pull request you license your contribution under MIT. There is no Contributor License Agreement ([ADR 0013](docs/framework/adr/0013-contributions-under-mit-with-dco.md)).

Every commit carries a sign-off of the [Developer Certificate of Origin 1.1](https://developercertificate.org/): a `Signed-off-by` line with the name and email of the commit's author. With it you certify that you wrote the change or otherwise have the right to submit it under the project's license, and that the contribution and the sign-off are kept as a public record. Git adds the line for you:

```bash
git commit -s -m "feat(skills): add a skill"
# Signed-off-by: Your Name <you@example.com>   ← must match the commit author
```

The required `dco` check fails on a pull request with a commit that is not signed off. Fix it and force-push:

```bash
git rebase --signoff origin/main && git push --force-with-lease
```

Merge commits and bots (Renovate) are exempt. An AI agent commits under the identity of the person it works for and signs off with `-s`; that person certifies the commit by opening or approving the pull request.

## Making a change

1. Open an issue first for anything larger than a fix: a new agent, skill, workflow, runtime adapter or a change to an installed contract (schemas, `vectora-kit.yml` keys, manifest classes, npm script names, file locations). Contract changes need a framework ADR in [docs/framework/adr/](docs/framework/adr/README.md).
2. Work in a branch named `<type>/<short-topic>` ([naming standard](standards/naming.md)) and open a pull request: `main` accepts changes only through a PR with green CI, and changes to agents, policies, the installer or CI need the code owner's review ([rulesets](.github/rulesets/main-pr-and-checks.json), [CODEOWNERS](.github/CODEOWNERS), [ADR 0010](docs/framework/adr/0010-repository-governance.md)). Dependencies are updated by Renovate ([renovate.json](renovate.json)). Commits follow the [commit standard](standards/commits.md) (Conventional Commits); PRs follow the [pull request standard](standards/pull-requests.md), with the handoff report from the [PR template](.github/pull_request_template.md).
3. Code and tests go in the same change. `npm run check` must pass on your machine; CI runs it on Node 22, 24 and 26, Linux and Windows.
4. Update the [changelog](CHANGELOG.md) under an "Unreleased" heading.

## What to know about the codebase

- **Canonical sources:** agents in `.agents/agents/` ([agent standard](templates/agent.md)), skills in `.agents/skills/` ([skill standard](templates/skill.md)), profiles in `.agents/profiles/`. Generated files (`.claude/agents/`, `.codex/agents/`, `.claude/skills/`, …) are never edited or committed. After changing agents or skills run `npm run catalog`, because the catalog is committed.
- **Installation manifest:** [vectora-kit/manifest.json](vectora-kit/manifest.json) decides what gets installed into projects (managed, seed, blocks). Framework files may link only to files that are installed with them; `npm run check:framework` enforces it.
- **Two layouts:** here the framework folders live at the root; in a project the installer puts the folders Vectora Kit owns under `vectora-kit/` and rewrites links and root-relative paths in the files it copies ([ADR 0016](docs/framework/adr/0016-framework-folders-in-vectora-kit.md), [scripts/lib/layout.mjs](scripts/lib/layout.mjs)). Write links and paths for this repository; scripts find framework files in either layout with `kitPath`. A bare folder name such as `scripts/` in text is read as a path to the framework folder, so name a skill's own folders without the slash.
- **Single source of truth:** every fact, rule and template lives in one place; everything else links to it ([documentation standard](standards/documentation.md)). Terms go into the [glossary](docs/glossary.md) first.
- **No dependencies:** tooling is plain Node.js. A new dependency needs a framework ADR.
- **Evidence:** claims about agent quality come with eval results ([evals](evals/README.md)); performance claims come with before/after measurements.

## Releasing

1. A release pull request updates `CHANGELOG.md` and the version in `package.json` and `README.md`; the owner merges it.
2. The GitHub Release `v<version>` is published on the merge commit, by the owner or by an agent on the owner's instruction.
3. The `publish` workflow stages `@vectora-os/kit` on npm with provenance; the owner approves it with two-factor authentication (`npm stage list @vectora-os/kit`, then `npm stage approve <stage-id>`), and the version becomes public ([ADR 0018](docs/framework/adr/0018-npm-trusted-publishing.md)). A published version is final: a fix is a new version.

## Working with AI agents on this repository

This repository runs on itself: the same rules apply to agents contributing here. Agents do not merge or publish, and release only on the owner's explicit instruction ([release on instruction](policies/autonomy-levels.md#release-on-instruction)); reviews run in a separate session; changes to permissions, secrets or invariants need an independent security review ([autonomy levels](policies/autonomy-levels.md), [approval matrix](policies/approval-matrix.md)).

## Reporting security issues

Do not open public issues for vulnerabilities. See [SECURITY.md](SECURITY.md).
