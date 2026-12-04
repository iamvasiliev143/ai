// Temporary fixture repository: a copy of the framework scripts and a minimal set of files.
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const repoRoot = resolve(import.meta.dirname, '..', '..');

const SCRIPTS = {
  sync: 'scripts/sync-agents.mjs',
  catalog: 'scripts/catalog.mjs',
  brain: 'scripts/brain.mjs',
  council: 'scripts/council.mjs',
  evals: 'scripts/evals.mjs',
  new: 'scripts/new.mjs',
  links: 'tools/a/b/c/check-links.mjs',
};

export function makeRepo(files) {
  const root = mkdtempSync(join(tmpdir(), 'ai-template-test-'));
  mkdirSync(join(root, 'scripts'), { recursive: true });
  cpSync(join(repoRoot, 'scripts', 'lib'), join(root, 'scripts', 'lib'), { recursive: true });
  for (const [, rel] of Object.entries(SCRIPTS)) {
    if (rel.startsWith('tools/')) continue;
    cpSync(join(repoRoot, rel), join(root, rel));
  }
  // check-links resolves the repository root four levels above itself, as in .agents/skills/documentation/scripts/.
  cpSync(join(repoRoot, '.agents', 'skills', 'documentation', 'scripts', 'check-links.mjs'), join(root, SCRIPTS.links));
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return {
    root,
    run(script, ...args) {
      const r = spawnSync(process.execPath, [join(root, SCRIPTS[script]), ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, VECTORA_PROFILE: '', AI_ORG_PROFILE: '' } });
      return { code: r.status, out: `${r.stdout}${r.stderr}` };
    },
    cleanup() {
      rmSync(root, { recursive: true, force: true });
    },
  };
}

const SKILL_BODY = ['Purpose', 'Inputs', 'Outputs', 'Steps', 'Best practices', 'Common mistakes', 'Example', 'Reusable prompt'].map((s) => `## ${s}\n\nText.\n`).join('\n');
const AGENT_BODY = ['Mission', 'Responsibilities', 'Scope', 'Inputs', 'Outputs', 'Tools', 'Constraints', 'Escalation', 'Example', 'KPIs', 'Success criteria', 'Prompt template']
  .map((s) => `## ${s}\n\n${s === 'KPIs' ? '- `first-pass-acceptance` — note.' : 'Text.'}\n`)
  .join('\n');

export const skill = (name, category = 'governance') => `---\nname: ${name}\ndescription: Test skill ${name}.\nmetadata:\n  category: ${category}\n---\n\n# ${name}\n\n${SKILL_BODY}`;

// extra: additional frontmatter lines, e.g. 'readonly: true\n'. Options: tier, department, fallback.
export const agent = (name, skills, extra = '', { tier = 'core', department = 'engineering', fallback } = {}) =>
  `---\nname: ${name}\ndescription: Test agent ${name}.\ndepartment: ${department}\ntier: ${tier}\n${fallback ? `fallback: ${fallback}\n` : ''}roles:\n  - Role of ${name}\nskills:\n${skills.map((s) => `  - ${s}`).join('\n')}\n${extra}---\n\n# ${name}\n\n${AGENT_BODY}`;

export const metrics = '# Metrics\n\n| Metric | Definition |\n| --- | --- |\n| `first-pass-acceptance` | x |\n';

export const config = (extra = {}) =>
  JSON.stringify({
    profile: 'core',
    profiles: { core: { tiers: ['core'] }, full: { tiers: ['core', 'extended'] } },
    alwaysLinkSkills: [],
    departments: ['engineering', 'review'],
    skillCategories: ['governance'],
    ...extra,
  });
