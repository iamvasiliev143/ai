// Eval cases: validation and coverage. Cases live in evals/cases/<agent>/<id>.md (format: evals/README.md).
// Checks frontmatter (id, agent, skills, kind, difficulty), that the agent and skills exist, and required sections.
// Prints coverage of core and all agents. --strict fails when a core agent has no case.
// Usage: npm run evals [-- --strict] [--json]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { headings, loadAgents, loadSkills, parseFrontmatter } from './lib/org.mjs';

const root = resolve(import.meta.dirname, '..');
const casesDir = join(root, 'evals', 'cases');
const SECTIONS = ['Task', 'Input', 'Expected', 'Rubric'];
const KINDS = new Set(['seeded-defect', 'golden-output', 'decision', 'refusal', 'process']);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.name.endsWith('.md') && e.name !== 'README.md') out.push(full);
  }
  return out;
}

const agents = loadAgents(root);
const agentIds = new Set(agents.map((a) => a.id));
const skillIds = new Set(loadSkills(root).map((s) => s.id));
const errors = [];
const covered = new Set();
const ids = new Set();
const files = walk(casesDir);

for (const f of files) {
  const where = relative(root, f).split(sep).join('/');
  const parsed = parseFrontmatter(readFileSync(f, 'utf8'));
  if (!parsed) {
    errors.push(`${where}: missing frontmatter`);
    continue;
  }
  const { meta, body } = parsed;
  if (!meta.id) errors.push(`${where}: missing id`);
  else if (ids.has(meta.id)) errors.push(`${where}: duplicate id ${meta.id}`);
  ids.add(meta.id);
  if (!agentIds.has(meta.agent)) errors.push(`${where}: agent "${meta.agent}" does not exist`);
  else covered.add(meta.agent);
  for (const s of Array.isArray(meta.skills) ? meta.skills : []) if (!skillIds.has(s)) errors.push(`${where}: skill "${s}" does not exist`);
  if (!KINDS.has(meta.kind)) errors.push(`${where}: kind must be one of ${[...KINDS].join(', ')}`);
  if (!['easy', 'medium', 'hard'].includes(meta.difficulty)) errors.push(`${where}: difficulty must be easy, medium or hard`);
  const present = new Set(headings(body));
  for (const s of SECTIONS) if (!present.has(s)) errors.push(`${where}: missing section "## ${s}"`);
}

const core = agents.filter((a) => a.meta.tier === 'core').map((a) => a.id);
const coreCovered = core.filter((id) => covered.has(id));
const summary = { cases: files.length, agentsCovered: covered.size, agents: agents.length, coreCovered: coreCovered.length, core: core.length, coreMissing: core.filter((id) => !covered.has(id)) };

if (process.argv.includes('--strict') && summary.coreMissing.length) errors.push(`core agents without eval cases: ${summary.coreMissing.join(', ')}`);

if (process.argv.includes('--json')) console.log(JSON.stringify({ ...summary, errors }, null, 2));
if (errors.length) {
  for (const e of errors) console.error(`evals: ${e}`);
  process.exit(1);
}
if (!process.argv.includes('--json')) {
  console.log(`evals — cases: ${summary.cases}; eval coverage: core ${summary.coreCovered}/${summary.core}, all ${summary.agentsCovered}/${summary.agents}`);
  if (summary.coreMissing.length) console.log(`evals — core agents without cases: ${summary.coreMissing.join(', ')}`);
}
