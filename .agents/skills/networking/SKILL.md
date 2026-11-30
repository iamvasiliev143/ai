---
name: networking
description: Networking — VPC/subnet design and CIDR planning, routing and NAT, private endpoints, DNS, TLS and certificate automation, L4/L7 load balancers, timeouts and keep-alives, CDN and WAF, egress control, troubleshooting (dig, curl, traceroute, tcpdump concepts). Use for network design and connectivity issues (networking, DNS, TLS, load balancer, CDN, WAF, VPC).
metadata:
  category: infrastructure
---

# Networking

## Purpose

Provide private-by-default, observable and fast connectivity.

**Use when:** network design, DNS/TLS, load balancing, connectivity issues.

**Not for:** application-level API design.

## Inputs

- Topology, traffic patterns, security requirements.

## Outputs

- Network design, configs, troubleshooting report.

## Read first

- [Project Brain](../../../project-brain/README.md) — `npm run brain -- query "networking"` for prior decisions, patterns and anti-patterns.

## Steps

1. **Segment.** Plan CIDRs; public, private and data subnets.
   Done when no overlap with peers.
2. **Expose.** Only load balancers/CDN public; WAF on edges.
   Done when internals unreachable from the internet.
3. **TLS.** Automated certificates, modern TLS, HSTS.
   Done when expiry alerts exist.
4. **Timeouts.** Align idle timeouts and keep-alives across hops.
   Done when no 502s from mismatches.

## Best practices

- Egress allow-lists for sensitive workloads.
- DNS TTLs planned before migrations.

## Common mistakes

- Upstream keep-alive shorter than LB idle timeout.
- Overlapping CIDRs.

## Example

502s fixed by aligning LB idle timeout 60s with upstream keep-alive 65s.

## Reusable prompt

```text
Apply the Networking skill (.agents/skills/networking/SKILL.md).
Context: {{task card or question; links to PRD, ADRs, code paths}}
Constraints: {{approved thresholds, deadlines, allowed files}}
Design or troubleshoot the network: segmentation, exposure, TLS, timeouts and egress.
Return: Network design, configs, troubleshooting report..
Cite evidence (file:line, command output, source) for every claim; list open questions separately.
```
