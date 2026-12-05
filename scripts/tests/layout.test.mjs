// The two layouts (ADR 0016): source paths at the root, installed paths under vectora-kit/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findRoot, installedPath, kitPath, rewritePaths, toInstalled } from '../lib/layout.mjs';

const SOURCE = new Set(['templates', 'templates/adr.md', 'workflows', 'workflows/README.md', 'docs/architecture.md', 'scripts', 'scripts/gates.mjs']);
const opts = { isSourcePath: (p) => SOURCE.has(p) };
const text = (path, s) => toInstalled(path, Buffer.from(s), opts).toString();

test('layout: framework folders and framework documents move under vectora-kit/, the rest stays', () => {
  assert.equal(installedPath('templates/adr.md'), 'vectora-kit/templates/adr.md');
  assert.equal(installedPath('docs/framework/adr/0001-x.md'), 'vectora-kit/docs/framework/adr/0001-x.md');
  assert.equal(installedPath('docs/adr/README.md'), 'docs/adr/README.md');
  assert.equal(installedPath('.agents/skills/x/SKILL.md'), '.agents/skills/x/SKILL.md');
  assert.equal(installedPath('policies/quality-gates.json'), 'policies/quality-gates.json');
  assert.equal(installedPath('templatesX/a.md'), 'templatesX/a.md');
});

test('layout: relative links are recomputed for the new places of both ends', () => {
  assert.equal(text('.agents/skills/x/SKILL.md', '[t](../../../templates/adr.md#top)'), '[t](../../../vectora-kit/templates/adr.md#top)');
  assert.equal(text('templates/adr.md', '[b](../policies/x.md) [w](../workflows/README.md)'), '[b](../../policies/x.md) [w](../workflows/README.md)');
  assert.equal(text('docs/architecture.md', '[g](glossary.md) [a](adr/README.md)'), '[g](../../docs/glossary.md) [a](../../docs/adr/README.md)');
  assert.equal(text('AGENTS.md', '[x](https://example.com/templates/a.md) [y](#templates)'), '[x](https://example.com/templates/a.md) [y](#templates)');
  // a link whose text repeats its target shows the new target; other texts stay
  assert.equal(text('.agents/skills/x/SKILL.md', '[../../../templates/adr.md](../../../templates/adr.md)'), '[../../../vectora-kit/templates/adr.md](../../../vectora-kit/templates/adr.md)');
  assert.equal(text('AGENTS.md', '[docs/architecture.md](docs/architecture.md#layout)'), '[vectora-kit/docs/architecture.md](vectora-kit/docs/architecture.md#layout)');
  assert.equal(text('.agents/skills/x/SKILL.md', '![d](../../../templates/adr.md)'), '![d](../../../vectora-kit/templates/adr.md)');
});

test('layout: root-relative paths to framework files are rewritten, look-alikes are not', () => {
  assert.equal(rewritePaths('see `templates/adr.md`.', opts.isSourcePath), 'see `vectora-kit/templates/adr.md`.');
  assert.equal(rewritePaths('ends with templates/adr.md.', opts.isSourcePath), 'ends with vectora-kit/templates/adr.md.');
  assert.equal(rewritePaths('"node scripts/gates.mjs --stage pre-merge"', opts.isSourcePath), '"node vectora-kit/scripts/gates.mjs --stage pre-merge"');
  assert.equal(rewritePaths('`workflows/`', opts.isSourcePath), '`vectora-kit/workflows/`');
  assert.equal(rewritePaths('.agents/skills/x/scripts/run.mjs', opts.isSourcePath), '.agents/skills/x/scripts/run.mjs', 'a nested folder of the same name');
  assert.equal(rewritePaths('templates/missing.md', opts.isSourcePath), 'templates/missing.md', 'not a framework file');
  assert.equal(rewritePaths('vectora-kit/templates/adr.md', opts.isSourcePath), 'vectora-kit/templates/adr.md', 'already installed');
  assert.equal(rewritePaths('the templates of a product', opts.isSourcePath), 'the templates of a product');
});

test('layout: decision records keep their wording, third-party and binary files are untouched', () => {
  assert.equal(text('docs/framework/adr/0016-x.md', '`templates/adr.md` [t](../../../templates/adr.md) [p](../../../policies/x.md)'), '`templates/adr.md` [t](../../../templates/adr.md) [p](../../../../policies/x.md)');
  const skip = (p) => p.startsWith('.agents/skills/vendor/');
  const buf = Buffer.from('`templates/adr.md`');
  assert.equal(toInstalled('.agents/skills/vendor/SKILL.md', buf, { ...opts, skip }), buf);
  assert.equal(toInstalled('scripts/gates.mjs', buf, opts), buf, 'code is not rewritten');
});

test('layout: findRoot and kitPath work in the source and in an installed project', (t) => {
  const base = mkdtempSync(join(tmpdir(), 'vectora-layout-'));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const source = join(base, 'source');
  mkdirSync(join(source, 'scripts'), { recursive: true });
  mkdirSync(join(source, 'vectora-kit'), { recursive: true });
  writeFileSync(join(source, 'vectora-kit', 'manifest.json'), '{}');
  assert.equal(findRoot(join(source, 'scripts')), source);
  assert.equal(kitPath(source, 'templates/adr.md'), 'templates/adr.md');
  const project = join(base, 'project');
  mkdirSync(join(project, 'vectora-kit', 'scripts'), { recursive: true });
  assert.equal(findRoot(join(project, 'vectora-kit', 'scripts')), project);
  assert.equal(kitPath(project, 'templates/adr.md'), 'vectora-kit/templates/adr.md');
  // A source checkout in a folder named vectora-kit is still recognized by its manifest.
  const named = join(base, 'vectora-kit');
  mkdirSync(join(named, 'scripts'), { recursive: true });
  mkdirSync(join(named, 'vectora-kit'), { recursive: true });
  writeFileSync(join(named, 'vectora-kit', 'manifest.json'), '{}');
  assert.equal(findRoot(join(named, 'scripts')), named);
});
