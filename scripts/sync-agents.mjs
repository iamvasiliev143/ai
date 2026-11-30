// Project agents: the canonical files live in .agents/agents/<name>.md, Claude Code reads .claude/agents, Codex reads .codex/agents.
// The script checks the canonical files and generates both formats. Generated files are not stored in git.
// Checks: single-line agent name/description, agent skills exist, the agent is listed in docs/agents.md;
// every skill has name = folder name and a description, every skill is used by at least one agent,
// relative links in its .md files point to existing files.
// Usage: npm run agents:sync — check and generate; npm run agents:check — check only (part of check:docs).
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const source = join(root, '.agents', 'agents');
const skillsDir = join(root, '.agents', 'skills');
const roster = join(root, 'docs', 'agents.md');
const claudeDir = join(root, '.claude', 'agents');
const codexDir = join(root, '.codex', 'agents');
const checkOnly = process.argv.includes('--check');

const errors = [];
// Agent and skill names are substituted into YAML, TOML and paths — kebab-case only.
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Only the needed YAML subset is supported: `key: value` lines and `- item` lists.
function parse(file) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    errors.push(`${basename(file)}: missing frontmatter block`);
    return null;
  }
  const meta = {};
  let listKey = null;
  for (const line of match[1].split('\n')) {
    const item = line.match(/^\s+-\s+(.+)$/);
    if (item && listKey) {
      meta[listKey].push(item[1].trim());
      continue;
    }
    const pair = line.match(/^([a-z_]+):\s*(.*)$/);
    if (!pair) continue;
    const [, key, value] = pair;
    if (value === '') {
      meta[key] = [];
      listKey = key;
    } else {
      meta[key] = value === 'true' ? true : value === 'false' ? false : value.trim();
      listKey = null;
    }
  }
  return { meta, body: match[2].trim() };
}

if (!existsSync(source)) {
  console.error(`Directory not found: ${source}`);
  process.exit(1);
}

const rosterText = existsSync(roster) ? readFileSync(roster, 'utf8') : '';
if (!rosterText) errors.push('docs/agents.md not found');

const agents = [];
for (const file of readdirSync(source).filter((f) => f.endsWith('.md')).sort()) {
  const parsed = parse(join(source, file));
  if (!parsed) continue;
  const { meta, body } = parsed;
  const id = file.replace(/\.md$/, '');
  if (!NAME.test(id)) errors.push(`${file}: agent name must be kebab-case`);
  if (meta.name !== id) errors.push(`${file}: name "${meta.name}" does not match the file name`);
  if (!meta.description) errors.push(`${file}: missing description`);
  if (!Array.isArray(meta.skills) || meta.skills.length === 0) errors.push(`${file}: missing skills list`);
  for (const skill of meta.skills ?? []) {
    if (!NAME.test(skill)) {
      errors.push(`${file}: skill name "${skill}" must be kebab-case`);
      continue;
    }
    if (!existsSync(join(skillsDir, skill, 'SKILL.md'))) errors.push(`${file}: skill ${skill} not found in .agents/skills`);
  }
  if (!rosterText.includes(`\`${id}\``)) errors.push(`${file}: agent is not listed in docs/agents.md`);
  if (body.includes("'''")) errors.push(`${file}: body must not contain '''`);
  agents.push({ id, meta, body });
}

// Single-line name and description: the parser does not support multi-line YAML values.
for (const { id, meta } of agents) {
  for (const key of ['name', 'description']) {
    if (typeof meta[key] === 'string' && /^[>|]/.test(meta[key])) errors.push(`${id}.md: ${key} must be a single line`);
  }
}

// Skills: frontmatter, usage by agents, relative links.
const usedSkills = new Set(agents.flatMap(({ meta }) => meta.skills ?? []));
function listMd(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) out.push(...listMd(full));
    else if (e.name.endsWith('.md')) out.push(full);
  }
  return out;
}
for (const skill of readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()) {
  const skillFile = join(skillsDir, skill, 'SKILL.md');
  if (!existsSync(skillFile)) {
    errors.push(`skill ${skill}: missing SKILL.md`);
    continue;
  }
  const head = readFileSync(skillFile, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/);
  const name = head?.[1].match(/^name:\s*['"]?([^'"\n]+?)['"]?\s*$/m)?.[1];
  if (name !== skill) errors.push(`skill ${skill}: frontmatter name "${name ?? ''}" does not match the folder`);
  if (!head || !/^description:\s*\S/m.test(head[1])) errors.push(`skill ${skill}: missing description`);
  if (!usedSkills.has(skill)) errors.push(`skill ${skill}: not used by any agent`);
  for (const file of listMd(join(skillsDir, skill))) {
    const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = m[1].split('#')[0];
      if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
      if (!existsSync(resolve(dirname(file), decodeURI(target)))) {
        errors.push(`skill ${skill}: broken link ${m[1]} in ${file.slice(skillsDir.length + 1)}`);
      }
    }
  }
}

if (errors.length) {
  for (const e of errors) console.error(`agents: ${e}`);
  process.exit(1);
}

if (checkOnly) {
  console.log(`agents:check — no problems (agents: ${agents.length})`);
  process.exit(0);
}

for (const dir of [claudeDir, codexDir]) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

const readonlyNote = 'Mode: read-only. You do not change repository files; your result is a report.';

for (const { id, meta, body } of agents) {
  const skillList = meta.skills.map((s) => `.agents/skills/${s}/SKILL.md`).join(', ');

  const claude = [
    '---',
    `name: ${id}`,
    `description: ${JSON.stringify(meta.description)}`,
    'skills:',
    ...meta.skills.map((s) => `  - ${s}`),
    ...(meta.readonly ? ['disallowedTools: Edit, Write, NotebookEdit'] : []),
    '---',
    '',
    '<!-- Generated from .agents/agents by npm run agents:sync. Edit the canonical file. -->',
    '',
    ...(meta.readonly ? [readonlyNote, ''] : []),
    body,
    '',
  ].join('\n');
  writeFileSync(join(claudeDir, `${id}.md`), claude);

  const codex = [
    '# Generated from .agents/agents by npm run agents:sync. Edit the canonical file.',
    `name = ${JSON.stringify(id)}`,
    `description = ${JSON.stringify(meta.description)}`,
    "developer_instructions = '''",
    `Before starting, read the skills: ${skillList}.`,
    ...(meta.readonly ? [readonlyNote] : []),
    '',
    body,
    "'''",
    '',
  ].join('\n');
  writeFileSync(join(codexDir, `${id}.toml`), codex);
}

console.log(`agents:sync — agents generated: ${agents.length} (.claude/agents, .codex/agents)`);
