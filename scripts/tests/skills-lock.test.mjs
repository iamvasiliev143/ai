// Third-party skills pinned in skills-lock.json: folder hash, validation in their own format, linking,
// and the installer leaving a locked skill folder alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { isLockedSkillPath, skillFolderHash } from '../lib/skills-lock.mjs';
import { agent, config, makeRepo, metrics, skill } from './helpers.mjs';
import { init, update } from '../../bin/vectora-kit.mjs';

const write = (dir, path, text) => {
  mkdirSync(join(dir, path, '..'), { recursive: true });
  writeFileSync(join(dir, path), text);
};
const tmp = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'vectora-lock-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};

// A skill in its vendor's format: no metadata.category, none of the organization's sections, used by no agent.
const VENDOR_SKILL = '---\nname: vendor-ui\ndescription: Vendor UI kit usage.\nlicense: MIT\n---\n\n# Vendor UI\n\nUse the kit. See [facts](references/facts.md).\n';

test('skills-lock: folder hash ignores metadata.json and line endings, and changes with content', (t) => {
  const a = tmp(t);
  const b = tmp(t);
  write(a, 'SKILL.md', 'line one\nline two\n');
  write(a, 'references/x.md', 'x\n');
  write(b, 'SKILL.md', 'line one\r\nline two\r\n');
  write(b, 'references/x.md', 'x\r\n');
  write(b, 'metadata.json', '{"installed":"now"}');
  assert.equal(skillFolderHash(a), skillFolderHash(b));
  write(b, 'references/x.md', 'changed\n');
  assert.notEqual(skillFolderHash(a), skillFolderHash(b));
  assert.match(skillFolderHash(a), /^[0-9a-f]{64}$/);
  assert.equal(isLockedSkillPath('.agents/skills/nestjs/SKILL.md', new Set(['nestjs'])), true);
  assert.equal(isLockedSkillPath('.agents/skills/nestjs-x/SKILL.md', new Set(['nestjs'])), false);
});

function repoWithVendorSkill(t, { tamper = false } = {}) {
  const files = {
    '.agents/org.config.json': config(),
    '.agents/agent-preamble.md': '## Operating rules (all agents)\n\nShared rule.\n',
    'vectora-kit/docs/organization/metrics.md': metrics,
    '.agents/skills/writing/SKILL.md': skill('writing'),
    '.agents/agents/writer.md': agent('writer', ['writing']),
    '.agents/skills/vendor-ui/SKILL.md': VENDOR_SKILL,
    '.agents/skills/vendor-ui/references/facts.md': '# Facts\n',
  };
  const repo = makeRepo(files);
  t.after(repo.cleanup);
  const computedHash = skillFolderHash(join(repo.root, '.agents/skills/vendor-ui'));
  write(repo.root, 'skills-lock.json', JSON.stringify({ version: 2, skills: { 'vendor-ui': { source: 'vendor/skills', sourceType: 'github', skillPath: 'vendor-ui/SKILL.md', commit: 'abc', computedHash } } }));
  if (tamper) write(repo.root, '.agents/skills/vendor-ui/SKILL.md', `${VENDOR_SKILL}\nLocal edit.\n`);
  return repo;
}

test('skills-lock: a pinned third-party skill passes in its own format; without the lock it fails', (t) => {
  const repo = repoWithVendorSkill(t);
  const r = repo.run('sync', '--check');
  assert.equal(r.code, 0, r.out);
  rmSync(join(repo.root, 'skills-lock.json'));
  const unlocked = repo.run('sync', '--check');
  assert.notEqual(unlocked.code, 0);
  assert.match(unlocked.out, /skill vendor-ui: missing metadata\.category/);
});

test('skills-lock: a locally edited third-party skill fails the check', (t) => {
  const repo = repoWithVendorSkill(t, { tamper: true });
  const r = repo.run('sync', '--check');
  assert.notEqual(r.code, 0);
  assert.match(r.out, /skill vendor-ui: folder differs from skills-lock\.json/);
});

test('vendor skills: linked only for the declared stack, validated by folder hash (ADR 0014)', (t) => {
  const dir = join(tmp(t), 'app');
  mkdirSync(dir, { recursive: true });
  write(dir, 'package.json', JSON.stringify({ name: 'app', dependencies: { '@angular/core': '1' } }));
  init(dir, {});
  const env = { ...process.env };
  const setup = spawnSync(process.execPath, [join(dir, 'vectora-kit/scripts/setup.mjs')], { cwd: dir, encoding: 'utf8', env });
  assert.equal(setup.status, 0, setup.stdout + setup.stderr);
  assert.ok(existsSync(join(dir, '.claude/skills/angular-developer/SKILL.md')), 'the Angular skill is linked');
  for (const other of ['next-performance', 'svelte-core-bestpractices', 'nestjs-feature']) {
    assert.equal(existsSync(join(dir, '.claude/skills', other)), false, `${other} is not linked in an Angular project`);
  }
  write(dir, '.agents/skills/angular-developer/SKILL.md', `${readFileSync(join(dir, '.agents/skills/angular-developer/SKILL.md'), 'utf8')}\nLocal edit.\n`);
  const check = spawnSync(process.execPath, [join(dir, 'vectora-kit/scripts/sync-agents.mjs'), '--check'], { cwd: dir, encoding: 'utf8', env });
  assert.notEqual(check.status, 0);
  assert.match(check.stdout + check.stderr, /skill angular-developer: folder differs from \.agents\/vendor-skills\.lock\.json/);
  const link = spawnSync(process.execPath, [join(dir, 'vectora-kit/scripts/link-agent-skills.mjs')], { cwd: dir, encoding: 'utf8', env });
  assert.notEqual(link.status, 0, 'skills:link fails on a changed third-party skill');
  assert.match(link.stderr, /Not linking angular-developer: the folder differs from its pinned hash/);
  assert.equal(existsSync(join(dir, '.claude/skills/angular-developer')), false, 'the changed skill is unlinked');
});

test('skills-lock: init links pinned skills, and update leaves a locked skill folder that shadows a framework skill', (t) => {
  const dir = join(tmp(t), 'app');
  mkdirSync(dir, { recursive: true });
  write(dir, 'package.json', JSON.stringify({ name: 'app', dependencies: { '@nestjs/core': '1' } }));
  init(dir, {});
  // Replace the framework's `nestjs` skill with a vendor one and pin it.
  rmSync(join(dir, '.agents/skills/nestjs'), { recursive: true, force: true });
  write(dir, '.agents/skills/nestjs/SKILL.md', VENDOR_SKILL.replace('vendor-ui', 'nestjs'));
  write(dir, '.agents/skills/nestjs/references/facts.md', '# Facts\n');
  const computedHash = skillFolderHash(join(dir, '.agents/skills/nestjs'));
  write(dir, 'skills-lock.json', JSON.stringify({ version: 2, skills: { nestjs: { source: 'vendor/skills', sourceType: 'github', skillPath: 'nestjs/SKILL.md', commit: 'abc', computedHash } } }));
  const r = update(dir, {});
  assert.equal(r.ops.filter((o) => o.path.startsWith('.agents/skills/nestjs/')).length, 0, 'update writes nothing into the locked skill');
  assert.equal(skillFolderHash(join(dir, '.agents/skills/nestjs')), computedHash);
  const setup = spawnSync(process.execPath, [join(dir, 'vectora-kit/scripts/setup.mjs')], { cwd: dir, encoding: 'utf8', env: { ...process.env, VECTORA_PROFILE: '' } });
  assert.equal(setup.status, 0, setup.stdout + setup.stderr);
  assert.ok(existsSync(join(dir, '.claude/skills/nestjs/SKILL.md')), 'pinned skill is linked');
  assert.match(readFileSync(join(dir, '.claude/skills/nestjs/SKILL.md'), 'utf8'), /Vendor UI/);
});
