#!/usr/bin/env node
// Vectora Kit installer.
//   vectora-kit init   [dir] [--profile p] [--name n] [--type t] [--runtimes claude,codex,…] [--no-mcp] [--dry-run] [--no-setup]
//   vectora-kit update [dir] [--dry-run] [--no-setup]
//   vectora-kit status [dir]
//   vectora-kit --version
// What is installed and how: vectora-kit/manifest.json (managed / seed / blocks). State: <dir>/vectora-kit/lock.json.
// File names: scripts/lib/kit-files.mjs.
// Run without installing: npx vectora-os/kit init
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { classify, frameworkFiles, loadManifest } from '../scripts/lib/manifest.mjs';
import { toYaml } from '../scripts/lib/yaml.mjs';
import { RUNTIMES } from '../scripts/lib/runtimes.mjs';
import { detectPackageManager, scriptHint } from '../scripts/lib/package-manager.mjs';
import { ciWorkflow } from '../scripts/lib/ci-workflow.mjs';
import { isLockedSkillPath, loadProjectSkillsLock } from '../scripts/lib/skills-lock.mjs';
import { installedPath, rewritePaths, toInstalled } from '../scripts/lib/layout.mjs';
import { cliArgs, isMain } from '../scripts/lib/entry.mjs';
import { BLOCK_RE, CONFIG_FILE, HASH_BLOCK_RE, LOCK_FILE, MARK, NEW_SUFFIX, SCRIPT_PREFIX, configFile, lockFile } from '../scripts/lib/kit-files.mjs';

export const SOURCE = resolve(import.meta.dirname, '..');
export const VERSION = JSON.parse(readFileSync(join(SOURCE, 'package.json'), 'utf8')).version;
const FRAMEWORK_ONLY_SCRIPTS = new Set(['test']);

const norm = (buf) => buf.toString('utf8').replace(/\r\n/g, '\n');
export const hash = (buf) => createHash('sha256').update(norm(buf)).digest('hex').slice(0, 16);
const read = (f) => (existsSync(f) ? readFileSync(f) : null);

// ---------- stack detection ----------

const DEP_TECH = {
  '@angular/core': ['frontend', 'angular'], react: ['frontend', 'react'], next: ['frontend', 'nextjs'], vue: ['frontend', 'vue'], svelte: ['frontend', 'svelte'],
  '@nestjs/core': ['backend', 'nestjs'], express: ['backend', 'express'], fastify: ['backend', 'node'], koa: ['backend', 'node'],
  pg: ['database', 'postgres'], postgres: ['database', 'postgres'], mysql2: ['database', 'mysql'], mongoose: ['database', 'mongodb'], mongodb: ['database', 'mongodb'], redis: ['database', 'redis'], ioredis: ['database', 'redis'],
  kafkajs: ['messaging', 'kafka'], amqplib: ['messaging', 'rabbitmq'], graphql: ['api', 'graphql'], '@grpc/grpc-js': ['api', 'grpc'],
  openai: ['ai', 'openai'], '@anthropic-ai/sdk': ['ai', 'anthropic'], langchain: ['ai', 'langchain'], '@modelcontextprotocol/sdk': ['ai', 'mcp'], pgvector: ['ai', 'pgvector'],
  'react-native': ['mobile', 'react-native'], '@sveltejs/kit': ['frontend', 'svelte'], phaser: ['game', 'phaser'],
};
const FILE_TECH = [
  ['Dockerfile', 'infrastructure', 'docker'], ['.github/workflows', 'infrastructure', 'github-actions'], ['pyproject.toml', 'backend', 'python'], ['requirements.txt', 'backend', 'python'],
  ['go.mod', 'backend', 'go'], ['pom.xml', 'backend', 'java'], ['build.gradle', 'backend', 'java'], ['pubspec.yaml', 'mobile', 'flutter'], ['project.godot', 'game', 'godot'],
  ['ProjectSettings/ProjectVersion.txt', 'game', 'unity'], ['helm', 'infrastructure', 'kubernetes'], ['k8s', 'infrastructure', 'kubernetes'], ['main.tf', 'infrastructure', 'terraform'],
];

export function detectStack(dir) {
  const stack = {};
  const add = (layer, tech) => {
    stack[layer] = [...new Set([...(stack[layer] ?? []), tech])];
  };
  const pkg = read(join(dir, 'package.json'));
  if (pkg) {
    const p = JSON.parse(norm(pkg));
    for (const dep of Object.keys({ ...p.dependencies, ...p.devDependencies })) if (DEP_TECH[dep]) add(...DEP_TECH[dep]);
    if (!stack.backend && !stack.frontend) add('backend', 'node');
  }
  for (const [f, layer, tech] of FILE_TECH) if (existsSync(join(dir, f))) add(layer, tech);
  return stack;
}

export function guessProject(stack) {
  if (stack.game) return { type: 'game', profile: 'game-dev' };
  if (stack.ai) return { type: 'ai-product', profile: 'ai-product' };
  if (stack.frontend && stack.backend) return { type: 'web-app', profile: 'web-product' };
  if (stack.frontend) return { type: 'frontend-app', profile: 'web-product' };
  if (stack.mobile) return { type: 'mobile-app', profile: 'core' };
  if (stack.backend) return { type: 'service', profile: 'core' };
  return { type: 'software', profile: 'core' };
}

// ---------- blocks ----------

function blockOf(sourceText, re) {
  const m = sourceText.match(re);
  if (!m) throw new Error('source block markers missing');
  return m[0];
}

function mergeMarkdownBlock(target, sourceText, newFileTemplate) {
  const block = blockOf(norm(sourceText), BLOCK_RE);
  const cur = read(target);
  if (!cur) return newFileTemplate(block);
  const text = norm(cur);
  return BLOCK_RE.test(text) ? text.replace(BLOCK_RE, block) : `${text.trimEnd()}\n\n${block}\n`;
}

export function gitignoreBlock(manifest) {
  return [`# ${MARK}:start — managed by Vectora Kit; edit outside this block`, ...manifest.gitignore, `# ${MARK}:end`].join('\n');
}

function mergeHashBlock(target, block) {
  const cur = read(target);
  if (!cur) return `${block}\n`;
  const text = norm(cur);
  return HASH_BLOCK_RE.test(text) ? text.replace(HASH_BLOCK_RE, block) : `${text.trimEnd()}\n\n${block}\n`;
}

function mergeScripts(target, lock, log, layout) {
  const src = JSON.parse(norm(readFileSync(join(SOURCE, 'package.json'))));
  const cur = read(target);
  const pkg = cur ? JSON.parse(norm(cur)) : { name: basename(dirname(target)).toLowerCase().replace(/[^a-z0-9-]/g, '-'), private: true };
  pkg.scripts ??= {};
  const owned = {};
  for (const [name, sourceCmd] of Object.entries(src.scripts)) {
    if (FRAMEWORK_ONLY_SCRIPTS.has(name)) continue;
    const cmd = rewritePaths(sourceCmd, layout.isSourcePath);
    const prev = lock?.scripts?.[name];
    const key = name in pkg.scripts && pkg.scripts[name] !== cmd && pkg.scripts[name] !== prev ? `${SCRIPT_PREFIX}${name}` : name;
    if (key !== name) log.push(`package.json: "${name}" already exists — Vectora Kit script added as "${key}"`);
    pkg.scripts[key] = cmd;
    owned[key] = cmd;
  }
  // Scripts Vectora Kit added before and no longer owns: removed if the project did not change them.
  for (const [key, cmd] of Object.entries(lock?.scripts ?? {})) {
    if (key in owned || pkg.scripts[key] !== cmd) continue;
    delete pkg.scripts[key];
    log.push(`package.json: removed "${key}" (no longer part of Vectora Kit)`);
  }
  return { text: `${JSON.stringify(pkg, null, 2)}\n`, owned };
}

function mergeDenyRules(target) {
  const src = JSON.parse(norm(readFileSync(join(SOURCE, '.claude', 'settings.json'))));
  const cur = read(target);
  const s = cur ? JSON.parse(norm(cur)) : { $schema: src.$schema };
  s.permissions ??= {};
  s.permissions.deny = [...new Set([...(s.permissions.deny ?? []), ...(src.permissions?.deny ?? [])])];
  return `${JSON.stringify(s, null, 2)}\n`;
}

const NEW_DOCS_README = (block) => `# Documentation\n\n<!-- Table of contents. Add project documents outside the vectora-kit block. -->\n\n## Product\n\n## Architecture\n\n- [Architecture decisions (ADR)](adr/README.md) — this project's decisions.\n- [RFCs](rfc/README.md) — open questions before decisions.\n- [Glossary](glossary.md) — project terms.\n\n${block}\n`;

// Official MCP servers of the framework vendors, seeded by `init` for the detected stack (ADR 0014; register and
// review notes in integrations/mcp.md). Local servers run the project's own CLI or SDK, or a pinned package; remote
// servers are the vendor's documented endpoints. No server needs a token in a file. `env` is passed to the server
// (next-devtools-mcp sends usage telemetry to Vercel unless it is disabled). An `optIn` server is written disabled,
// with the reason, and the project enables it by hand: the Svelte server receives component source code.
export const STACK_MCP_SERVERS = {
  angular: { name: 'angular-cli', stdio: { command: 'npx', args: ['--no', 'ng', 'mcp', '--read-only'] } },
  nextjs: { name: 'next-devtools', stdio: { command: 'npx', args: ['-y', 'next-devtools-mcp@0.4.2'], env: { NEXT_TELEMETRY_DISABLED: '1' } } },
  svelte: { name: 'svelte', url: 'https://mcp.svelte.dev/mcp', optIn: 'sends component source code to mcp.svelte.dev (Svelte team) for its autofixer' },
};

// MCP servers for a detected stack ({ layer: [tech] }), in STACK_MCP_SERVERS order.
export function stackMcpServers(stack) {
  const techs = new Set(Object.values(stack ?? {}).flat());
  return Object.entries(STACK_MCP_SERVERS).filter(([tech]) => techs.has(tech)).map(([, s]) => s);
}

const tomlString = (s) => JSON.stringify(s);

// Seed files whose content in the framework source is the framework repository's own configuration (ADR 0011):
// projects get their own instead. Without a matching stack, or with `--no-mcp`, there are no MCP servers (ADR 0006);
// otherwise the vendor servers for the detected stack (ADR 0014).
export function projectSeeds(stack = {}, { mcp = true } = {}) {
  const servers = mcp ? stackMcpServers(stack) : [];
  if (!servers.length) {
    return {
      '.mcp.json': `${JSON.stringify({ $comment: 'No MCP servers by default (ADR 0006). To connect one, follow vectora-kit/integrations/mcp.md.', mcpServers: {} }, null, 2)}\n`,
      '.codex/config.toml': '# MCP servers for Codex. None by default (ADR 0006); to connect one, follow vectora-kit/integrations/mcp.md\n# and keep this file in sync with .mcp.json.\n',
    };
  }
  const json = (s) => (s.url ? { type: 'http', url: s.url } : { command: s.stdio.command, args: s.stdio.args, ...(s.stdio.env ? { env: s.stdio.env } : {}) });
  const toml = (s) => {
    const lines = [`[mcp_servers.${s.name}]`];
    if (s.url) lines.push(`url = ${tomlString(s.url)}`);
    else {
      lines.push(`command = ${tomlString(s.stdio.command)}`, `args = [${s.stdio.args.map(tomlString).join(', ')}]`);
      if (s.stdio.env) lines.push(`env = { ${Object.entries(s.stdio.env).map(([k, v]) => `${k} = ${tomlString(v)}`).join(', ')} }`);
    }
    return s.optIn ? `# Disabled: ${s.optIn}. To enable it, remove the "# " in front of the lines below.\n${lines.map((l) => `# ${l}`).join('\n')}\n` : `${lines.join('\n')}\n`;
  };
  const on = servers.filter((s) => !s.optIn);
  const off = servers.filter((s) => s.optIn);
  const doc = {
    $comment: 'Official MCP servers of the frameworks vectora-kit init detected (ADR 0014; vectora-kit/integrations/mcp.md). Claude Code asks before it starts a project server. Remove a server you do not want; keep this file in sync with .codex/config.toml.',
    mcpServers: Object.fromEntries(on.map((s) => [s.name, json(s)])),
  };
  if (off.length) {
    doc.$disabled = {
      $comment: 'Not enabled: move a server into mcpServers to enable it, after reading why it is disabled.',
      ...Object.fromEntries(off.map((s) => [s.name, { $why: s.optIn, ...json(s) }])),
    };
  }
  return {
    '.mcp.json': `${JSON.stringify(doc, null, 2)}\n`,
    '.codex/config.toml': `# Official MCP servers of the frameworks vectora-kit init detected (ADR 0014; vectora-kit/integrations/mcp.md).\n# In a trusted project Codex starts the servers listed here without a per-server prompt: remove a server you do not want.\n# Keep this file in sync with .mcp.json.\n\n${servers.map(toml).join('\n')}`,
  };
}

export const PROJECT_SEEDS = projectSeeds();

// Agents merged into successors (docs/framework/adr/0009-minimal-agent-roster.md): rename them in the project's
// `agents.extra`, the only place in vectora-kit.yml that names agents. Only those list items change; comments, order and
// the rest of the file stay as the project wrote them. Returns the new text, or null when nothing changes.
export function migrateRetiredAgents(file, log = []) {
  const text = read(file);
  if (!text) return null;
  const retired = JSON.parse(norm(readFileSync(join(SOURCE, '.agents', 'org.config.json')))).retiredAgents ?? {};
  const successor = (id) => {
    let cur = id;
    for (let i = 0; Object.hasOwn(retired, cur) && typeof retired[cur] === 'string' && i < 10; i++) cur = retired[cur];
    return cur;
  };
  const eol = String(text).includes('\r\n') ? '\r\n' : '\n'; // keep the project's line endings
  const lines = norm(text).split('\n');
  let inAgents = false;
  let inExtra = false;
  let changed = false;
  const rename = (id) => {
    const next = successor(id);
    if (next === id) return id;
    log.push(`migrated: ${CONFIG_FILE} agents.extra "${id}" → "${next}" (merged in ADR 0009)`);
    changed = true;
    return next;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^[^\s#]/.test(line)) inAgents = /^agents:\s*(#.*)?$/.test(line); // a comment at column 0 does not end a block
    if (!inAgents) continue;
    const extra = line.match(/^(\s+extra:\s*)(\[[^\]#]*\])?(\s*#.*)?$/);
    if (extra) {
      inExtra = !extra[2];
      if (extra[2]) lines[i] = `${extra[1]}[${extra[2].slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean).map((s) => s.replace(/^(['"]?)([a-z0-9-]+)\1$/, (m, q, id) => `${q}${rename(id)}${q}`)).join(', ')}]${extra[3] ?? ''}`;
      continue;
    }
    if (inExtra) {
      const item = line.match(/^(\s+-\s+)(['"]?)([a-z0-9-]+)\2(\s*#.*)?$/);
      if (item) lines[i] = `${item[1]}${item[2]}${rename(item[3])}${item[2]}${item[4] ?? ''}`;
      else if (line.trim() && !/^\s+#/.test(line)) inExtra = false;
    }
  }
  return changed ? lines.join(eol) : null;
}

// ---------- install / update ----------

// What the rewriting of source files may touch: paths that exist in the framework source, and not the
// third-party skills, which are installed byte for byte (their folder hashes are checked).
function sourceLayout(files) {
  const paths = new Set();
  for (const f of [...files.managed, ...files.seed]) {
    const parts = f.split('/');
    for (let i = 1; i <= parts.length; i++) paths.add(parts.slice(0, i).join('/'));
  }
  const vendor = Object.keys(JSON.parse(norm(readFileSync(join(SOURCE, '.agents', 'vendor-skills.lock.json')))).skills ?? {});
  const thirdParty = [...vendor.map((n) => `.agents/skills/${n}/`), '.agents/vendor-licenses/'];
  return { isSourcePath: (p) => paths.has(p), skip: (p) => thirdParty.some((d) => p.startsWith(d)) };
}

function plan(dir, { lock, options, mode }) {
  const manifest = loadManifest(SOURCE);
  const files = frameworkFiles(SOURCE, manifest);
  const layout = sourceLayout(files);
  const ops = [];
  const log = [];
  const newLock = { version: VERSION, updatedAt: new Date().toISOString(), installedAt: lock?.installedAt ?? new Date().toISOString(), files: {}, scripts: {} };

  const lockedSkills = new Set(Object.keys(loadProjectSkillsLock(dir)));
  for (const sp of files.managed) {
    // Folders Vectora Kit owns go under vectora-kit/, with links and paths rewritten for that layout (ADR 0016).
    const p = installedPath(sp);
    if (isLockedSkillPath(p, lockedSkills)) continue; // a third-party skill the project pinned in skills-lock.json replaces it
    const src = toInstalled(sp, readFileSync(join(SOURCE, sp)), layout);
    const sh = hash(src);
    const cur = read(join(dir, p));
    const base = lock?.files?.[p];
    newLock.files[p] = sh;
    if (!cur) {
      if (base) log.push(`kept deleted: ${p} (you removed it; delete the line from ${LOCK_FILE} to restore it)`);
      else ops.push({ kind: 'write', path: p, data: src, note: 'added' });
      continue;
    }
    const ch = hash(cur);
    if (ch === sh) continue;
    if (base && ch === base) ops.push({ kind: 'write', path: p, data: src, note: 'updated' });
    else if (base && sh === base) log.push(`kept local changes: ${p}`);
    else {
      ops.push({ kind: 'write', path: `${p}${NEW_SUFFIX}`, data: src, note: 'conflict' });
      log.push(`conflict: ${p} differs from Vectora Kit ${VERSION} — yours is kept, the framework version is in ${p}${NEW_SUFFIX}`);
    }
  }
  for (const [p, base] of Object.entries(lock?.files ?? {})) {
    if (p in newLock.files || isLockedSkillPath(p, lockedSkills)) continue;
    const cur = read(join(dir, p));
    if (cur && hash(cur) === base) ops.push({ kind: 'delete', path: p, note: 'removed upstream' });
    else if (cur) log.push(`kept: ${p} was removed from Vectora Kit but you changed it`);
  }
  const seeds = projectSeeds(mode === 'init' ? detectStack(dir) : {}, { mcp: options.mcp !== false });
  for (const sp of files.seed) {
    const p = installedPath(sp);
    if (p === CONFIG_FILE) continue;
    if (existsSync(join(dir, p))) continue;
    const src = readFileSync(join(SOURCE, sp));
    const data = toInstalled(sp, sp in seeds ? Buffer.from(seeds[sp]) : sp === '.github/workflows/ai-checks.yml' ? ciWorkflow(dir, src) : src, layout);
    ops.push({ kind: 'write', path: p, data, note: 'seeded' });
  }
  if (mode === 'init' && !configFile(dir)) {
    const stack = detectStack(dir);
    const guess = guessProject(stack);
    const runtimes = options.runtimes ?? ['claude', 'codex'];
    const bad = runtimes.filter((r) => !RUNTIMES.includes(r));
    if (bad.length) throw new Error(`unknown runtimes: ${bad.join(', ')} (known: ${RUNTIMES.join(', ')})`);
    const cfg = {
      version: 1,
      project: { name: options.name ?? basename(dir), type: options.type ?? guess.type },
      stack: Object.keys(stack).length ? stack : { backend: [] },
      agents: { profile: options.profile ?? guess.profile, auto_stack: true, extra: [] },
      memory: { enabled: true },
      quality: { strict: false },
      runtimes,
    };
    ops.push({ kind: 'write', path: CONFIG_FILE, data: Buffer.from(`# Vectora Kit — project configuration (${installedPath('docs/installation.md')}).\n# Detected by vectora-kit init; edit freely — this file belongs to the project.\n${toYaml(cfg)}\n`), note: 'seeded' });
    log.push(`detected: type ${cfg.project.type}, profile ${cfg.agents.profile}, stack ${JSON.stringify(stack)}`);
  }

  if (mode === 'update') {
    const cfg = configFile(dir);
    if (cfg) {
      const migrated = migrateRetiredAgents(join(dir, cfg), log);
      if (migrated) ops.push({ kind: 'write', path: CONFIG_FILE, data: Buffer.from(migrated), note: 'migrated' });
    }
  }

  // Blocks
  const agentsMd = toInstalled('AGENTS.md', readFileSync(join(SOURCE, 'AGENTS.md')), layout);
  ops.push({ kind: 'write', path: 'AGENTS.md', data: Buffer.from(mergeMarkdownBlock(join(dir, 'AGENTS.md'), agentsMd, () => norm(agentsMd))), note: 'block' });
  ops.push({ kind: 'write', path: 'docs/README.md', data: Buffer.from(mergeMarkdownBlock(join(dir, 'docs', 'README.md'), toInstalled('docs/README.md', readFileSync(join(SOURCE, 'docs', 'README.md')), layout), NEW_DOCS_README)), note: 'block' });
  ops.push({ kind: 'write', path: '.gitignore', data: Buffer.from(mergeHashBlock(join(dir, '.gitignore'), gitignoreBlock(manifest))), note: 'block' });
  const claudeMd = read(join(dir, 'CLAUDE.md'));
  if (!claudeMd || !norm(claudeMd).split('\n').some((l) => l.trim() === '@AGENTS.md')) {
    ops.push({ kind: 'write', path: 'CLAUDE.md', data: Buffer.from(claudeMd ? `${norm(claudeMd).trimEnd()}\n\n@AGENTS.md\n` : '@AGENTS.md\n'), note: 'block' });
  }
  const scripts = mergeScripts(join(dir, 'package.json'), lock, log, layout);
  newLock.scripts = scripts.owned;
  ops.push({ kind: 'write', path: 'package.json', data: Buffer.from(scripts.text), note: 'block' });
  ops.push({ kind: 'write', path: '.claude/settings.json', data: Buffer.from(mergeDenyRules(join(dir, '.claude', 'settings.json'))), note: 'block' });
  ops.push({ kind: 'write', path: LOCK_FILE, data: Buffer.from(`${JSON.stringify(newLock, null, 2)}\n`), note: 'lock' });
  return { ops: ops.filter((o) => o.kind === 'delete' || !existsSync(join(dir, o.path)) || hash(readFileSync(join(dir, o.path))) !== hash(o.data) || o.note === 'lock'), log };
}

function apply(dir, ops) {
  for (const op of ops) {
    const full = join(dir, op.path);
    if (op.kind === 'delete') {
      rmSync(full, { force: true });
      const d = op.dir && join(dir, op.dir);
      if (d && existsSync(d) && !readdirSync(d).length) rmSync(d, { recursive: true });
    }
    else {
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, op.data);
    }
  }
}

function summary(ops) {
  const c = {};
  for (const o of ops) c[o.note] = (c[o.note] ?? 0) + 1;
  return Object.entries(c).map(([k, v]) => `${k} ${v}`).join(', ');
}

function setup(dir) {
  const r = spawnSync(process.execPath, [join(dir, installedPath('scripts/setup.mjs'))], { cwd: dir, stdio: 'inherit' });
  return r.status === 0;
}

export function init(dir, options = {}) {
  if (resolve(dir) === SOURCE) throw new Error('this is the Vectora Kit source repository; run init in a project directory');
  if (lockFile(dir)) throw new Error('Vectora Kit is already installed here — use `vectora-kit update`');
  mkdirSync(dir, { recursive: true });
  const p = plan(dir, { lock: null, options, mode: 'init' });
  if (!options.dryRun) apply(dir, p.ops);
  return p;
}

export function update(dir, options = {}) {
  const lf = lockFile(dir);
  if (!lf) throw new Error('Vectora Kit is not installed here — use `vectora-kit init`');
  const lock = JSON.parse(readFileSync(join(dir, lf), 'utf8'));
  const p = plan(dir, { lock, options, mode: 'update' });
  p.from = lock.version;
  if (!options.dryRun) apply(dir, p.ops);
  return p;
}

export function status(dir) {
  const lf = lockFile(dir);
  if (!lf) return { installed: false };
  const lock = JSON.parse(readFileSync(join(dir, lf), 'utf8'));
  const modified = [];
  const missing = [];
  const conflicts = [];
  for (const [p, h] of Object.entries(lock.files)) {
    const cur = read(join(dir, p));
    if (!cur) missing.push(p);
    else if (hash(cur) !== h) modified.push(p);
    if (existsSync(join(dir, `${p}${NEW_SUFFIX}`))) conflicts.push(`${p}${NEW_SUFFIX}`);
  }
  return { installed: true, version: lock.version, available: VERSION, modified, missing, conflicts };
}

function main(argv) {
  const opt = (k) => {
    const i = argv.indexOf(k);
    return i === -1 ? undefined : argv[i + 1];
  };
  const flagsWithValues = new Set(['--profile', '--name', '--type', '--runtimes']);
  const pos = argv.filter((a, i) => !a.startsWith('--') && !flagsWithValues.has(argv[i - 1]));
  const [cmd, dirArg] = pos;
  if (argv.includes('--version') || cmd === 'version') {
    console.log(VERSION);
    return 0;
  }
  const dir = resolve(dirArg ?? process.cwd());
  const dryRun = argv.includes('--dry-run');
  try {
    if (cmd === 'init' || cmd === 'update') {
      const options = { profile: opt('--profile'), name: opt('--name'), type: opt('--type'), runtimes: opt('--runtimes')?.split(','), mcp: !argv.includes('--no-mcp'), dryRun };
      const r = cmd === 'init' ? init(dir, options) : update(dir, options);
      for (const l of r.log) console.log(`  ${l}`);
      console.log(`vectora-kit ${cmd}${dryRun ? ' (dry run)' : ''} — ${cmd === 'update' ? `${r.from} → ` : ''}${VERSION}: ${summary(r.ops) || 'nothing to change'}`);
      if (!dryRun && !argv.includes('--no-setup')) {
        console.log(`vectora-kit — generating agents and linking skills (${scriptHint(detectPackageManager(dir), 'setup:ai')})`);
        if (!setup(dir)) return 1;
      }
      if (cmd === 'init' && !dryRun) console.log(`\nNext: review ${CONFIG_FILE}, fill in the project part of AGENTS.md and project-brain/context/, then run \`${scriptHint(detectPackageManager(dir), 'check')}\`. Guide: ${installedPath('docs/installation.md')}`);
      return 0;
    }
    if (cmd === 'status') {
      const s = status(dir);
      if (!s.installed) {
        console.log('Vectora Kit is not installed here.');
        return 1;
      }
      console.log(`Vectora Kit ${s.version} installed${s.available !== s.version ? ` (this installer: ${s.available} — run vectora-kit update)` : ''}`);
      console.log(`modified framework files: ${s.modified.length}${s.modified.length ? `\n  ${s.modified.join('\n  ')}` : ''}`);
      if (s.missing.length) console.log(`removed by you: ${s.missing.length}`);
      if (s.conflicts.length) console.log(`pending merges (*${NEW_SUFFIX}): ${s.conflicts.length}\n  ${s.conflicts.join('\n  ')}`);
      return 0;
    }
    console.error('Usage: vectora-kit <init|update|status> [dir] [--profile p] [--name n] [--type t] [--runtimes a,b] [--no-mcp] [--dry-run] [--no-setup]');
    return 1;
  } catch (e) {
    console.error(`vectora-kit: ${e.message}`);
    return 1;
  }
}

if (isMain(import.meta.url)) {
  process.exitCode = main(cliArgs());
}

export { classify };
