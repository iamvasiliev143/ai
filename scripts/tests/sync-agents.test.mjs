import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { agent, config, makeRepo, metrics, skill } from './helpers.mjs';

function base(overrides = {}) {
  return {
    '.agents/org.config.json': config(),
    '.agents/agent-preamble.md': '## Operating rules (all agents)\n\nShared rule.\n',
    'docs/organization/metrics.md': metrics,
    '.agents/skills/writing/SKILL.md': skill('writing'),
    '.agents/skills/review/SKILL.md': skill('review'),
    '.agents/skills/special/SKILL.md': skill('special'),
    '.agents/agents/writer.md': agent('writer', ['writing']),
    '.agents/agents/reviewer.md': agent('reviewer', ['review'], 'readonly: true\n', { department: 'review' }),
    '.agents/agents/specialist.md': agent('specialist', ['special'], '', { tier: 'extended', fallback: 'writer' }),
    ...overrides,
  };
}

test('valid canonical files pass the check', (t) => {
  const repo = makeRepo(base());
  t.after(repo.cleanup);
  const r = repo.run('sync', '--check');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /agents: 3, skills: 3, profile "core": 2 active/);
});

test('generation covers only the active profile; reviewer has no editing tools; preamble is appended', (t) => {
  const repo = makeRepo(base());
  t.after(repo.cleanup);
  const r = repo.run('sync');
  assert.equal(r.code, 0, r.out);
  assert.equal(existsSync(join(repo.root, '.claude/agents/specialist.md')), false, 'extended agent is not generated in core');
  const claude = readFileSync(join(repo.root, '.claude/agents/reviewer.md'), 'utf8');
  assert.match(claude, /disallowedTools: Edit, Write, NotebookEdit/);
  assert.match(claude, /read-only/);
  assert.match(claude, /Shared rule\./);
  assert.match(claude, /## Reusable skills\n\n- `review`/);
  const writer = readFileSync(join(repo.root, '.claude/agents/writer.md'), 'utf8');
  assert.doesNotMatch(writer, /disallowedTools/);
  const codex = readFileSync(join(repo.root, '.codex/agents/writer.toml'), 'utf8');
  assert.match(codex, /^name = "writer"$/m);
  assert.match(codex, /\.agents\/skills\/writing\/SKILL\.md/);
  assert.match(codex, /Shared rule\./);
});

test('--profile full generates extended agents too', (t) => {
  const repo = makeRepo(base());
  t.after(repo.cleanup);
  const r = repo.run('sync', '--profile', 'full');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /profile "full": 3 of 3/);
  assert.ok(existsSync(join(repo.root, '.codex/agents/specialist.toml')));
});

test('the check does not create files', (t) => {
  const repo = makeRepo(base());
  t.after(repo.cleanup);
  const r = repo.run('sync', '--check');
  assert.equal(r.code, 0, r.out);
  assert.equal(existsSync(join(repo.root, '.claude/agents')), false);
});

const failures = [
  ['agent skill does not exist', { '.agents/agents/writer.md': agent('writer', ['missing']) }, /skill missing not found/],
  ['name does not match the file', { '.agents/agents/writer.md': agent('author', ['writing']) }, /name "author" does not match/],
  ['skill not used by any agent', { '.agents/skills/orphan/SKILL.md': skill('orphan') }, /skill orphan: not used/],
  ['skill name does not match the folder', { '.agents/skills/writing/SKILL.md': skill('other') }, /skill writing: frontmatter name "other"/],
  ['broken link in a skill', { '.agents/skills/writing/SKILL.md': `${skill('writing')}\n[none](references/none.md)\n` }, /broken link references\/none\.md/],
  ['agent body with triple quotes', { '.agents/agents/writer.md': `${agent('writer', ['writing'])}'''\n` }, /must not contain '''/],
  ['agent without frontmatter', { '.agents/agents/writer.md': '# writer\n' }, /writer\.md: missing frontmatter block/],
  ['skill without a description', { '.agents/skills/writing/SKILL.md': skill('writing').replace(/description: .*\n/, '') }, /skill writing: missing description/],
  ['skill name not in kebab-case', { '.agents/agents/writer.md': agent('writer', ['../writing']) }, /skill name "\.\.\/writing" must be kebab-case/],
  ['multi-line description', { '.agents/agents/writer.md': agent('writer', ['writing']).replace(/description: .*/, 'description: >') }, /description must be a single line/],
  ['unknown department', { '.agents/agents/writer.md': agent('writer', ['writing'], '', { department: 'marketing' }) }, /department "marketing" is not listed/],
  ['invalid tier', { '.agents/agents/writer.md': agent('writer', ['writing'], '', { tier: 'gold' }) }, /tier must be one of core, extended/],
  ['extended agent without fallback', { '.agents/agents/specialist.md': agent('specialist', ['special'], '', { tier: 'extended' }) }, /needs a fallback/],
  ['fallback that is not core', { '.agents/agents/specialist.md': agent('specialist', ['special'], '', { tier: 'extended', fallback: 'specialist' }) }, /fallback "specialist" must be an existing core agent/],
  ['missing agent section', { '.agents/agents/writer.md': agent('writer', ['writing']).replace('## Escalation', '## Other') }, /missing section "## Escalation"/],
  ['missing skill section', { '.agents/skills/writing/SKILL.md': skill('writing').replace('## Common mistakes', '## Other') }, /skill writing: missing section "## Common mistakes"/],
  ['unknown KPI', { '.agents/agents/writer.md': agent('writer', ['writing']).replace('first-pass-acceptance', 'happiness') }, /KPI "happiness" is not defined/],
  ['unknown skill category', { '.agents/skills/writing/SKILL.md': skill('writing', 'cooking') }, /category "cooking" is not listed/],
  ['agent without roles', { '.agents/agents/writer.md': agent('writer', ['writing']).replace(/roles:\n {2}- .*\n/, '') }, /writer\.md: missing roles list/],
  ['undefined profile', { '.agents/org.config.json': config({ profile: 'nope' }) }, /profile "nope" is not defined/],
];

for (const [name, files, expected] of failures) {
  test(`error: ${name}`, (t) => {
    const repo = makeRepo(base(files));
    t.after(repo.cleanup);
    const r = repo.run('sync', '--check');
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, expected);
  });
}
