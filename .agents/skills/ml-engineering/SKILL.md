---
name: ml-engineering
description: MLOps — data versioning and lineage, leakage-free splits, experiment tracking, reproducible training, fine-tuning, model registry, packaging and serving, model cards, drift monitoring and retraining triggers, offline/online evaluation. Use for training, fine-tuning and serving models (ML, MLOps, training, fine-tuning, model serving, drift).
metadata:
  category: ai
---

# ML engineering

## Purpose

Run ML from data to monitored production model reproducibly.

**Use when:** training and serving models.

**Not for:** calling hosted LLM APIs (`llm-integration`).

## Inputs

- Datasets, objectives, serving constraints.

## Outputs

- Pipelines, model card, monitoring.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "ml engineering"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Data.** Version data; split without leakage; document provenance.
   Done when splits reproducible.
2. **Train.** Track experiments with seeds and configs.
   Done when any result reproducible.
3. **Serve.** Registry, versioned deployment, shadow or canary.
   Done when rollback possible.
4. **Monitor.** Drift and quality metrics; retraining triggers.
   Done when alerts defined.

## Best practices

- Baselines before complex models.
- Model cards with limitations.

## Common mistakes

- Leakage across time.
- Unversioned data.

## Example

Churn model v3: time-based split, tracked runs, shadow deploy 1 week, drift alert on two features.

## Reusable prompt

```text
Apply the ML engineering skill (.agents/skills/ml-engineering/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Design the data, training, serving and monitoring pipeline with reproducibility and model card.
Return: Pipelines, model card, monitoring..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
