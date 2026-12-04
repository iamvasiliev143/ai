// Installer tests: init into empty and existing projects (then the framework checks run inside the target),
// three-way update behaviour, stack detection and runtime adapters.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { detectStack, guessProject, hash, init, migrateRetiredAgents, PROJECT_SEEDS, status, update, VERSION } from '../../bin/vectora-kit.mjs';
import { successorOf } from '../lib/org.mjs';
import { parseYaml } from '../lib/yaml.mjs';
import { ciWorkflow } from '../lib/ci-workflow.mjs';
import { projectContext } from '../lib/runtimes.mjs';
import { renderTaskCard } from '../../runtime/task-planner.mjs';

const tmp = (t, name) => {
  const base = mkdtempSync(join(tmpdir(), 'vectora-'));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const dir = join(base, name);
  mkdirSync(dir, { recursive: true });
  return dir;
};
const run = (dir, script, ...args) => spawnSync(process.execPath, [join(dir, script), ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, VECTORA_PROFILE: '', AI_ORG_PROFILE: '' } });
const write = (dir, path, text) => {
  mkdirSync(join(dir, path, '..'), { recursive: true });
  writeFileSync(join(dir, path), text);
};

test('yaml: nested maps, lists, inline lists, scalars, comments', () => {
  const y = parseYaml('a:\n  b: 1 # c\n  list:\n    - x\n    - "y # z"\n  inline: [p, q]\nflag: true\nnone: ~\n');
  assert.deepEqual(y, { a: { b: 1, list: ['x', 'y # z'], inline: ['p', 'q'] }, flag: true, none: null });
  assert.throws(() => parseYaml('a:\n  - x\n  b: 1\n'), /map entry inside a list/);
});

test('the installer runs when started through a link, as pnpm dlx and npx do', (t) => {
  const base = mkdtempSync(join(tmpdir(), 'vectora-link-'));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const linked = join(base, 'bin');
  symlinkSync(join(import.meta.dirname, '..', '..', 'bin'), linked, 'junction');
  const r = spawnSync(process.execPath, [join(linked, 'vectora-kit.mjs'), '--version'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), VERSION);
});

const TEMPLATE = readFileSync(join(import.meta.dirname, '..', '..', '.github', 'workflows', 'ai-checks.yml'));

test('ai-checks workflow: an npm project without a lockfile gets the template unchanged', (t) => {
  const dir = tmp(t, 'plain');
  write(dir, 'package.json', '{}');
  assert.equal(ciWorkflow(dir, TEMPLATE).toString(), TEMPLATE.toString().replace(/\r\n/g, '\n'));
});

test('ai-checks workflow: package manager setup, cache, install and Node version file', (t) => {
  const pnpm = tmp(t, 'pnpm');
  write(pnpm, 'package.json', JSON.stringify({ packageManager: 'pnpm@12.25.1', devEngines: { packageManager: { name: 'pnpm', onFail: 'error' } } }));
  write(pnpm, 'pnpm-lock.yaml', '');
  write(pnpm, '.nvmrc', '26\n');
  const p = ciWorkflow(pnpm, TEMPLATE).toString();
  assert.match(p, /- uses: pnpm\/action-setup@[0-9a-f]{40} # v\d+\.\d+\.\d+\n {6}- uses: actions\/setup-node@/);
  assert.doesNotMatch(p, /version: latest/, 'pnpm version comes from packageManager');
  assert.match(p, /node-version-file: \.nvmrc\n {10}cache: pnpm/);
  assert.match(p, /run: pnpm install --frozen-lockfile\n[\s\S]*run: pnpm run setup:ai\n[\s\S]*run: pnpm run check\n$/);
  assert.doesNotMatch(p, /\bnpm (run|ci)/);

  const yarn = tmp(t, 'yarn');
  write(yarn, 'package.json', JSON.stringify({ packageManager: 'yarn@4.5.0' }));
  write(yarn, 'yarn.lock', '');
  write(yarn, '.yarnrc.yml', '');
  const y = ciWorkflow(yarn, TEMPLATE).toString();
  assert.match(y, /working-directory: \$\{\{ runner\.temp \}\}\n {8}run: npm install --global corepack && corepack enable/);
  assert.match(y, /run: yarn install --immutable\n[\s\S]*run: yarn run check\n$/);

  const bun = tmp(t, 'bun');
  write(bun, 'package.json', '{}');
  write(bun, 'bun.lock', '');
  const b = ciWorkflow(bun, TEMPLATE).toString();
  assert.match(b, /- uses: oven-sh\/setup-bun@[0-9a-f]{40} # v\d+\.\d+\.\d+\n/);
  assert.doesNotMatch(b, /cache:/, 'setup-node has no bun cache');
  assert.match(b, /run: bun install --frozen-lockfile\n[\s\S]*run: bun run check\n$/);

  const npmLocked = tmp(t, 'npm-locked');
  write(npmLocked, 'package.json', '{}');
  write(npmLocked, 'package-lock.json', '{}');
  assert.match(ciWorkflow(npmLocked, TEMPLATE).toString(), /cache: npm\n {6}- name: Install dependencies\n {8}run: npm ci\n/);
});

test('ai-checks workflow: a digest-pinned setup-node keeps its version comment', (t) => {
  const dir = tmp(t, 'pinned');
  write(dir, 'package.json', '{}');
  write(dir, 'package-lock.json', '{}');
  const ref = 'actions/setup-node@0123456789abcdef0123456789abcdef01234567 # v7.2.0';
  const template = Buffer.from(TEMPLATE.toString().replace(/actions\/setup-node@.*/, ref));
  assert.ok(ciWorkflow(dir, template).toString().includes(`- uses: ${ref}\n`));
});

test('init into a pnpm project: workflow, hints and generated rules use pnpm', (t) => {
  const dir = tmp(t, 'pnpm-app');
  write(dir, 'package.json', JSON.stringify({ name: 'pnpm-app', packageManager: 'pnpm@12.25.1' }));
  write(dir, 'pnpm-lock.yaml', '');
  init(dir, { runtimes: ['claude', 'cursor'] });
  assert.match(readFileSync(join(dir, '.github/workflows/ai-checks.yml'), 'utf8'), /run: pnpm run check\n$/);
  assert.equal(run(dir, 'scripts/setup.mjs').status, 0);
  const rule = readFileSync(join(dir, '.cursor/rules/vectora-kit.mdc'), 'utf8');
  assert.match(rule, /`pnpm run org start "<task>"`/);
  assert.doesNotMatch(rule.replace(/<!-- Generated by[^>]*-->/, ''), /`npm run/, 'commands in the rule and preamble use pnpm');
  assert.match(rule, /`pnpm run brain query "<topic>"`/);
  assert.match(readFileSync(join(dir, '.claude/agents/software-engineer.md'), 'utf8'), /`pnpm run brain query/);
  const brain = run(dir, 'scripts/brain.mjs');
  assert.match(brain.stderr, /Usage: pnpm run brain <query\|new\|check\|stats>/);
});

test('hints in project context and task cards follow the package manager', () => {
  assert.match(projectContext({ project: { name: 'x' }, quality: { strict: true } }, 'pnpm'), /`pnpm run gates --strict`/);
  assert.match(projectContext({ project: { name: 'x' }, quality: { strict: true } }), /`npm run gates -- --strict`/);
  const card = renderTaskCard({ workflow: 'w', request: 'r' }, { n: 1, action: 'a', output: 'o', assignees: [{ assignee: 'x' }] }, 'bun');
  assert.match(card, /## Checks\n- bun run check\n/);
});

test('stack detection and project guess', (t) => {
  const dir = tmp(t, 'shop');
  write(dir, 'package.json', JSON.stringify({ dependencies: { '@angular/core': '1', '@nestjs/core': '1', pg: '1' } }));
  write(dir, 'Dockerfile', 'FROM node');
  const stack = detectStack(dir);
  assert.deepEqual(stack, { frontend: ['angular'], backend: ['nestjs'], database: ['postgres'], infrastructure: ['docker'] });
  assert.deepEqual(guessProject(stack), { type: 'web-app', profile: 'web-product' });
});

test('projects get no MCP servers, whatever the framework repository itself connects (ADR 0006, ADR 0011)', (t) => {
  const dir = tmp(t, 'mcp-seeds');
  init(dir, { profile: 'core' });
  assert.deepEqual(JSON.parse(readFileSync(join(dir, '.mcp.json'), 'utf8')).mcpServers, {});
  assert.equal(readFileSync(join(dir, '.codex', 'config.toml'), 'utf8'), PROJECT_SEEDS['.codex/config.toml']);
  assert.doesNotMatch(readFileSync(join(dir, '.codex', 'config.toml'), 'utf8'), /mcp_servers/);
  const settings = JSON.parse(readFileSync(join(dir, '.claude', 'settings.json'), 'utf8'));
  assert.equal(settings.enabledMcpjsonServers, undefined, 'only deny rules are merged into projects');
});

test('detectStack: SvelteKit counts as Svelte', (t) => {
  const dir = tmp(t, 'sveltekit');
  write(dir, 'package.json', JSON.stringify({ dependencies: { '@sveltejs/kit': '1' } }));
  assert.deepEqual(detectStack(dir), { frontend: ['svelte'] });
});

test('init seeds the official MCP servers of the detected frameworks; --no-mcp keeps them empty (ADR 0014)', (t) => {
  const dir = tmp(t, 'mcp-stack');
  write(dir, 'package.json', JSON.stringify({ dependencies: { '@angular/core': '1', next: '1' } }));
  write(dir, 'pubspec.yaml', 'name: app\n');
  init(dir, { profile: 'core' });
  const servers = JSON.parse(readFileSync(join(dir, '.mcp.json'), 'utf8')).mcpServers;
  assert.deepEqual(Object.keys(servers), ['angular-cli', 'next-devtools'], 'no server for mobile stacks');
  assert.deepEqual(servers['angular-cli'].args, ['--no', 'ng', 'mcp', '--read-only'], 'the project CLI, never downloaded; read-only tools');
  assert.match(servers['next-devtools'].args.join(' '), /next-devtools-mcp@\d+\.\d+\.\d+$/, 'pinned version');
  const toml = readFileSync(join(dir, '.codex', 'config.toml'), 'utf8');
  for (const name of Object.keys(servers)) assert.match(toml, new RegExp(`^\\[mcp_servers\\.${name}\\]$`, 'm'));
  const settings = JSON.parse(readFileSync(join(dir, '.claude', 'settings.json'), 'utf8'));
  assert.equal(settings.enabledMcpjsonServers, undefined, 'Claude Code asks before it starts each server');
  assert.deepEqual(servers['next-devtools'].env, { NEXT_TELEMETRY_DISABLED: '1' }, 'Next.js telemetry off');
  assert.match(toml, /^env = \{ NEXT_TELEMETRY_DISABLED = "1" \}$/m);

  const svelte = tmp(t, 'mcp-svelte');
  write(svelte, 'package.json', JSON.stringify({ dependencies: { '@sveltejs/kit': '1', next: '1' } }));
  init(svelte, { profile: 'core' });
  const mcp = JSON.parse(readFileSync(join(svelte, '.mcp.json'), 'utf8'));
  assert.deepEqual(Object.keys(mcp.mcpServers), ['next-devtools'], 'the remote Svelte server is not enabled');
  assert.equal(mcp.$disabled.svelte.url, 'https://mcp.svelte.dev/mcp');
  assert.match(mcp.$disabled.svelte.$why, /component source code/);
  const svelteToml = readFileSync(join(svelte, '.codex', 'config.toml'), 'utf8');
  assert.doesNotMatch(svelteToml, /^\[mcp_servers\.svelte\]/m, 'commented out for Codex');
  assert.match(svelteToml, /^# \[mcp_servers\.svelte\]$/m);

  const off = tmp(t, 'mcp-off');
  write(off, 'package.json', JSON.stringify({ dependencies: { '@angular/core': '1' } }));
  init(off, { profile: 'core', mcp: false });
  assert.deepEqual(JSON.parse(readFileSync(join(off, '.mcp.json'), 'utf8')).mcpServers, {});
  assert.equal(readFileSync(join(off, '.codex', 'config.toml'), 'utf8'), PROJECT_SEEDS['.codex/config.toml']);
});

test('init into an empty directory: everything installed and all framework checks pass inside it', (t) => {
  const dir = tmp(t, 'empty');
  const r = init(dir, { runtimes: ['claude', 'cursor', 'opencode'] });
  assert.ok(r.ops.length > 400);
  assert.equal(JSON.parse(readFileSync(join(dir, 'vectora-kit/lock.json'), 'utf8')).version, VERSION);
  assert.equal(run(dir, 'scripts/setup.mjs').status, 0);
  assert.ok(existsSync(join(dir, '.cursor/rules/vectora-kit.mdc')));
  assert.ok(existsSync(join(dir, '.opencode/agent/code-reviewer.md')));
  assert.match(readFileSync(join(dir, '.opencode/agent/code-reviewer.md'), 'utf8'), /mode: subagent[\s\S]*write: false/);
  assert.equal(existsSync(join(dir, '.codex/agents')), false, 'codex not enabled');
  for (const s of ['.agents/skills/documentation/scripts/check-links.mjs', 'scripts/validate-framework.mjs', 'scripts/catalog.mjs']) {
    const c = run(dir, s, ...(s.endsWith('catalog.mjs') ? ['--check'] : []));
    assert.equal(c.status, 0, `${s}: ${c.stdout}${c.stderr}`);
  }
  assert.equal(run(dir, 'scripts/sync-agents.mjs', '--check').status, 0);
  assert.equal(run(dir, 'scripts/brain.mjs', 'check').status, 0);
  assert.equal(run(dir, 'scripts/evals.mjs').status, 0);
});

test('init into an existing project keeps the project\'s files and adds blocks', (t) => {
  const dir = tmp(t, 'nest-shop');
  write(dir, 'package.json', JSON.stringify({ name: 'nest-shop', scripts: { check: 'tsc', test: 'jest' }, dependencies: { '@nestjs/core': '1' } }, null, 2));
  write(dir, 'AGENTS.md', '# Agents\n\nUse pnpm.\n');
  write(dir, 'docs/README.md', '# Docs\n\n- [API](api.md)\n');
  write(dir, 'docs/api.md', '# API\n');
  write(dir, '.gitignore', 'dist/\n');
  write(dir, '.claude/agents/my-agent.md', '---\nname: my-agent\ndescription: mine\n---\nmine\n');
  write(dir, 'workflows/README.md', '# Our workflows\n');
  init(dir, {});
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.check, 'tsc');
  assert.equal(pkg.scripts.test, 'jest');
  assert.equal(pkg.scripts['vectora:check'], 'node scripts/gates.mjs --stage pre-merge');
  const agents = readFileSync(join(dir, 'AGENTS.md'), 'utf8');
  assert.match(agents, /^# Agents\n\nUse pnpm\./);
  assert.match(agents, /<!-- vectora-kit:start[\s\S]*### Invariants[\s\S]*<!-- vectora-kit:end -->/);
  assert.match(readFileSync(join(dir, 'docs/README.md'), 'utf8'), /\[API\]\(api\.md\)[\s\S]*vectora-kit:start/);
  assert.match(readFileSync(join(dir, '.gitignore'), 'utf8'), /^dist\/\n[\s\S]*# vectora-kit:start/);
  assert.equal(readFileSync(join(dir, 'workflows/README.md'), 'utf8'), '# Our workflows\n', 'existing file kept');
  assert.ok(existsSync(join(dir, 'workflows/README.md.vectora-new')), 'framework version written next to it');
  assert.equal(readFileSync(join(dir, 'CLAUDE.md'), 'utf8'), '@AGENTS.md\n');
  assert.match(readFileSync(join(dir, 'vectora-kit.yml'), 'utf8'), /nestjs/);
  assert.equal(run(dir, 'scripts/setup.mjs').status, 0);
  assert.equal(readFileSync(join(dir, '.claude/agents/my-agent.md'), 'utf8'), '---\nname: my-agent\ndescription: mine\n---\nmine\n', 'user agent untouched');
  assert.ok(existsSync(join(dir, '.claude/agents/backend-engineer.md')), 'stack-based agent activated');
  assert.throws(() => init(dir, {}), /already installed/);
});

test('update: unchanged files refresh, changed files are kept, conflicts get .vectora-new, removals respected', (t) => {
  const dir = tmp(t, 'proj');
  init(dir, {});
  const lockFile = join(dir, 'vectora-kit/lock.json');
  const lock = JSON.parse(readFileSync(lockFile, 'utf8'));
  const OLD = '# old framework version\n';
  // A: installed old version, untouched → must be replaced.
  write(dir, 'standards/naming.md', OLD);
  lock.files['standards/naming.md'] = hash(Buffer.from(OLD));
  // B: user changed a file whose framework version did not change → kept, no .vectora-new.
  write(dir, 'standards/testing.md', '# our testing rules\n');
  // C: installed old version and the user changed it → conflict.
  write(dir, 'standards/logging.md', '# our logging rules\n');
  lock.files['standards/logging.md'] = hash(Buffer.from(OLD));
  // D: user deleted a framework file → stays deleted.
  rmSync(join(dir, 'standards/tracing.md'));
  // E: a file removed from the framework, untouched by the user → deleted.
  write(dir, 'standards/obsolete.md', OLD);
  lock.files['standards/obsolete.md'] = hash(Buffer.from(OLD));
  lock.version = '0.9.0';
  writeFileSync(lockFile, JSON.stringify(lock));

  const r = update(dir, {});
  assert.equal(r.from, '0.9.0');
  assert.notEqual(readFileSync(join(dir, 'standards/naming.md'), 'utf8'), OLD);
  assert.equal(readFileSync(join(dir, 'standards/testing.md'), 'utf8'), '# our testing rules\n');
  assert.equal(existsSync(join(dir, 'standards/testing.md.vectora-new')), false);
  assert.equal(readFileSync(join(dir, 'standards/logging.md'), 'utf8'), '# our logging rules\n');
  assert.ok(existsSync(join(dir, 'standards/logging.md.vectora-new')));
  assert.equal(existsSync(join(dir, 'standards/tracing.md')), false);
  assert.equal(existsSync(join(dir, 'standards/obsolete.md')), false);
  assert.ok(r.log.some((l) => l.startsWith('conflict: standards/logging.md')));

  const s = status(dir);
  assert.equal(s.version, VERSION);
  assert.ok(s.modified.includes('standards/testing.md'));
  assert.ok(s.missing.includes('standards/tracing.md'));
  assert.ok(s.conflicts.includes('standards/logging.md.vectora-new'));
});

test('update renames merged agents in vectora-kit.yml agents.extra and leaves the rest of the file alone', (t) => {
  const dir = tmp(t, 'retired');
  init(dir, { profile: 'core' });
  const yml = join(dir, 'vectora-kit.yml');
  const before = readFileSync(yml, 'utf8').replace(/^\s*extra:.*$/m, '  extra:\n    - tech-lead # leads the API work\n    - frontend-engineer\n    - "rag-engineer"');
  writeFileSync(yml, `${before}\n# owner note: keep tech-lead in mind\n`);
  const r = update(dir);
  const after = readFileSync(yml, 'utf8');
  assert.deepEqual(parseYaml(after).agents.extra, ['software-architect', 'frontend-engineer', 'ai-engineer']);
  assert.match(after, /- software-architect # leads the API work/);
  assert.match(after, /# owner note: keep tech-lead in mind/, 'comments outside agents.extra are untouched');
  assert.ok(r.log.some((l) => l.includes('"tech-lead" → "software-architect"')));
  assert.equal(update(dir).ops.some((o) => o.path === 'vectora-kit.yml'), false, 'a second update changes nothing');

  writeFileSync(yml, readFileSync(yml, 'utf8').replace(/ {2}extra:\n( {4}- .*\n)+/, '  extra: [knowledge-curator, sre]\n'));
  update(dir);
  assert.deepEqual(parseYaml(readFileSync(yml, 'utf8')).agents.extra, ['context-engineer', 'sre']);
});

test('agent migration: column-0 comments, CRLF, commented flow lists and inherited keys', (t) => {
  const dir = tmp(t, 'yaml-edges');
  const f = join(dir, 'vectora-kit.yml');
  // a comment at column 0 inside agents: does not end the block
  writeFileSync(f, 'agents:\n  profile: core\n# project note\n  extra:\n    - tech-lead\n');
  assert.match(migrateRetiredAgents(f), /- software-architect/);
  // CRLF files keep CRLF on every line
  writeFileSync(f, 'agents:\r\n  profile: core\r\n  extra: [pr-reviewer]\r\nmemory:\r\n  enabled: true\r\n');
  const crlf = migrateRetiredAgents(f);
  assert.equal(crlf, 'agents:\r\n  profile: core\r\n  extra: [code-reviewer]\r\nmemory:\r\n  enabled: true\r\n');
  // a flow list followed by a comment with brackets
  writeFileSync(f, 'agents:\n  extra: [tech-lead] # keep [x]\n');
  assert.equal(migrateRetiredAgents(f), 'agents:\n  extra: [software-architect] # keep [x]\n');
  // names of Object.prototype members are not agents and are left alone
  writeFileSync(f, 'agents:\n  extra: [constructor, toString, pr-reviewer]\n');
  assert.equal(migrateRetiredAgents(f), 'agents:\n  extra: [constructor, toString, code-reviewer]\n');
  // nothing to migrate → no write
  writeFileSync(f, 'agents:\n  extra: [sre]\n');
  assert.equal(migrateRetiredAgents(f), null);
});

test('successorOf ignores inherited keys and stops on cycles', () => {
  const c = { retiredAgents: { a: 'b', b: 'a', x: 'y' } };
  assert.equal(successorOf(c, 'constructor'), 'constructor');
  assert.equal(successorOf(c, 'x'), 'y');
  assert.equal(typeof successorOf(c, 'a'), 'string');
});

test('update keeps project-owned seed files and the project part of AGENTS.md', (t) => {
  const dir = tmp(t, 'proj');
  init(dir, {});
  const agents = readFileSync(join(dir, 'AGENTS.md'), 'utf8').replace('<Project name>', 'Qorvanta');
  writeFileSync(join(dir, 'AGENTS.md'), agents.replace(/(<!-- vectora-kit:start[^>]*-->)[\s\S]*?(<!-- vectora-kit:end -->)/, '$1\nstale block\n$2'));
  writeFileSync(join(dir, 'vectora-kit.yml'), 'version: 1\nproject:\n  name: qorvanta\n');
  update(dir, {});
  const after = readFileSync(join(dir, 'AGENTS.md'), 'utf8');
  assert.match(after, /^# Qorvanta/);
  assert.doesNotMatch(after, /stale block/);
  assert.match(after, /### Invariants/);
  assert.equal(readFileSync(join(dir, 'vectora-kit.yml'), 'utf8'), 'version: 1\nproject:\n  name: qorvanta\n');
});

test('update renames a pre-3.0 installation: config, lock, markers, pending merges, scripts and rule files', (t) => {
  const dir = tmp(t, 'legacy');
  write(dir, 'package.json', JSON.stringify({ name: 'legacy', scripts: { check: 'tsc' } }, null, 2));
  init(dir, { runtimes: ['claude', 'cursor'] });
  assert.equal(run(dir, 'scripts/setup.mjs').status, 0);
  // Turn the fresh install into what Vectora Kit 2.x wrote.
  const lock = JSON.parse(readFileSync(join(dir, 'vectora-kit/lock.json'), 'utf8'));
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  pkg.scripts['aios:check'] = pkg.scripts['vectora:check'];
  delete pkg.scripts['vectora:check'];
  lock.scripts['aios:check'] = lock.scripts['vectora:check'];
  delete lock.scripts['vectora:check'];
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2));
  write(dir, '.aios/lock.json', JSON.stringify(lock));
  rmSync(join(dir, 'vectora-kit'), { recursive: true });
  writeFileSync(join(dir, '.aios.yml'), readFileSync(join(dir, 'vectora-kit.yml')));
  rmSync(join(dir, 'vectora-kit.yml'));
  for (const file of ['AGENTS.md', 'docs/README.md', '.gitignore']) writeFileSync(join(dir, file), readFileSync(join(dir, file), 'utf8').replaceAll('vectora-kit:', 'aios:'));
  write(dir, 'standards/naming.md.aios-new', '# pending merge\n');
  const rule = readFileSync(join(dir, '.cursor/rules/vectora-kit.mdc'));
  rmSync(join(dir, '.cursor/rules/vectora-kit.mdc'));
  writeFileSync(join(dir, '.cursor/rules/aios.mdc'), rule);
  assert.equal(status(dir).installed, true, 'the old lock is still recognized');
  assert.ok(status(dir).conflicts.includes('standards/naming.md.aios-new'));

  const r = update(dir, {});
  assert.ok(r.log.includes('renamed: .aios.yml → vectora-kit.yml'));
  assert.ok(existsSync(join(dir, 'vectora-kit.yml')));
  assert.equal(existsSync(join(dir, '.aios.yml')), false);
  assert.ok(existsSync(join(dir, 'vectora-kit/lock.json')));
  assert.equal(existsSync(join(dir, '.aios')), false, 'the old lock folder is removed');
  for (const file of ['AGENTS.md', 'docs/README.md', '.gitignore']) {
    const text = readFileSync(join(dir, file), 'utf8');
    assert.doesNotMatch(text, /aios:/, file);
    assert.equal(text.match(/vectora-kit:start/g).length, 1, `${file}: one block`);
  }
  assert.equal(readFileSync(join(dir, 'standards/naming.md.vectora-new'), 'utf8'), '# pending merge\n');
  assert.equal(existsSync(join(dir, 'standards/naming.md.aios-new')), false);
  const scripts = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).scripts;
  assert.equal(scripts['aios:check'], undefined);
  assert.equal(scripts['vectora:check'], 'node scripts/gates.mjs --stage pre-merge');
  assert.equal(scripts.check, 'tsc');
  assert.equal(run(dir, 'scripts/setup.mjs').status, 0);
  assert.equal(existsSync(join(dir, '.cursor/rules/aios.mdc')), false, 'the old generated rule file is removed');
  assert.ok(existsSync(join(dir, '.cursor/rules/vectora-kit.mdc')));
  assert.equal(update(dir, {}).log.some((l) => l.startsWith('renamed')), false, 'a second update renames nothing');
});

test('pre-3.0 names are still read: .aios.yml and AI_ORG_PROFILE, with a warning', (t) => {
  const dir = tmp(t, 'legacy-read');
  init(dir, { profile: 'core' });
  writeFileSync(join(dir, '.aios.yml'), readFileSync(join(dir, 'vectora-kit.yml'), 'utf8').replace('profile: core', 'profile: full'));
  rmSync(join(dir, 'vectora-kit.yml'));
  const r = spawnSync(process.execPath, [join(dir, 'scripts/sync-agents.mjs'), '--check'], { cwd: dir, encoding: 'utf8', env: { ...process.env, VECTORA_PROFILE: '', AI_ORG_PROFILE: '' } });
  assert.match(r.stderr, /.aios.yml is the pre-3.0 name of vectora-kit.yml/);
  const e = spawnSync(process.execPath, [join(dir, 'scripts/sync-agents.mjs'), '--check'], { cwd: dir, encoding: 'utf8', env: { ...process.env, VECTORA_PROFILE: '', AI_ORG_PROFILE: 'core' } });
  assert.match(e.stderr, /AI_ORG_PROFILE is the pre-3.0 name of VECTORA_PROFILE/);
});
