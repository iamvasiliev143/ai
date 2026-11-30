# Brief: invitation token design

Council: architecture · Facilitator: council-facilitator

Question: how should workspace invitation tokens be issued and verified?

Options:
- A — signed stateless tokens (JWT, 7-day expiry).
- B — opaque random tokens (≥128 bits), stored hashed, single use, 7-day expiry.
- C — change nothing: identity provider magic links.

Criteria (weights): revocability (0.3), security of leakage (0.25), operational simplicity (0.2), cost (0.1), reversibility (0.15).
Constraints: invitations must be revocable by admins; tokens must not reveal personal data; no new infrastructure.
