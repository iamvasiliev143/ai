---
name: rabbitmq
description: RabbitMQ — exchanges (direct, topic, fanout), queues and bindings, quorum queues, publisher confirms, consumer acks and prefetch, dead-letter exchanges, TTL and delayed retries, idempotent consumers, monitoring. Use for RabbitMQ messaging (RabbitMQ, AMQP, exchange, quorum queue, DLX, prefetch).
metadata:
  category: messaging
---

# RabbitMQ

## Purpose

Route messages reliably with RabbitMQ's flexible topology.

**Use when:** command and task messaging with routing needs.

**Not for:** long-term event replay.

## Inputs

- Message flows, routing needs.

## Outputs

- Topology, consumer settings, retry/DLX design.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "rabbitmq"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Topology.** Exchanges and bindings per routing need; quorum queues for durability.
   Done when topology documented as code.
2. **Publish.** Publisher confirms and persistent messages.
   Done when publishes are confirmed.
3. **Consume.** Manual acks after processing; prefetch tuned.
   Done when no message loss on crash.
4. **Retry.** Retry via TTL queues with backoff, then DLX.
   Done when poison messages park in DLQ.

## Best practices

- Declare topology in code/IaC.
- Monitor queue depth and unacked counts.

## Common mistakes

- Auto-ack.
- Infinite requeue loops.

## Example

`billing.commands` topic exchange; quorum queue; 3 retries at 10s/60s/5m then DLX with alert.

## Reusable prompt

```text
Apply the RabbitMQ skill (.agents/skills/rabbitmq/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Design the exchange/queue topology, publish confirms, consumer acks and retry/DLX for the flows.
Return: Topology, consumer settings, retry/DLX design..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
