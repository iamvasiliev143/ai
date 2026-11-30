// Reviewer selection: changed files → independent reviewers. Rules live in policies/review-routing.json;
// `code-reviewer` is always included. Each reviewer is resolved to the active profile (agent or fallback).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolveProfile } from './router.mjs';

export function loadRules(root) {
  return JSON.parse(readFileSync(join(root, 'policies', 'review-routing.json'), 'utf8'));
}

export function selectReviewers(root, files, { profile } = {}) {
  const { always, rules } = loadRules(root);
  const org = resolveProfile(root, profile);
  const picked = new Map(always.map((r) => [r, ['every change']]));
  for (const rule of rules) {
    const re = new RegExp(rule.pattern, 'i');
    const hits = files.filter((f) => re.test(f.replace(/\\/g, '/')));
    if (!hits.length) continue;
    for (const r of rule.reviewers) picked.set(r, [...(picked.get(r) ?? []), `${rule.reason}: ${hits.slice(0, 3).join(', ')}${hits.length > 3 ? '…' : ''}`]);
  }
  // Several specialists may fall back to the same agent: merge them so each session reviews once.
  const byAssignee = new Map();
  for (const [reviewer, reasons] of picked) {
    const a = org.assigneeOf(reviewer) ?? { agent: reviewer, assignee: null, via: 'unknown' };
    const k = a.assignee ?? reviewer;
    const prev = byAssignee.get(k);
    if (prev) {
      prev.reasons.push(...reasons);
      if (a.via === 'fallback') prev.covers.push(a.agent);
    } else byAssignee.set(k, { ...a, reasons: [...reasons], covers: a.via === 'fallback' ? [a.agent] : [] });
  }
  return [...byAssignee.values()];
}
