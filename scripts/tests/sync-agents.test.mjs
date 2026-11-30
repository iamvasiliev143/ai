import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { agent, makeRepo, skill } from './helpers.mjs';

const roster = '# Agents\n\n`writer` and `reviewer`.\n';

function base(overrides = {}) {
  return {
    'docs/agents.md': roster,
    '.agents/skills/writing/SKILL.md': skill('writing'),
    '.agents/skills/review/SKILL.md': skill('review'),
    '.agents/agents/writer.md': agent('writer', ['writing']),
    '.agents/agents/reviewer.md': agent('reviewer', ['review'], 'readonly: true\n'),
    ...overrides,
  };
}

test('valid canonical files pass the check', (t) => {
  const repo = makeRepo(base());
  t.after(repo.cleanup);
  const r = repo.run('sync', '--check');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /agents: 2/);
});

test('generation creates Claude Code and Codex files; the reviewer has no editing tools', (t) => {
  const repo = makeRepo(base());
  t.after(repo.cleanup);
  const r = repo.run('sync');
  assert.equal(r.code, 0, r.out);
  const claude = readFileSync(join(repo.root, '.claude/agents/reviewer.md'), 'utf8');
  assert.match(claude, /disallowedTools: Edit, Write, NotebookEdit/);
  assert.match(claude, /read-only/);
  const writer = readFileSync(join(repo.root, '.claude/agents/writer.md'), 'utf8');
  assert.doesNotMatch(writer, /disallowedTools/);
  const codex = readFileSync(join(repo.root, '.codex/agents/writer.toml'), 'utf8');
  assert.match(codex, /^name = "writer"$/m);
  assert.match(codex, /\.agents\/skills\/writing\/SKILL\.md/);
  assert.doesNotMatch(codex, /read-only/);
  const reviewerCodex = readFileSync(join(repo.root, '.codex/agents/reviewer.toml'), 'utf8');
  assert.match(reviewerCodex, /read-only/);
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
  ['agent not listed in docs/agents.md', { 'docs/agents.md': '`reviewer`\n' }, /writer\.md: agent is not listed/],
  ['name does not match the file', { '.agents/agents/writer.md': agent('author', ['writing']) }, /name "author" does not match/],
  ['skill not used by any agent', { '.agents/skills/orphan/SKILL.md': skill('orphan') }, /skill orphan: not used/],
  ['skill name does not match the folder', { '.agents/skills/writing/SKILL.md': skill('other') }, /skill writing: frontmatter name "other"/],
  [
    'broken link in a skill',
    { '.agents/skills/writing/SKILL.md': `${skill('writing')}\n[none](references/none.md)\n` },
    /broken link references\/none\.md/,
  ],
  ['agent body with triple quotes', { '.agents/agents/writer.md': `${agent('writer', ['writing'])}'''\n` }, /must not contain '''/],
  ['agent without a skills list', { '.agents/agents/writer.md': '---\nname: writer\ndescription: Agent.\n---\n\nBody.\n' }, /writer\.md: missing skills list/],
  ['agent without frontmatter', { '.agents/agents/writer.md': '# writer\n' }, /writer\.md: missing frontmatter block/],
  ['skill without a description', { '.agents/skills/writing/SKILL.md': '---\nname: writing\n---\n\n# writing\n' }, /skill writing: missing description/],
  ['skill name not in kebab-case', { '.agents/agents/writer.md': agent('writer', ['../writing']) }, /skill name "\.\.\/writing" must be kebab-case/],
  ['multi-line description', { '.agents/agents/writer.md': agent('writer', ['writing']).replace(/description: .*/, 'description: >') }, /description must be a single line/],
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
