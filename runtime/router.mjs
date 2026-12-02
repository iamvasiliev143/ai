// Router: request → workflow and agents. Ranks workflows (purpose + trigger) and agents (description + roles)
// with the same BM25 ranking as Project Brain, then resolves each agent to an assignee in the active profile:
// the agent itself if active, otherwise its core fallback; a merged agent resolves to its successor.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { activeAgentIds, loadAgents, loadConfig, profileName, projectExtraAgents, section, successorOf } from '../scripts/lib/org.mjs';
import { search } from '../scripts/brain.mjs';

export function loadWorkflows(root) {
  const dir = join(root, 'workflows');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .sort()
    .map((f) => {
      const text = readFileSync(join(dir, f), 'utf8').replace(/\r\n/g, '\n');
      return {
        id: f.replace(/\.md$/, ''),
        title: text.match(/^# Workflow: (.+)$/m)?.[1] ?? f,
        purpose: section(text, 'Purpose').trim(),
        trigger: section(text, 'Trigger').trim(),
        text,
      };
    });
}

export function resolveProfile(root, profile) {
  const config = loadConfig(root);
  const name = profile ?? profileName(config);
  const agents = loadAgents(root);
  const active = activeAgentIds(agents, config, name, { extra: projectExtraAgents(config) });
  const assigneeOf = (id) => {
    const a = agents.find((x) => x.id === id);
    // A merged agent named by a project's own workflow resolves to its successor (ADR 0009).
    if (!a && successorOf(config, id) !== id) return { ...assigneeOf(successorOf(config, id)), agent: id, retiredInto: successorOf(config, id) };
    if (!a) return null;
    if (active.has(id)) return { agent: id, assignee: id, via: 'active' };
    const fb = a.meta.fallback;
    return { agent: id, assignee: fb && active.has(fb) ? fb : null, via: fb && active.has(fb) ? 'fallback' : 'inactive' };
  };
  return { name, agents, active, assigneeOf };
}

export function route(root, request, { profile, limit = 5 } = {}) {
  const org = resolveProfile(root, profile);
  const wfDocs = loadWorkflows(root).map((w) => ({ path: w.id, type: 'workflow', status: 'active', title: w.title, tags: [], body: `${w.purpose}\n${w.trigger}`, brain: false }));
  const workflows = search(wfDocs, request, { limit: 3 });
  const agentDocs = org.agents.map((a) => ({
    path: a.id,
    type: 'agent',
    status: 'active',
    title: a.id,
    tags: Array.isArray(a.meta.roles) ? a.meta.roles : [],
    body: String(a.meta.description ?? ''),
    brain: false,
  }));
  const agents = search(agentDocs, request, { limit }).map((r) => ({ ...org.assigneeOf(r.path), score: r.score }));
  const workflow = workflows[0]?.path ?? null;
  // The lead is the first agent actor of the chosen workflow — the workflow, not wording similarity, decides who starts.
  const wfText = workflow ? loadWorkflows(root).find((w) => w.id === workflow).text : '';
  const firstActor = section(wfText, 'Sequence').match(/^\|\s*1\b[^|]*\|\s*`([a-z0-9-]+)`/m)?.[1] ?? null;
  return {
    request,
    profile: org.name,
    workflow,
    workflowCandidates: workflows.map((w) => ({ id: w.path, score: w.score })),
    lead: firstActor ? org.assigneeOf(firstActor) : null,
    agents,
  };
}
