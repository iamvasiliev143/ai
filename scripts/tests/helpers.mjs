// Temporary fixture repository: a copy of the template scripts and a minimal set of files.
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const repoRoot = resolve(import.meta.dirname, '..', '..');

export function makeRepo(files) {
  const root = mkdtempSync(join(tmpdir(), 'ai-template-test-'));
  cpSync(join(repoRoot, 'scripts', 'sync-agents.mjs'), join(root, 'scripts', 'sync-agents.mjs'));
  // check-links resolves the repository root four levels above itself, as in .agents/skills/documentation/scripts/.
  cpSync(
    join(repoRoot, '.agents', 'skills', 'documentation', 'scripts', 'check-links.mjs'),
    join(root, 'tools', 'a', 'b', 'c', 'check-links.mjs'),
  );
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return {
    root,
    run(script, ...args) {
      const file = script === 'sync' ? join(root, 'scripts', 'sync-agents.mjs') : join(root, 'tools', 'a', 'b', 'c', 'check-links.mjs');
      const r = spawnSync(process.execPath, [file, ...args], { cwd: root, encoding: 'utf8' });
      return { code: r.status, out: `${r.stdout}${r.stderr}` };
    },
    cleanup() {
      rmSync(root, { recursive: true, force: true });
    },
  };
}

export const skill = (name) => `---\nname: ${name}\ndescription: Test skill ${name}.\n---\n\n# ${name}\n`;

export const agent = (name, skills, extra = '') =>
  `---\nname: ${name}\ndescription: Test agent ${name}.\nskills:\n${skills.map((s) => `  - ${s}`).join('\n')}\n${extra}---\n\n# ${name}\n\nAgent body.\n`;
