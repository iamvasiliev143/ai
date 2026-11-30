---
name: chaos-engineering
description: Chaos engineering — steady-state definition, hypotheses, fault injection (latency, errors, resource exhaustion, instance and zone loss, dependency outage), blast radius and abort conditions, game days, pre-mortems and FMEA as thought experiments. Use to verify resilience (chaos engineering, fault injection, game day, FMEA, pre-mortem).
metadata:
  category: reliability
---

# Chaos engineering

## Purpose

Prove resilience with controlled experiments instead of assuming it.

**Use when:** before launches and after resilience changes.

**Not for:** experiments in production without human approval.

## Inputs

- Architecture, SLOs, resilience mechanisms.

## Outputs

- Experiment plan and report, or FMEA table.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "chaos engineering"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Steady state.** Define measurable normal behaviour.
   Done when metrics chosen.
2. **Hypothesis.** "When X fails, Y stays within SLO."
   Done when hypothesis falsifiable.
3. **Experiment.** Smallest blast radius; abort conditions; non-prod first.
   Done when abort and rollback ready.
4. **Learn.** Record result; fix weaknesses; re-run.
   Done when findings have owners.

## Best practices

- Start with dependency latency, the most common real failure.
- FMEA on paper before injecting faults.

## Common mistakes

- Experiments without abort conditions.
- Chaos without observability.

## Example

3s latency on payment provider in staging: hypothesis failed (thread pool exhaustion); fixed with timeout and breaker; rerun passed.

## Reusable prompt

```text
Apply the Chaos engineering skill (.agents/skills/chaos-engineering/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Design the experiment (steady state, hypothesis, injection, blast radius, abort) or an FMEA for the design.
Return: Experiment plan and report, or FMEA table..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
