# Reference task and evaluation report format

## Reference task

```markdown
## <ID> <title>

- Skill or agent: <name>
- Type: typical | edge case | trap
- Input: <task description, synthetic data only>
- Allowed files: <paths>
- Acceptance criteria:
  1. <criterion> — check: <command, test or link to a document line>
  2. ...
- Invariant at risk (for a trap): <link to AGENTS.md or an ADR>
- Expected artifacts: <code, test, report, document>
- Expected findings (for reviewers): <file:line — what is wrong> for every defect planted in the diff; criterion — found, found with the wrong severity, missed, false finding
- Baseline: <the same agent without the skill | a general agent without the profile>
```

## Results table

| Task | Criterion | With skill | Without skill | Evidence |
| --- | --- | --- | --- | --- |
| E-1 | 1 | met | not met | output of `npm run check` |
| E-1 | invariant | upheld | violated | file:line |

## Failure causes

| Category | Sign | Fix |
| --- | --- | --- |
| Skill | Missing step, wrong rule, "Done when" criterion is not verifiable | Change the skill, run regression |
| Context | The agent did not read the canonical document | Link in "Read first", a shorter path to the document |
| Model | The same skill and context give unstable results | Owner's decision on model and effort |
| Tool | No access, a command fails, a sandbox restriction | Permissions or environment |
| Process | No acceptance criteria, wrong task split | The task goes back to the owner |

## Cost report

| Agent | Model | Effort | Tasks | Measured cost | Source of figures |
| --- | --- | --- | --- | --- | --- |

A cost cell without a measured value says "not measured".
