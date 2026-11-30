# Scenario catalog and test report

The catalog holds general scenarios. The project adds its own (for example, scenarios for its invariants) with its own ID prefixes; numbers are never reused.

## Concurrency, idempotency and failures

| ID | Scenario | Level | Expectation |
| --- | --- | --- | --- |
| C-01 | Two identical requests in parallel, one idempotency key | Integration | One result is written; the second response is the stored result |
| C-02 | The same key, a different body | e2e + integration | Conflict error, no new record |
| C-03 | A race of two operations on one resource | Integration | No deadlock, the resource's invariant holds |
| C-04 | An error after a write but before the transaction commits | Integration | No partial records, side events or jobs |
| C-05 | Lock wait timeout | Integration | A temporary error; a retry with the same key creates no duplicate |
| C-06 | Repeating an operation that is still running | Integration | An explicit "in progress" status, not a timeout or a duplicate |
| C-07 | Cancelling the same operation twice | Integration | The second cancel changes nothing |
| C-08 | Modifying an immutable record (log, audit) under the application role | Integration | Rejected |

## Access and data

| ID | Scenario | Level | Expectation |
| --- | --- | --- | --- |
| A-01 | A request without an access context | Integration | No data |
| A-02 | Another owner's resource | e2e | `404` (or the accepted code) |
| A-03 | Self-approval of a sensitive command | e2e | Rejected |
| A-04 | A sensitive command without the required confirmation | e2e | Not executed |
| A-05 | A user without the required role or without re-authentication | e2e | Denied |

## External integrations

| ID | Scenario | Level | Expectation |
| --- | --- | --- | --- |
| E-01 | A repeated incoming notification (webhook) | e2e | Processed once |
| E-02 | Notifications out of order | e2e | Only allowed state transitions |
| E-03 | Invalid signature or expired timestamp | e2e | Denied, an event in the security log |
| E-04 | Timeout and lost response from an external system | e2e | An unknown outcome is resolved by reconciliation or a retry, without a double operation |

External contract scenario IDs are taken from the contract itself and are not renumbered.

## Report template

```markdown
# Test report: <task>

Build: <sha> · Environment: <local | test> · Date: <date>

| Requirement | Matrix row | Test | Result |
| --- | --- | --- | --- |
| <ID and link> | <row ID or —> | <file:test> | passed / failed / not verifiable: <reason> |

## Commands
<npm run check — outcome>

## Defects
1. <summary> — steps: <…>; expected: <…>; actual: <…>; owner: <role>.

## Open questions
- <tool, data, environment>
```
