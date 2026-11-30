# Workflow: Security incident

## Purpose

Contain, eradicate and recover from a security event while preserving evidence.

## Trigger

Suspected breach, leaked secret, exploited vulnerability, malicious dependency, or agent safety event.

Keywords: breach, leak, leaked, compromised, vulnerability exploited, security incident, attack, credentials exposed.

## Actors

- `incident-commander` — coordination
- `security-architect` — security lead
- `secrets-scanner` — scope of secret exposure
- `cloud-security-engineer` — cloud forensics support
- `privacy-specialist` — personal data impact
- `compliance-engineer` — notification obligations input
- `root-cause-analyst` — post-incident analysis
- Human owners — containment actions, disclosure, legal

## Inputs

- Alert or report; affected systems; time of detection.

## Sequence

```mermaid
flowchart LR
  S1["1. Declare and assign roles"]
  S2["2. Containment plan"]
  subgraph P3[parallel]
    S3["3. Exposure scope"]
    S4["4. Personal data impact"]
    S5["5. Evidence and logs review"]
  end
  S6["6. Eradication and recovery plan"]
  S7["7. Notification obligations input"]
  S8["8. RCA and postmortem"]
  S1 --> S2
  S2 --> S3
  S2 --> S4
  S2 --> S5
  S3 --> S6
  S4 --> S6
  S5 --> S6
  S6 --> S7
  S7 --> S8
```

| # | Actor | Action | Output | Gate |
| --- | --- | --- | --- | --- |
| 1 | `incident-commander` | Declare and assign roles | incident record | Human security owner informed |
| 2 | `security-architect` | Containment plan | actions for humans | On-call human executes |
| 3 (A) | `secrets-scanner` | Exposure scope | redacted findings | — |
| 4 (A) | `privacy-specialist` | Personal data impact | impact assessment | — |
| 5 (A) | `cloud-security-engineer` | Evidence and logs review | evidence list | — |
| 6 | `security-architect` | Eradication and recovery plan | plan | Security Council (lightweight) + human |
| 7 | `compliance-engineer` | Notification obligations input | notes for counsel | — |
| 8 | `root-cause-analyst` | RCA and postmortem | `templates/postmortem.md` | — |

Steps with the same letter in parentheses run in parallel, in separate sessions and worktrees with disjoint allowed files.

## Parallel execution

Exposure scoping, privacy impact and evidence review run in parallel (group A).

## Checkpoints

- Evidence preserved before changes.
- Secrets rotated by humans before closure.
- Disclosure decided by humans with counsel.

## Quality gates

- Playbooks: `playbooks/security-breach.md`, `playbooks/leaked-secrets.md`.

## Escalation

- Personal data affected → privacy owner and counsel immediately.
- Ongoing attacker activity → human security owner escalates externally as needed.

## Outputs and artifacts

- Incident record, containment log, impact assessment, postmortem, Project Brain incident entry, follow-up tasks.
