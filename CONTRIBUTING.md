# Contributing

## Code

Commands for running, building and checking are in the [README](README.md). Before handing off a change, run `npm run check` from the repository root. Code and tests go in the same change. Writing directly to `main` is forbidden: work happens in a branch and through a pull request.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.

## Documentation

- Product documentation lives in `docs/`, table of contents — [docs/README.md](docs/README.md). Add every new document to the table of contents.
- Write briefly, without repetition. Every fact and number lives in one document; the others link to it.
- Use terms as defined in the [glossary](docs/glossary.md). A new term goes into the glossary first.
- Architecture decisions are recorded as ADRs in `docs/adr/` per the [rules](docs/adr/README.md). An accepted ADR is never rewritten, only superseded by a new one.
- One process — one file. Do not multiply plans, trackers and drafts: update the existing one.
- State a document's status neutrally, e.g. "Status: draft specification, implementation not started". Actual results are recorded only with evidence.
- Links are relative and stay inside the repository; external resources use full URLs. Check with `npm run check:docs`.

## Working with AI agents

Agent roles, their skills, zones of responsibility and the workflow are in [docs/agents.md](docs/agents.md). Use agents for architecture options, checks, contracts, tests and independent review.

- Every task gets an owner, allowed files, an input contract and acceptance criteria.
- The author does not approve their own result: review is done by another agent in a separate session with a fresh context.
- Changes to authorization, secrets, trust boundaries and the invariants in [AGENTS.md](AGENTS.md#invariants) require independent review and approval by the responsible human.
- Agents get synthetic data and a test environment. Keys, personal data, production access, merging and releases stay under human control.
- The canonical agents and skills live in `.agents/`; files in `.claude/agents/`, `.claude/skills/` and `.codex/agents/` are generated and never edited by hand.
