import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tally } from '../council.mjs';
import { search, tokenize } from '../brain.mjs';
import { runGates, selectGates } from '../gates.mjs';
import { activeAgentIds, parseFrontmatter } from '../lib/org.mjs';
import { cliArgs } from '../lib/entry.mjs';
import { detectPackageManager, localizeCommands, runScriptCommand, scriptHint } from '../lib/package-manager.mjs';
import { agent, config, makeRepo, metrics, skill } from './helpers.mjs';

// ---------- org model ----------

test('frontmatter parser supports lists, inline lists and one-level maps', () => {
  const p = parseFrontmatter('---\nname: x\ntags: [a, b]\nskills:\n  - s1\n  - s2\nmetadata:\n  category: api\nreadonly: true\n---\n\nBody');
  assert.deepEqual(p.meta.tags, ['a', 'b']);
  assert.deepEqual(p.meta.skills, ['s1', 's2']);
  assert.deepEqual(p.meta.metadata, { category: 'api' });
  assert.equal(p.meta.readonly, true);
  assert.equal(p.body, 'Body');
});

test('profiles select by tier, department, explicit list and exclusions', () => {
  const agents = [
    { id: 'a', meta: { tier: 'core', department: 'x' } },
    { id: 'b', meta: { tier: 'extended', department: 'y' } },
    { id: 'c', meta: { tier: 'extended', department: 'z' } },
  ];
  const cfg = { profiles: { p: { tiers: ['core'], departments: ['y'], agents: ['c'], exclude: ['a'] } } };
  assert.deepEqual([...activeAgentIds(agents, cfg, 'p')].sort(), ['b', 'c']);
  assert.throws(() => activeAgentIds(agents, cfg, 'missing'), /not defined/);
});

// ---------- council tally ----------

const charter = { quorum: 3, threshold: 0.67, veto: ['sec'], approver: 'Owner' };
const pos = (member, option, vote, confidence, rationale = 'r') => ({ member, option, vote, confidence, rationale, conditions: '' });

test('council: consensus with confidence-weighted support and dissent', () => {
  const r = tally([pos('a', 'B', 'approve', 0.8), pos('b', 'B', 'conditional', 0.9), pos('c', 'A', 'reject', 0.5, 'prefers A')], charter);
  assert.equal(r.leading, 'B');
  assert.equal(r.outcome, 'CONSENSUS');
  assert.equal(r.support, 0.77);
  assert.deepEqual(r.dissent.map((d) => d.member), ['c']);
});

test('council: no quorum when abstentions leave too few voters', () => {
  const r = tally([pos('a', 'B', 'approve', 0.8), pos('b', null, 'abstain', NaN), pos('c', 'B', 'approve', 0.7)].slice(0, 2), charter);
  assert.equal(r.outcome, 'NO_QUORUM');
});

test('council: a veto blocks regardless of majority', () => {
  const r = tally([pos('a', 'B', 'approve', 0.9), pos('b', 'B', 'approve', 0.9), pos('d', 'B', 'approve', 0.9), pos('sec', 'A', 'reject', 0.4)], charter);
  assert.equal(r.outcome, 'VETOED');
  assert.deepEqual(r.vetoes, ['sec']);
});

test('council: support below threshold is no consensus', () => {
  const r = tally([pos('a', 'B', 'approve', 0.6), pos('b', 'A', 'approve', 0.5), pos('c', 'B', 'reject', 0.4)], charter);
  assert.equal(r.leading, 'B');
  assert.equal(r.outcome, 'NO_CONSENSUS');
});

test('council CLI reproduces the committed example record', (t) => {
  const root = join(import.meta.dirname, '..', '..');
  const dir = join(root, 'examples', 'team-invitations', 'council');
  const repo = makeRepo({ 'policies/councils.json': readFileSync(join(root, 'policies', 'councils.json'), 'utf8') });
  t.after(repo.cleanup);
  const r = repo.run('council', 'tally', dir, '--council', 'architecture');
  assert.equal(r.code, 0, r.out);
  assert.equal(r.out.trim(), readFileSync(join(dir, 'record.md'), 'utf8').replace(/\r\n/g, '\n').trim());
});

// ---------- Project Brain ----------

test('brain: tokenizer drops stop words and punctuation', () => {
  assert.deepEqual(tokenize('How do we retry the Webhooks?'), ['retry', 'webhooks']);
  // Combining marks are dropped, not treated as word breaks: "войти" stays one word.
  assert.deepEqual(tokenize('Войти через ёлку, café'), ['воити', 'через', 'елку', 'cafe']);
});

test('brain: search ranks title matches first and demotes superseded entries', () => {
  const docs = [
    { path: 'a.md', type: 'lesson', status: 'active', title: 'Webhook retries', tags: [], body: 'jitter', brain: true },
    { path: 'b.md', type: 'lesson', status: 'superseded', title: 'Webhook retries old', tags: [], body: 'jitter', brain: true },
    { path: 'c.md', type: 'doc', status: 'active', title: 'Other', tags: [], body: 'webhook mentioned once', brain: false },
  ];
  const r = search(docs, 'webhook retries');
  assert.equal(r[0].path, 'a.md');
  assert.ok(r.findIndex((x) => x.path === 'b.md') > 0);
  assert.equal(search(docs, 'retries', { type: 'doc' }).length, 0);
});

const brainConfig = JSON.stringify({ types: { lesson: { folder: 'lessons', sections: ['Lesson', 'Sources'] } }, statuses: ['draft', 'active', 'superseded', 'archived'], sources: [], externalSources: [] });

test('brain: new scaffolds a valid entry and check validates it', (t) => {
  const repo = makeRepo({ 'project-brain/brain.config.json': brainConfig });
  t.after(repo.cleanup);
  const created = repo.run('brain', 'new', 'lesson', 'Provider X duplicates', '--tags', 'payments');
  assert.equal(created.code, 0, created.out);
  const checked = repo.run('brain', 'check');
  assert.equal(checked.code, 0, checked.out);
  const q = repo.run('brain', 'query', 'provider duplicates');
  assert.match(q.out, /Provider X duplicates/);
});

test('brain: check reports wrong folder, missing sections and missing superseded_by', (t) => {
  const repo = makeRepo({
    'project-brain/brain.config.json': brainConfig,
    'project-brain/patterns/x.md': '---\ntype: lesson\ntitle: X\nstatus: superseded\ndate: 2026-01-01\nowner: a\ntags: [t]\n---\n\n# X\n',
  });
  t.after(repo.cleanup);
  const r = repo.run('brain', 'check');
  assert.equal(r.code, 1);
  assert.match(r.out, /belongs in project-brain\/lessons\//);
  assert.match(r.out, /missing section "## Lesson"/);
  assert.match(r.out, /need superseded_by/);
});

// ---------- gates ----------

const gates = [
  { id: 'a', stage: 'pre-merge', kind: 'command', command: 'ok', required: true },
  { id: 'b', stage: 'pre-merge', kind: 'command', command: null, required: true },
  { id: 'c', stage: 'pre-release', kind: 'manual', evidence: 'x', required: true },
  { id: 'd', stage: 'pre-merge', kind: 'command', command: 'bad', required: false },
];

test('gates: stages include earlier stages', () => {
  assert.deepEqual(selectGates(gates, 'pre-merge').map((g) => g.id), ['a', 'b', 'd']);
  assert.deepEqual(selectGates(gates, 'pre-release').map((g) => g.id), ['a', 'b', 'c', 'd']);
  assert.throws(() => selectGates(gates, 'nightly'), /unknown stage/);
});

test('gates: not configured fails only in strict mode; optional failures do not block', () => {
  const run = (cmd) => cmd === 'ok';
  assert.equal(runGates(selectGates(gates, 'pre-merge'), { run }).ok, true);
  const strict = runGates(selectGates(gates, 'pre-merge'), { run, strict: true });
  assert.equal(strict.ok, false);
  assert.deepEqual(strict.blocking.map((b) => b.id), ['b']);
  assert.equal(runGates([{ ...gates[0], command: 'bad' }], { run }).ok, false);
});

// ---------- package manager ----------

test('package manager: packageManager field, then devEngines, then lockfile, then npm', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'vectora-pm-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const pkg = (json) => writeFileSync(join(dir, 'package.json'), JSON.stringify(json));
  assert.equal(detectPackageManager(dir), 'npm');
  writeFileSync(join(dir, 'yarn.lock'), '');
  assert.equal(detectPackageManager(dir), 'yarn');
  pkg({ devEngines: { packageManager: { name: 'bun', onFail: 'error' } } });
  assert.equal(detectPackageManager(dir), 'bun');
  pkg({ devEngines: { packageManager: [{ name: 'unknown' }, { name: 'pnpm' }] } });
  assert.equal(detectPackageManager(dir), 'pnpm');
  pkg({ packageManager: 'pnpm@12.25.1', devEngines: { packageManager: { name: 'bun' } } });
  assert.equal(detectPackageManager(dir), 'pnpm');
  writeFileSync(join(dir, 'package.json'), '{ not json');
  assert.equal(detectPackageManager(dir), 'yarn');
});

test('package manager: script commands and hints', () => {
  assert.equal(runScriptCommand('npm', 'lint'), 'npm run --silent lint');
  assert.equal(runScriptCommand('pnpm', 'lint'), 'pnpm run --silent lint');
  assert.equal(runScriptCommand('yarn', 'lint'), 'yarn run lint');
  assert.equal(runScriptCommand('npm', 'brain -- check'), 'npm run --silent brain -- check');
  assert.equal(runScriptCommand('pnpm', 'brain -- check'), 'pnpm run --silent brain check');
  assert.equal(runScriptCommand('yarn', 'gates -- --stage pre-release'), 'yarn run gates --stage pre-release');
  assert.equal(runScriptCommand('bun', 'brain --'), 'bun run --silent brain');
  assert.equal(scriptHint('npm', 'org', 'start "x"'), 'npm run org -- start "x"');
  assert.equal(scriptHint('pnpm', 'org', 'start "x"'), 'pnpm run org start "x"');
  assert.equal(scriptHint('bun', 'check'), 'bun run check');
  const text = 'Run `npm run brain -- query "<topic>"`, then `npm run check`; npm run in prose stays.';
  assert.equal(localizeCommands(text, 'npm'), text);
  assert.equal(localizeCommands(text, 'pnpm'), 'Run `pnpm run brain query "<topic>"`, then `pnpm run check`; npm run in prose stays.');
});

test('cli arguments: a leading -- forwarded by pnpm, Yarn or Bun is dropped', () => {
  assert.deepEqual(cliArgs(['--', 'check']), ['check']);
  assert.deepEqual(cliArgs(['check', '--', 'x']), ['check', '--', 'x']);
  assert.deepEqual(cliArgs(['--stage', 'pre-merge']), ['--stage', 'pre-merge']);
});

// ---------- catalog and scaffolding ----------

function orgFiles() {
  return {
    '.agents/org.config.json': config(),
    'docs/organization/metrics.md': metrics,
    'project-brain/README.md': '# Project Brain\n',
    '.agents/skills/writing/SKILL.md': skill('writing'),
    '.agents/skills/project-brain/SKILL.md': skill('project-brain'),
    '.agents/agents/writer.md': agent('writer', ['writing', 'project-brain']),
  };
}

test('catalog: generates the roster and detects staleness', (t) => {
  const repo = makeRepo(orgFiles());
  t.after(repo.cleanup);
  assert.equal(repo.run('catalog', '--check').code, 1);
  assert.equal(repo.run('catalog').code, 0);
  assert.equal(repo.run('catalog', '--check').code, 0);
  const text = readFileSync(join(repo.root, 'docs/catalog/agents.md'), 'utf8');
  assert.match(text, /\| Role of writer \| `writer` \|/);
});

test('new: scaffolded agent and skill keep the organization valid after filling', (t) => {
  const repo = makeRepo(orgFiles());
  t.after(repo.cleanup);
  const s = repo.run('new', 'skill', 'drafting', '--category', 'governance', '--agent', 'writer');
  assert.equal(s.code, 0, s.out);
  const a = repo.run('new', 'agent', 'editor', '--department', 'engineering', '--fallback', 'writer');
  assert.equal(a.code, 0, a.out);
  const r = repo.run('sync', '--check');
  assert.equal(r.code, 0, r.out);
  assert.equal(repo.run('new', 'agent', 'Bad_Name', '--department', 'engineering').code, 1);
});
