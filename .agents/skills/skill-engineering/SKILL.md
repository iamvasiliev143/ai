---
name: skill-engineering
description: Project agent skills — writing a new skill for an "awaiting skills" role, SKILL.md and references structure, description as a trigger, intake of a third-party skill (quarantine, license, commit, scripts, hooks, injected instructions, skills-lock.json), adaptation, verifying the skill on reference tasks, registration (skill development, skill review, SKILL.md, skills-lock, skills:link).
---

# Project agent skills

This skill guides creating, taking in and changing skills in `.agents/skills/`. A skill is a method for an agent: what to read, which steps to take and how to verify the result. Facts and decisions live in documents and ADRs; the skill links to them. Role: Skill Engineer.

The agent for a new skill is set up per `agent-engineering`; the skill is evaluated per `agent-evaluation`.

## Read first

- [docs/agents.md](../../../docs/agents.md) — roles with the "awaiting skills" status and the "Skills needed" column; [how to add an agent](../../../docs/agents.md#adding-or-changing-an-agent).
- [AGENTS.md](../../../AGENTS.md) — the skills table and the rules a skill cannot weaken.
- [CONTRIBUTING.md](../../../CONTRIBUTING.md#documentation) — documentation rules: one fact in one place, relative links.
- Sample skills in the repository: `.agents/skills/task-execution/SKILL.md`, `.agents/skills/independent-security-review/SKILL.md`.
- [skills-lock.json](../../../skills-lock.json) — third-party skills with source, commit and folder hash ([hash algorithm](references/external-intake.md#skill-folder-hash)); [scripts/link-agent-skills.mjs](../../../scripts/link-agent-skills.mjs) — links for Claude Code.
- Intake of a third-party skill: [references/external-intake.md](references/external-intake.md).

## Steps

1. **Need.** A skill is needed when a role in the registry is "awaiting skills" or an agent has a gap in the "Skills needed" column. Several small names from the registry are merged into one deep skill per zone.
   Done when the roles and agents that will get the skill and its boundary with neighbouring skills are named.
2. **Source.** Existing skills of the repository first — extending is better than creating a new one. A third-party skill is considered only through intake per the [references](references/external-intake.md). An original method is written from the repository's documents and ADRs.
   Done when the path is chosen: extension, third-party as is, adaptation or original.
3. **Structure.** Folder `.agents/skills/<name>/` with `SKILL.md`, details in `references/`, helper scripts in `scripts/`. `SKILL.md`: frontmatter `name` and `description`; title and purpose; "Read first" with links to canonical documents and ADRs; numbered "Steps", each with "Done when …" and, where needed, a **Rule** with a link; "Checks" as a checklist; "Out of scope" with links to neighbouring skills. `SKILL.md` size — up to ~150 lines.
   Done when every step has a verifiable completion criterion.
4. **Description.** `description` is a single line, the trigger for choosing the skill: what it does and when to use it, the project's key terms and keywords in parentheses. The skill's name is short, kebab-case, by zone rather than by role or tool; it matches the folder name.
   Done when the `description` distinguishes the skill from its neighbours.
5. **Content.** Text in English, terms per the [glossary](../../../docs/glossary.md), links relative and inside the repository only. Only files that definitely exist in the repository are linked; a document that not every project has is mentioned as a path in `inline code` with the caveat "if the project has one". Numbers, statuses and rules — a link to the canonical document, not a copy. A decision that is not in the documents is not invented by the skill — it says "question for the owner". No "compliant" or "certified". An adapted skill does not mention its source or author.
   Done when `grep` over the skill finds no copies of numbers from documents and no mentions of external authors.
6. **Verification.** Reference tasks are run with and without the skill per `agent-evaluation`; the skill is checked by an independent reviewer, for security — `independent-security-review`; the owner approves.
   Done when the evaluation report shows a gain on the reference tasks and the review findings are closed.
7. **Registration.** `npm run agents:check` ([script](../../../scripts/sync-agents.mjs)) checks the canonical agents and skills: single-line agent `name` and `description` (no `>` or `|`), `name` in kebab-case and matching the file name, the agent's skills exist and are named in kebab-case, the agent's name in backticks is present in `docs/agents.md`, the body has no `'''`; every skill in `.agents/skills/` has `name` matching the folder, a non-empty `description`, and relative links in `SKILL.md` and `references/` that exist; a skill used by no agent is an error. `npm run check:docs` additionally checks links and anchors in all Markdown files, including `.agents/`. Order: `npm run skills:link`; the skill in the `AGENTS.md` skills table; the agent — per `agent-engineering`; role rows in `docs/agents.md`; `npm run check:docs`.
   Done when `npm run check:docs` and `npm run agents:check` pass and the role is no longer "awaiting skills".

## Checks

- [ ] The frontmatter contains `name` matching the folder name and a single-line `description`.
- [ ] All links are relative and point to existing repository files.
- [ ] No copies of numbers, tables or rules from canonical documents.
- [ ] A third-party skill is recorded in `skills-lock.json` with source, path, commit and hash; its scripts and hooks were reviewed, nothing was run during intake. A skill in `.agents/skills/` that is neither in `skills-lock.json` nor written in the repository is a question for the owner.
- [ ] A third-party skill under MIT, Apache-2.0 and similar licenses is copied as is together with the license or notice file, if the source has one.
- [ ] An adapted skill is rewritten in our own words, without the source or author.
- [ ] The skill is assigned to at least one agent; there are no unused skills.
- [ ] Changes to skills for authorization, personal data handling and security went through independent review.

## Out of scope

- Agent profiles and orchestration — `agent-engineering`.
- Reference tasks, metrics and cost — `agent-evaluation`.
- Documentation rules — `documentation`.
