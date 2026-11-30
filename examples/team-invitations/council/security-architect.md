---
council: architecture
member: security-architect
round: 3
option: B
vote: conditional
confidence: 0.85
---

Rationale: Opaque tokens leak nothing and can be revoked; hashing protects against database leaks.
Conditions: Hash with SHA-256 and compare in constant time; unique index on the hash; single use enforced in the same transaction as membership creation.
Risks: Token in email may be forwarded — mitigated by expiry and single use.
