# Example: team invitations

A synthetic walkthrough of the [new-feature workflow](../../workflows/new-feature.md) in the `core` profile. Every artifact name links to its template; the council session in [council/](council/README.md) is real input for `npm run council`.

## 1. Request → PRD

Human product owner: "Workspace admins need to invite teammates by email."

`product-manager` writes a PRD ([template](../../templates/prd.md)) with criteria such as:

- Done when an admin invites `a@example.test` and the invitee, after accepting, is a member of exactly that workspace — integration test.
- Done when accepting an expired invitation returns 410 and creates no membership — integration test.
- Done when an invitation link from workspace A cannot be used to join workspace B — two-tenant test.

The owner approves the PRD. `privacy-specialist` notes that invitee emails are personal data (retention: delete unaccepted invitations after 30 days — a question for the owner, answered "yes").

## 2. Design and the decision

`software-architect` needs to choose how invitation tokens work. In the `core` profile `authentication-decision` is inactive, so its fallback `software-architect` produces the [decision record](../../templates/decision-record.md) with options:

- **A** — signed stateless tokens (JWT with expiry).
- **B** — opaque random tokens, stored hashed with expiry and single use.
- **C** — change nothing: reuse the identity provider's magic links.

Token handling is security-relevant and hard to change after links are sent, so the [approval matrix](../../policies/approval-matrix.md) classifies it as major → Architecture Council.

## 3. Architecture Council

`council-facilitator` sends the identical [brief](council/brief.md); five members write blind positions, critique, and give final votes (the files in [council/](council/README.md)). The tally:

```bash
npm run council -- tally examples/team-invitations/council --council architecture
```

produces [record.md](council/record.md): **CONSENSUS** on option B with conditions, `staff-engineer`'s dissent for option A recorded. The human architecture owner approves; `software-architect` writes the ADR ([template](../../templates/adr.md)) as `proposed`, the owner sets `accepted`.

## 4. Plan and parallel work

`tech-lead` (fallback: `software-architect`) commits the API contract first. `delivery-manager` creates cards ([template](../../templates/task-card.md)):

| Card | Owner | Allowed files | Parallel group |
| --- | --- | --- | --- |
| INV-1 Contract | `software-architect` | `api/invitations.yaml` | — |
| INV-2 Token store and accept endpoint | `software-engineer` | `src/invitations/**` | B |
| INV-3 Invite dialog | `software-engineer` | `web/src/invitations/**` | B |
| INV-4 Test plan and tests | `qa-engineer` | `tests/invitations/**` | B |

## 5. Review, acceptance, release

- `code-reviewer` (fresh session) finds a Blocker: tokens compared with `==` — fixed with constant-time comparison and a test.
- `security-reviewer`: PASS after the fix ([security report template](../../templates/security-report.md)).
- `product-manager` accepts with evidence per criterion; a human merges.
- `release-manager` assembles the release; the Release Council recommends go; a human deploys.
- `knowledge-curator` adds a lesson: "single-use tokens need a unique index on the hash, not only an application check".

## What this demonstrates

- Fallback agents keep the `core` profile complete without loading every specialist.
- A major decision is made by a council with recorded dissent, then by a human.
- Contracts precede parallel work; reviews are independent; nothing merges or ships without a human.
