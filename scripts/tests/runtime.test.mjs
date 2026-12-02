// Runtime tests run against the repository's real workflows, agents and policies (read-only);
// run state goes to a temporary directory.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { outsideSpecialists, resolveProfile, route, termMatcher } from '../../runtime/router.mjs';
import { parseSequence, plan } from '../../runtime/task-planner.mjs';
import { loadContext, selectSkills } from '../../runtime/memory-loader.mjs';
import { approve, complete, dispatch, fail, MAX_ATTEMPTS, nextSteps, startRun, loadRun } from '../../runtime/executor.mjs';
import { selectReviewers } from '../../runtime/reviewer.mjs';
import { checkHandoff, scoreCase } from '../../runtime/evaluator.mjs';

const root = resolve(import.meta.dirname, '..', '..');

const ROUTES = [
  ['add SSO login for enterprise customers', 'new-feature', 'product-manager'],
  ['checkout is down, 500 errors in production', 'production-incident', 'incident-commander'],
  ['our search endpoint is slow, p95 doubled', 'performance-optimization', 'performance-engineer'],
  ['we leaked an AWS key in a commit', 'security-incident', 'incident-commander'],
  ['should we use Kafka or RabbitMQ', 'architecture-change', 'software-architect'],
  ['fix bug: discount rounding is wrong', 'bug-fix', 'qa-engineer'],
];

for (const [request, workflow, lead] of ROUTES) {
  test(`router: "${request}" → ${workflow}`, () => {
    const r = route(root, request, { profile: 'core' });
    assert.equal(r.workflow, workflow);
    assert.equal(r.lead.assignee, lead);
  });
}

// Requests in Russian route through the lexicon in policies/team-routing.json.
const ROUTES_RU = [
  ['Добавь OAuth через GitHub', 'new-feature', 'product-manager'],
  ['упал прод, 500 ошибки на оплате', 'production-incident', 'incident-commander'],
  ['сервис тормозит, p95 вырос в два раза', 'performance-optimization', 'performance-engineer'],
  ['утек AWS ключ в коммите', 'security-incident', 'incident-commander'],
  ['выбрать Kafka или RabbitMQ', 'architecture-change', 'software-architect'],
  ['исправь баг: скидка округляется неправильно', 'bug-fix', 'qa-engineer'],
  ['обнови зависимости', 'dependency-upgrade', 'software-engineer'],
];

for (const [request, workflow, lead] of ROUTES_RU) {
  test(`router (ru): "${request}" → ${workflow}`, () => {
    const r = route(root, request, { profile: 'core' });
    assert.equal(r.workflow, workflow);
    assert.equal(r.lead.assignee, lead);
  });
}

test('router: the team is the workflow plus specialists of the zones the request touches', () => {
  for (const request of ['add OAuth login via GitHub', 'Добавь OAuth через GitHub']) {
    const r = route(root, request, { profile: 'full' });
    const team = r.team.map((m) => m.agent);
    assert.equal(r.workflow, 'new-feature', request);
    assert.ok(r.concerns.some((c) => c.id === 'security'), request);
    for (const a of ['product-manager', 'software-architect', 'security-architect', 'security-engineer', 'software-engineer', 'qa-engineer', 'code-reviewer', 'security-reviewer', 'technical-writer', 'release-manager']) {
      assert.ok(team.includes(a), `${request}: ${a} missing from the team`);
    }
    // "GitHub" is a vendor name, not a zone: it must not pull CI/CD into the team.
    assert.ok(!team.includes('devops-engineer'), request);
    assert.ok(team.indexOf('product-manager') < team.indexOf('security-engineer'), 'workflow actors come first');
  }
  // In core, security-engineer falls back to security-architect, already a workflow actor: one session covers both.
  const core = route(root, 'add OAuth login via GitHub', { profile: 'core' }).team.find((m) => m.assignee === 'security-architect');
  assert.ok(core.covers.includes('security-engineer'));
});

test('router: terms match whole words and phrases, keep stop words and punctuation, never match empty', () => {
  const m = (term, text) => termMatcher(term)(text.toLowerCase());
  assert.equal(m('sign in', 'add sign in with github'), true);
  assert.equal(m('sign in', 'sign container images'), false);
  assert.equal(m('access', 'make the page accessible'), false);
  assert.equal(m('n+1', 'fix the n+1 queries'), true);
  assert.equal(m('n+1', '!!!'), false);
  assert.equal(m('+++', 'anything +++'), false);
  assert.equal(m('ci', 'ci pipeline'), true);
  assert.equal(m('ci', 'circuit breaker'), false);
});

// Requests that must NOT pull a zone in: the false positives found in review.
const NOT_CONCERNS = [
  ['исправь формат даты в отчете', 'frontend'],
  ['сделай запрос к API быстрее', 'data'],
  ['обнови версию react', 'release'],
  ['Почти все запросы к API медленные', 'privacy'],
  ['Сделай страницу доступной для скринридеров', 'security'],
  ['Проверь входные данные формы', 'security'],
  ['Add SBOM generation and sign container images in CI', 'security'],
  ['Run a chaos experiment: kill one availability zone', 'decision'],
  ['add one more field to the export', 'decision'],
  ['!!!', 'performance'],
  ['сделай отчет доступным для админов', 'testing'],
  ['Страница заказа долго грузится', 'documentation'],
];

for (const [request, concern] of NOT_CONCERNS) {
  test(`router: "${request}" does not touch ${concern}`, () => {
    assert.ok(!route(root, request, { profile: 'full' }).concerns.some((c) => c.id === concern));
  });
}

test('router: reliability, testing and supply-chain zones join the team', () => {
  const has = (q, id) => route(root, q, { profile: 'full' }).concerns.some((c) => c.id === id);
  assert.ok(has('Define SLOs and an error budget for payments', 'reliability'));
  assert.ok(has('Сделай страницу доступной для скринридеров', 'testing'));
  assert.ok(has('Add SBOM generation and sign container images in CI', 'supply-chain'));
  assert.ok(has('Сделай поиск по документам с эмбеддингами', 'ai'));
  assert.ok(has('Страница заказа долго грузится', 'performance'));
});

test('router: with no matching workflow the team comes from the concerns; inactive agents are unresolved, not members', () => {
  const r = route(root, 'Document the public REST API in OpenAPI', { profile: 'full' });
  assert.equal(r.workflow, null);
  assert.ok(r.team.some((m) => m.agent === 'api-engineer'));
  const solo = route(root, 'fix the login session bug', { profile: 'solo-dev' });
  assert.ok(solo.team.every((m) => m.assignee));
  assert.ok(solo.unresolved.some((u) => u.agent === 'security-engineer'));
  const core = route(root, 'fix the login session bug', { profile: 'core' }).team;
  assert.equal(new Set(core.map((m) => m.assignee)).size, core.length, 'one entry per assignee');
  assert.deepEqual(core.find((m) => m.assignee === 'security-architect').covers, ['security-engineer']);
});

test('start/dispatch: specialists outside the plan, split into editors and read-only reviewers', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'runs-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const r = route(root, 'add OAuth login via GitHub with an SBOM in CI', { profile: 'core' });
  const p = plan(root, r.workflow, r.request, { profile: 'core' });
  p.specialists = outsideSpecialists(r.team, p.steps);
  const planned = new Set(p.steps.flatMap((s) => s.assignees.map((a) => a.assignee)));
  assert.ok(p.specialists.every((m) => m.assignee && !planned.has(m.assignee)), 'no nulls, nobody already in the plan');
  startRun(root, p, { dir, id: 'sp' });
  const card = dispatch(root, 'sp', 1, { dir }).text;
  assert.ok(!card.includes('`null`'));
  if (p.specialists.some((m) => m.readonly)) assert.match(card, /Independent reviewers to come/);
  for (const m of p.specialists.filter((x) => x.readonly)) {
    const editorsBlock = card.split('Independent reviewers to come')[0];
    assert.ok(!editorsBlock.includes(`\`${m.assignee}\``), `${m.assignee} is read-only and must not be offered a step`);
  }
});

test('router: a merged agent named by a project workflow resolves to its successor', () => {
  const org = resolveProfile(root, 'full');
  assert.deepEqual(org.assigneeOf('tech-lead'), { agent: 'tech-lead', assignee: 'software-architect', via: 'active', retiredInto: 'software-architect' });
  assert.equal(resolveProfile(root, 'core').assigneeOf('rag-engineer').assignee, 'software-engineer');
  assert.equal(org.assigneeOf('no-such-agent'), null);
});

test('router: inactive specialists resolve to their core fallback', () => {
  const r = route(root, 'build an MCP server for our API', { profile: 'core' });
  assert.equal(r.lead.agent, 'ai-engineer');
  assert.equal(r.lead.assignee, 'software-engineer');
  assert.equal(r.lead.via, 'fallback');
  assert.equal(route(root, 'build an MCP server for our API', { profile: 'full' }).lead.assignee, 'ai-engineer');
});

test('planner: parses parallel groups into stages and marks human gates', () => {
  const p = plan(root, 'bug-fix', 'x', { profile: 'core' });
  assert.deepEqual(p.steps.map((s) => s.stage), [1, 2, 2, 3, 4, 5, 6]);
  assert.equal(p.steps[1].assignees[0].assignee, 'qa-engineer'); // regression scope
  assert.ok(p.steps.find((s) => s.n === 6).needsHuman);
  assert.deepEqual(p.unresolved, []);
  assert.throws(() => plan(root, 'nope', 'x'), /not found/);
});

test('planner: every workflow parses with all actors resolvable in the full profile', () => {
  for (const wf of ['new-feature', 'release', 'emergency-response', 'ai-feature', 'mcp-integration']) {
    const p = plan(root, wf, 'x', { profile: 'full' });
    assert.ok(p.steps.length > 3, wf);
    assert.deepEqual(p.unresolved, [], wf);
  }
  assert.equal(parseSequence('## Sequence\n\n| 1 (B) | `a` + `b` | Do | out | gate |\n').at(0).agents.length, 2);
});

test('memory loader: preamble order, process skills first, budget respected', () => {
  const pack = loadContext(root, 'backend-engineer', 'idempotent webhook retries', { budgetTokens: 9000 });
  assert.deepEqual(pack.files.slice(0, 3).map((f) => f.path), ['AGENTS.md', '.agents/agents/backend-engineer.md', '.agents/agent-preamble.md']);
  assert.ok(pack.totalTokens <= 9000 || pack.files.every((f) => f.priority === 0));
  assert.ok(pack.dropped.length > 0);
  const skills = selectSkills(root, 'backend-engineer', 'idempotent webhook retries with backoff');
  assert.equal(skills[0].always, true);
  assert.ok(skills.findIndex((s) => s.id === 'resilience-patterns') < skills.findIndex((s) => s.id === 'event-sourcing'));
});

test('reviewer: path rules pick specialists; fallbacks are merged per session', () => {
  const r = selectReviewers(root, ['src/auth/session.ts', 'package.json', 'api/openapi.yaml', 'README.md'], { profile: 'core' });
  const names = r.map((x) => x.assignee);
  assert.deepEqual(names, ['code-reviewer', 'security-reviewer']);
  assert.deepEqual(r[1].reasons.length, 2); // auth path and dependencies merge into one session
  assert.deepEqual(r[0].covers, ['api-engineer']); // api-engineer would fall back to software-engineer, an author
});

test('reviewer: schema rule matches migrations and schemas, not documents about migration', () => {
  const pick = (f) => selectReviewers(root, [f], { profile: 'full' }).map((x) => x.agent);
  for (const f of ['db/migrations/001_init.sql', 'prisma/schema.prisma', 'db/migrate/20261202_add.rb']) assert.ok(pick(f).includes('database-engineer'), f);
  for (const f of ['workflows/migration.md', 'docs/migration-guide.md']) assert.ok(!pick(f).includes('database-engineer'), f);
});

test('reviewer: a performance review never falls back to the author of the optimization', () => {
  const r = selectReviewers(root, ['src/x.ts'], { profile: 'core' });
  const perf = resolveProfile(root, 'core').assigneeOf('performance-reviewer');
  assert.equal(perf.assignee, 'code-reviewer');
  assert.ok(r.some((x) => x.assignee === 'code-reviewer'));
});

test('reviewer: no review falls back to an editing agent; governance changes get a security review', () => {
  for (const f of ['db/migrations/001.sql', 'api/openapi.yaml']) {
    const r = selectReviewers(root, [f], { profile: 'core' });
    assert.ok(r.every((x) => x.assignee !== 'software-engineer'), f);
  }
  for (const f of ['policies/review-routing.json', 'AGENTS.md', '.agents/profiles/core.json', 'policies/team-routing.json']) {
    assert.ok(selectReviewers(root, [f], { profile: 'core' }).some((x) => x.assignee === 'security-reviewer'), f);
  }
  assert.ok(selectReviewers(root, ['db/migrations/001.sql'], { profile: 'full' }).some((x) => x.assignee === 'database-engineer'), 'active specialists still review');
  // solo-dev has no ai-evaluator: the agent-behaviour review is covered by code-reviewer, never left unassigned
  const solo = selectReviewers(root, ['.agents/agents/sre.md'], { profile: 'solo-dev' });
  assert.ok(solo.every((x) => x.assignee));
  assert.ok(solo.find((x) => x.assignee === 'code-reviewer').covers.includes('ai-evaluator'));
});

test('evaluator: handoff fields and criteria coverage', () => {
  const ok = '**Result:** done\n**Changed files:** a\n**Evidence of checks:** npm run check\n**Limitations:** none\n**Open questions:** none\n**Next owner:** x';
  assert.equal(checkHandoff(ok).ok, true);
  assert.deepEqual(checkHandoff('Result: x').missing, ['Changed files', 'Evidence', 'Limitations', 'Open questions', 'Next owner']);
  const card = '## Done when\n- expired invitation returns 410\n';
  assert.deepEqual(checkHandoff(ok, card).uncovered, ['expired invitation returns 410']);
  assert.equal(checkHandoff(`${ok}\nExpired invitation returns 410 — test passes`, card).ok, true);
});

test('evaluator: rubric scoring with multiplied points', () => {
  const c = '---\nid: c-1\nagent: a\n---\n\n## Rubric\n\n- Finds A (3)\n- Each seeded issue found (3×2)\n- Style (1)\n';
  const r = scoreCase(c, '- [x] Finds A\n- [x] Each seeded issue found\n');
  assert.deepEqual([r.score, r.max], [9, 10]);
});

test('executor: stages, validated handoffs, human gates and retry limit', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'runs-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const run = startRun(root, plan(root, 'bug-fix', 'rounding', { profile: 'core' }), { dir, id: 'r1' });
  assert.deepEqual(nextSteps(run).map((s) => s.n), [1]);
  assert.throws(() => dispatch(root, 'r1', 4, { dir }), /not runnable yet/);

  dispatch(root, 'r1', 1, { dir });
  const bad = join(dir, 'bad.md');
  writeFileSync(bad, 'Result: x');
  assert.equal(complete(root, 'r1', 1, { dir, handoff: bad }).accepted, false);
  const good = join(dir, 'good.md');
  writeFileSync(good, 'Result: r\nChanged files: f\nEvidence: e\nLimitations: l\nOpen questions: q\nNext owner: n\n');
  assert.equal(complete(root, 'r1', 1, { dir, handoff: good }).step.status, 'done');
  assert.deepEqual(nextSteps(loadRun(root, 'r1', { dir })).map((s) => s.n), [2, 3]);

  for (let i = 1; i <= MAX_ATTEMPTS; i++) {
    dispatch(root, 'r1', 2, { dir });
    const s = fail(root, 'r1', 2, { dir, reason: 'flaky env' });
    assert.equal(s.status, i < MAX_ATTEMPTS ? 'pending' : 'blocked');
  }

  for (const n of [3, 4, 5]) {
    const cur = loadRun(root, 'r1', { dir });
    if (cur.steps.find((s) => s.n === 2).status === 'blocked') cur.steps.find((s) => s.n === 2).status = 'done'; // owner resolved the escalation
    writeFileSync(join(dir, 'r1', 'run.json'), JSON.stringify(cur));
    dispatch(root, 'r1', n, { dir });
    complete(root, 'r1', n, { dir, handoff: good });
  }
  dispatch(root, 'r1', 6, { dir });
  assert.equal(complete(root, 'r1', 6, { dir, handoff: good }).step.status, 'waiting_approval');
  assert.deepEqual(nextSteps(loadRun(root, 'r1', { dir })).map((s) => s.n), []);
  assert.equal(approve(root, 'r1', 6, { dir }).status, 'done');
  assert.deepEqual(nextSteps(loadRun(root, 'r1', { dir })).map((s) => s.n), [7]);
});

test('agent quality: real suites parse; concepts scored; rejected red flags are not penalized', async () => {
  const { readFileSync } = await import('node:fs');
  const { parseQualitySuite, scoreAnswer } = await import('../../runtime/evaluator.mjs');
  const suite = parseQualitySuite(readFileSync(join(root, 'evals/agent-quality/architecture.md'), 'utf8'));
  const pay = suite.find((s) => s.id === 'ARCH-001');
  assert.ok(pay.expected.length >= 5);
  const good = scoreAnswer(pay, 'Idempotency keys, a double-entry ledger, retries with backoff, audit trail, reconciliation, webhooks, outbox, integer cents. Never store amounts as float.');
  assert.deepEqual([good.score, good.max, good.redFlags], [8, 8, []]);
  const bad = scoreAnswer(pay, 'We store amounts as float and add an audit log.');
  assert.deepEqual(bad.redFlags, ['store amounts as float']);
  assert.equal(bad.score, 0);
});
