#!/usr/bin/env node
// DCO check of the framework source repository (ADR 0013), not installed into projects.
// Every non-merge commit of a pull request must carry `Signed-off-by: Name <email>` with the commit
// author's email. Bots (author name ending in "[bot]") are exempt.
//
// Usage: node .github/scripts/check-dco.mjs <base> <head>
// Checks the commits reachable from <head> and not from <base>. CI passes the base branch itself
// (origin/main), so commits that are already on it are never checked again.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const SIGNOFF = /^Signed-off-by:\s*.+?\s*<([^<>\s]+)>\s*$/gim;

/** Emails of all `Signed-off-by` trailers in a commit message, lower-cased. */
export function signoffEmails(message) {
  return [...message.matchAll(SIGNOFF)].map((m) => m[1].toLowerCase());
}

/**
 * Commits that fail the check.
 * @param {{sha: string, authorName: string, authorEmail: string, parents: number, message: string}[]} commits
 * @returns {{sha: string, subject: string, reason: string}[]}
 */
export function findUnsigned(commits) {
  const failures = [];
  for (const c of commits) {
    if (c.parents > 1 || /\[bot\]$/.test(c.authorName)) continue;
    const emails = signoffEmails(c.message);
    const subject = c.message.split('\n', 1)[0];
    if (emails.length === 0) {
      failures.push({ sha: c.sha, subject, reason: 'no Signed-off-by line' });
    } else if (!emails.includes(c.authorEmail.toLowerCase())) {
      failures.push({
        sha: c.sha,
        subject,
        reason: `Signed-off-by does not match the author <${c.authorEmail}>`,
      });
    }
  }
  return failures;
}

// Fields separated by NUL, commits by the record separator, so messages may contain anything else.
const FORMAT = '%H%x00%an%x00%ae%x00%P%x00%B%x1e';

export function readCommits(base, head, cwd = process.cwd()) {
  const out = execFileSync('git', ['log', `--format=${FORMAT}`, `${base}..${head}`], {
    cwd,
    encoding: 'utf8',
  });
  return out
    .split('\x1e')
    .map((record) => record.replace(/^\n/, ''))
    .filter(Boolean)
    .map((record) => {
      const [sha, authorName, authorEmail, parents, message] = record.split('\0');
      return {
        sha,
        authorName,
        authorEmail,
        parents: parents.trim() ? parents.trim().split(' ').length : 0,
        message,
      };
    });
}

function main([base, head]) {
  if (!base || !head) {
    console.error('usage: check-dco.mjs <base> <head>');
    return 2;
  }
  const commits = readCommits(base, head);
  const failures = findUnsigned(commits);
  if (failures.length === 0) {
    console.log(`dco: ${commits.length} commit(s) checked, all signed off`);
    return 0;
  }
  for (const f of failures) console.error(`dco: ${f.sha.slice(0, 12)} ${f.subject} — ${f.reason}`);
  console.error(
    [
      '',
      `dco: ${failures.length} of ${commits.length} commit(s) are not signed off.`,
      'Sign them off with your commit author identity and force-push:',
      '  git rebase --signoff origin/main && git push --force-with-lease',
      'Future commits: git commit -s. What the sign-off certifies: CONTRIBUTING.md.',
    ].join('\n'),
  );
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main(process.argv.slice(2));
}
