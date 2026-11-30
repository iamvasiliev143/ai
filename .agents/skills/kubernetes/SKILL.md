---
name: kubernetes
description: Kubernetes — Deployments, Services, Ingress, requests and limits, liveness/readiness/startup probes, HPA and PDB, ConfigMaps and Secrets, network policies, pod security, Helm/Kustomize, GitOps (Argo CD, Flux), rollout strategies, troubleshooting. Use for Kubernetes workloads and clusters (Kubernetes, k8s, Helm, HPA, probes, GitOps).
metadata:
  category: infrastructure
---

# Kubernetes

## Purpose

Run workloads that scale, heal and stay isolated on Kubernetes.

**Use when:** Kubernetes manifests and operations.

**Not for:** container image building.

## Inputs

- Workload profile, SLOs.

## Outputs

- Manifests/charts, scaling and rollout config.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "kubernetes"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Resources.** Requests from measured usage; memory limit set; CPU limit considered.
   Done when no unbounded pods.
2. **Health.** Readiness gates traffic; liveness only for deadlock; startup for slow boots.
   Done when probes do not cause restarts under load.
3. **Availability.** Replicas ≥ 2, PDB, topology spread, HPA.
   Done when voluntary disruptions keep capacity.
4. **Isolation.** Network policies default deny; restricted pod security.
   Done when policies applied.

## Best practices

- GitOps for declarative state.
- Secrets from an external secret store.

## Common mistakes

- Liveness probes hitting dependencies.
- No PDB on critical services.

## Example

API: 3 replicas, PDB minAvailable 2, HPA 3–12 on CPU 60%, readiness on `/ready`, default-deny network policy.

## Reusable prompt

```text
Apply the Kubernetes skill (.agents/skills/kubernetes/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Write or review the manifests for resources, probes, availability, isolation and rollout.
Return: Manifests/charts, scaling and rollout config..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
