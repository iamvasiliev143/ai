// Third-party skills taken in as is (skill-engineering/references/external-intake.md): skills-lock.json records
// each one with its source, commit and folder hash. Such a skill keeps its own format, so the organization's
// skill schema does not apply to it; instead its folder must still match the recorded hash.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const LOCK_FILE = 'skills-lock.json';
const SKIP_DIRS = new Set(['.git', '__pycache__', '__pypackages__']);

export function loadSkillsLock(root) {
  const file = join(root, LOCK_FILE);
  if (!existsSync(file)) return {};
  const lock = JSON.parse(readFileSync(file, 'utf8'));
  return lock.skills ?? {};
}

function listFiles(dir, prefix = '') {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...listFiles(join(dir, entry.name), rel));
    } else if (entry.name !== 'metadata.json') out.push(rel);
  }
  return out;
}

// Same algorithm as the `skills` CLI: files sorted by UTF-8 path bytes; text files with CRLF → LF;
// SHA-256 over `path NUL length NUL content` for every file.
export function skillFolderHash(dir) {
  const files = listFiles(dir).sort((a, b) => Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8')));
  const h = createHash('sha256');
  for (const rel of files) {
    let content = readFileSync(join(dir, rel));
    if (!content.includes(0)) content = Buffer.from(content.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
    h.update(rel);
    h.update('\0');
    h.update(String(content.length));
    h.update('\0');
    h.update(content);
  }
  return h.digest('hex');
}

// A framework path that belongs to a locked third-party skill (the project's copy wins over the framework's).
export function isLockedSkillPath(path, lockedIds) {
  const m = /^\.agents\/skills\/([^/]+)\//.exec(path);
  return Boolean(m && lockedIds.has(m[1]));
}
