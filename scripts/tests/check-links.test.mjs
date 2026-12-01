import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRepo } from './helpers.mjs';

function base(overrides = {}) {
  return {
    'README.md': '# Project\n\n[Documentation](docs/README.md)\n',
    'docs/README.md': '# Documentation\n\n- [Glossary](glossary.md)\n- [Rules](rules.md#general-rules)\n',
    'docs/glossary.md': '# Glossary\n',
    'docs/rules.md': '# Rules\n\n## General rules\n\nText.\n',
    ...overrides,
  };
}

test('valid links and anchors pass', (t) => {
  const repo = makeRepo(base());
  t.after(repo.cleanup);
  const r = repo.run('links');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /problems: 0/);
});

test('anchors with non-ASCII letters are resolved like on GitHub', (t) => {
  const repo = makeRepo(
    base({
      'docs/rules.md': '# Rules\n\n## General rules\n\n## Règles générales\n',
      'docs/glossary.md': '# Glossary\n\n[Rules](rules.md#règles-générales)\n',
    }),
  );
  t.after(repo.cleanup);
  const r = repo.run('links');
  assert.equal(r.code, 0, r.out);
});

test('links in code blocks and inline code are not checked', (t) => {
  const repo = makeRepo(base({ 'docs/glossary.md': '# Glossary\n\n`[x](none.md)`\n\n```\n[y](none.md)\n```\n' }));
  t.after(repo.cleanup);
  const r = repo.run('links');
  assert.equal(r.code, 0, r.out);
});

test('links in .agents are checked too', (t) => {
  const repo = makeRepo(base({ '.agents/skills/x/SKILL.md': '# X\n\n[AGENTS](../../../README.md#no-such-heading)\n' }));
  t.after(repo.cleanup);
  const r = repo.run('links');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /anchor not found/);
});

const failures = [
  ['file not found', { 'README.md': '[x](missing.md)\n[Documentation](docs/README.md)\n' }, /file not found: missing\.md/],
  ['anchor not found', { 'docs/README.md': '# D\n\n- [Glossary](glossary.md)\n- [Rules](rules.md#none)\n' }, /anchor not found: rules\.md#none/],
  ['absolute path', { 'README.md': '[x](/etc/passwd)\n[Documentation](docs/README.md)\n' }, /absolute path/],
  ['link outside the repository', { 'README.md': '[x](../outside.md)\n[Documentation](docs/README.md)\n' }, /outside the repository/],
  ['document without incoming links', { 'docs/orphan.md': '# Orphan\n' }, /docs\/orphan\.md — no incoming links/],
  [
    'gap in ADR numbering',
    { 'docs/adr/0001-a.md': '# 1\n', 'docs/adr/0003-c.md': '# 3\n', 'docs/glossary.md': '# G\n\n[1](adr/0001-a.md) [3](adr/0003-c.md)\n' },
    /gap in ADR numbering between 0001 and 0003/,
  ],
];

for (const [name, files, expected] of failures) {
  test(`error: ${name}`, (t) => {
    const repo = makeRepo(base(files));
    t.after(repo.cleanup);
    const r = repo.run('links');
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, expected);
  });
}

test('third-party skills pinned in skills-lock.json are not checked; other skills still are', (t) => {
  const broken = '# Vendor\n\n[Setup](../../vendor-setup/SKILL.md)\n';
  const repo = makeRepo(
    base({
      '.agents/skills/vendor-ui/SKILL.md': broken,
      '.agents/skills/ours/SKILL.md': broken,
      'skills-lock.json': JSON.stringify({ version: 2, skills: { 'vendor-ui': { source: 'vendor/skills' } } }),
    }),
  );
  t.after(repo.cleanup);
  const r = repo.run('links');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /\.agents\/skills\/ours\/SKILL\.md/);
  assert.doesNotMatch(r.out, /vendor-ui/);
});
