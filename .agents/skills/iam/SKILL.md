---
name: iam
description: IAM — least privilege for humans and workloads, roles and policies, permission boundaries, federation and SSO, OIDC for CI, just-in-time and break-glass access, access reviews, effective-permission analysis. Use to design or review IAM (IAM, least privilege, roles, policies, SSO, federation, access review).
metadata:
  category: security
---

# Identity and access management

## Purpose

Grant exactly the access needed, for as long as needed, provably.

**Use when:** any change to identities or permissions.

**Not for:** application authorization models.

## Inputs

- Identities, required actions, current policies.

## Outputs

- Policies, effective-permission analysis, review report.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "identity and access management"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Need.** List required actions and resources per identity.
   Done when needs are explicit.
2. **Policy.** Write minimal policies with conditions.
   Done when no wildcards without a recorded decision.
3. **Federate.** Replace static keys with federation.
   Done when no long-lived keys.
4. **Review.** Periodic access reviews; remove unused permissions.
   Done when review recorded.

## Best practices

- Use access analyzers to generate least-privilege policies.
- JIT for privileged access.

## Common mistakes

- `*:*` for convenience.
- Shared accounts.

## Example

CI role trusted only for `repo:org/app:ref:refs/heads/main`, allowed `s3:PutObject` on one bucket prefix.

## Reusable prompt

```text
Apply the Identity and access management skill (.agents/skills/iam/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Define least-privilege policies, federation and review procedure for the identities.
Return: Policies, effective-permission analysis, review report..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
