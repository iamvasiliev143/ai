import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findUnsigned, readCommits, signoffEmails } from '../../.github/scripts/check-dco.mjs';

const commit = (overrides = {}) => ({
  sha: 'a'.repeat(40),
  authorName: 'Ada Lovelace',
  authorEmail: 'ada@example.com',
  parents: 1,
  message: 'feat: add a skill\n\nSigned-off-by: Ada Lovelace <ada@example.com>\n',
  ...overrides,
});

test('a commit signed off by its author passes', () => {
  assert.deepEqual(findUnsigned([commit()]), []);
});

test('the author email is compared case-insensitively, among several trailers', () => {
  const message =
    'fix: typo\n\nSigned-off-by: Someone Else <else@example.com>\nSigned-off-by: Ada <ADA@Example.com>\n';
  assert.deepEqual(findUnsigned([commit({ message })]), []);
});

test('a commit without Signed-off-by fails', () => {
  const [failure] = findUnsigned([commit({ message: 'feat: add a skill\n' })]);
  assert.equal(failure.reason, 'no Signed-off-by line');
  assert.equal(failure.subject, 'feat: add a skill');
});

test('a sign-off by someone else than the author fails', () => {
  const message = 'feat: x\n\nSigned-off-by: Bob <bob@example.com>\n';
  const [failure] = findUnsigned([commit({ message })]);
  assert.match(failure.reason, /does not match the author <ada@example.com>/);
});

test('Signed-off-by in the middle of a line does not count', () => {
  const message = 'docs: explain that Signed-off-by: A <a@example.com> is required\n';
  assert.deepEqual(signoffEmails(message), []);
  assert.equal(findUnsigned([commit({ message, authorEmail: 'a@example.com' })]).length, 1);
});

test('merge commits and bots are exempt', () => {
  const unsigned = 'chore: x\n';
  assert.deepEqual(
    findUnsigned([
      commit({ parents: 2, message: unsigned }),
      commit({ authorName: 'renovate[bot]', authorEmail: 'bot@renovateapp.com', message: unsigned }),
    ]),
    [],
  );
});

test('readCommits reads the range from git, including multi-line messages and merges', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'dco-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync('git', args, {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: 'Ada',
        GIT_AUTHOR_EMAIL: 'ada@example.com',
        GIT_COMMITTER_NAME: 'Ada',
        GIT_COMMITTER_EMAIL: 'ada@example.com',
      },
    }).trim();
  git('init', '-q', '-b', 'main');
  writeFileSync(join(dir, 'a.txt'), '1');
  git('add', '.');
  git('commit', '-q', '-m', 'base');
  const base = git('rev-parse', 'HEAD');
  git('switch', '-q', '-c', 'topic');
  writeFileSync(join(dir, 'b.txt'), '2');
  git('add', '.');
  git('commit', '-q', '-s', '-m', 'feat: signed', '-m', 'Body line.');
  git('switch', '-q', 'main');
  writeFileSync(join(dir, 'c.txt'), '3');
  git('add', '.');
  git('commit', '-q', '-m', 'unsigned on main');
  git('switch', '-q', 'topic');
  git('merge', '-q', '--no-edit', 'main');
  const head = git('rev-parse', 'HEAD');

  const commits = readCommits(base, head, dir);
  assert.equal(commits.length, 3);
  const signed = commits.find((c) => c.message.startsWith('feat: signed'));
  assert.equal(signed.authorEmail, 'ada@example.com');
  assert.match(signed.message, /Body line\./);
  assert.equal(commits.find((c) => c.message.startsWith('Merge')).parents, 2);
  // The unsigned commit on main reached the range through the merge: it fails, the merge does not.
  assert.deepEqual(
    findUnsigned(commits).map((f) => f.subject),
    ['unsigned on main'],
  );
});
