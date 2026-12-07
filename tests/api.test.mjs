// Backend tests.
//   npm test                                             → throwaway JSON-file store (no database needed)
//   TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm test  → the same suite against a real MongoDB
//     (uses a fresh database named kolmag_test_<timestamp> and drops it afterwards)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const TEST_DB = `kolmag_test_${Date.now()}`;
if (process.env.TEST_MONGODB_URI) {
  process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
  process.env.MONGODB_DB = TEST_DB;
  console.log(`# backend: MongoDB (${TEST_DB})`);
} else {
  process.env.JOBS_STORE_DIR = await mkdtemp(join(tmpdir(), 'kolmag-test-'));
  console.log('# backend: JSON file store (set TEST_MONGODB_URI to test MongoDB)');
}
process.env.ADMIN_PASSWORD = 'correct horse battery staple';
process.env.ADMIN_SESSION_SECRET = 'x'.repeat(40);

const jobsApi = (await import('../netlify/functions/jobs.mjs')).default;
const authApi = (await import('../netlify/functions/admin-auth.mjs')).default;
const adminApi = (await import('../netlify/functions/admin-jobs.mjs')).default;
const sitemap = (await import('../netlify/functions/sitemap-jobs.mjs')).default;
const health = (await import('../netlify/functions/health.mjs')).default;
const store = await import('../netlify/lib/store.mjs');
const { verifyToken, issueToken } = await import('../netlify/lib/auth.mjs');

const BASE = 'https://kolmagtech.com';
let cookie = '';
let ipCounter = 0;

const call = async (fn, method, path, { body, auth = true, headers = {}, ip } = {}) => {
  const h = { ...headers };
  if (body !== undefined) h['content-type'] = 'application/json';
  if (auth && cookie) h.cookie = cookie;
  if (auth && method !== 'GET') h['x-kolmag-admin'] = '1';
  const res = await fn(new Request(BASE + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }), { ip: ip || 'test-ip' });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data, headers: res.headers };
};

const validJob = (over = {}) => ({
  title: 'SAP FICO Consultant', category: 'sap', skills: ['FICO', 'S/4HANA'], location: 'Hyderabad', workMode: 'Hybrid',
  employmentType: 'Full-time', minExperience: 5, maxExperience: 8, summary: 'Lead finance and controlling workstreams for an S/4HANA programme.',
  responsibilities: ['Configure GL, AP, AR'], qualifications: ['5+ years FICO'], validThrough: '2099-12-31', ...over,
});

before(async () => {
  const r = await call(authApi, 'POST', '/api/admin/login', { body: { username: 'admin', password: process.env.ADMIN_PASSWORD }, auth: false });
  assert.equal(r.status, 200);
  cookie = r.headers.get('set-cookie').split(';')[0];
});

after(async () => {
  if (process.env.TEST_MONGODB_URI) {
    const { MongoClient } = await import('mongodb');
    const c = await MongoClient.connect(process.env.TEST_MONGODB_URI);
    await c.db(TEST_DB).dropDatabase(); await c.close();
  }
  await store.closeStore();
});

// ---------- health & configuration ----------
test('health check reports the database as reachable', async () => {
  const r = await health(new Request(BASE + '/api/health'));
  const d = await r.json();
  assert.equal(r.status, 200); assert.equal(d.ok, true); assert.equal(d.database, 'ok');
  assert.equal(d.backend, process.env.TEST_MONGODB_URI ? 'mongodb' : 'file');
  assert.equal(JSON.stringify(d).includes(process.env.ADMIN_PASSWORD), false, 'never leaks secrets');
});

test('APIs return 503 (not a crash) when no database is configured', async () => {
  const saved = { uri: process.env.MONGODB_URI, dir: process.env.JOBS_STORE_DIR };
  delete process.env.MONGODB_URI; delete process.env.JOBS_STORE_DIR;
  try {
    assert.equal((await jobsApi(new Request(BASE + '/api/jobs'))).status, 503);
    const h = await health(new Request(BASE + '/api/health'));
    assert.equal(h.status, 503); assert.equal((await h.json()).database, 'not configured');
  } finally {
    if (saved.uri) process.env.MONGODB_URI = saved.uri;
    if (saved.dir) process.env.JOBS_STORE_DIR = saved.dir;
  }
});

test('database itself rejects a duplicate requirement ID (unique index)', async () => {
  const base = { title: 'Race A', slug: 'race-a', requirementId: 'KR-9900', status: 'draft' };
  await store.saveJob({ id: 'race-1', ...base });
  await assert.rejects(store.saveJob({ id: 'race-2', ...base, slug: 'race-b' }), (e) => e.code === 'DUP_requirementId' && e.status === 409);
  await store.deleteJob('race-1');
});

// ---------- auth ----------
test('session cookie is HttpOnly, SameSite=Strict, Secure, scoped to /api/admin', async () => {
  const r = await call(authApi, 'POST', '/api/admin/login', { body: { username: 'Admin', password: process.env.ADMIN_PASSWORD }, auth: false, ip: 'ip-cookie' });
  const c = r.headers.get('set-cookie');
  for (const part of ['HttpOnly', 'SameSite=Strict', 'Secure', 'Path=/api/admin']) assert.match(c, new RegExp(part));
});

test('wrong password is rejected and repeated failures lock the IP', async () => {
  const ip = 'brute-' + ++ipCounter;
  for (let i = 0; i < 5; i++) {
    const r = await call(authApi, 'POST', '/api/admin/login', { body: { username: 'admin', password: 'nope' }, auth: false, ip });
    assert.equal(r.status, 401);
  }
  const locked = await call(authApi, 'POST', '/api/admin/login', { body: { username: 'admin', password: process.env.ADMIN_PASSWORD }, auth: false, ip });
  assert.equal(locked.status, 429, 'even the right password is refused while locked');
});

test('admin endpoints refuse anonymous, tampered and expired sessions', async () => {
  assert.equal((await call(adminApi, 'GET', '/api/admin/jobs', { auth: false })).status, 401);
  const [p, s] = cookie.split('=')[1].split('.');
  const tampered = `kolmag_admin=${p.slice(0, -2)}AA.${s}`;
  assert.equal((await adminApi(new Request(BASE + '/api/admin/jobs', { headers: { cookie: tampered } }))).status, 401);
  assert.equal(verifyToken(issueToken(Date.now() - 13 * 3600 * 1000)), null, 'token older than 12h is invalid');
});

test('mutations require the admin header and same origin', async () => {
  const noHeader = await adminApi(new Request(BASE + '/api/admin/jobs', { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify(validJob()) }));
  assert.equal(noHeader.status, 403);
  const crossSite = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob(), headers: { origin: 'https://evil.example' } });
  assert.equal(crossSite.status, 403);
});

test('me reports the signed-in user; logout clears the cookie', async () => {
  const me = await call(authApi, 'GET', '/api/admin/me');
  assert.equal(me.status, 200); assert.equal(me.data.user, 'admin');
  const out = await call(authApi, 'POST', '/api/admin/logout');
  assert.match(out.headers.get('set-cookie'), /Max-Age=0/);
});

// ---------- validation ----------
test('publishing requires complete details; drafts can be partial', async () => {
  const bad = await call(adminApi, 'POST', '/api/admin/jobs', { body: { title: 'SAP MM', publish: true } });
  assert.equal(bad.status, 422);
  for (const f of ['category', 'location', 'skills', 'summary', 'responsibilities', 'qualifications']) assert.ok(bad.data.details[f], `expects ${f} error`);
  const draft = await call(adminApi, 'POST', '/api/admin/jobs', { body: { title: 'SAP MM' } });
  assert.equal(draft.status, 201); assert.equal(draft.data.job.status, 'draft');
  assert.match(draft.data.job.requirementId, /^KR-\d+$/, 'requirement ID auto-generated');
});

test('rejects bad numbers, inverted ranges and past closing dates', async () => {
  const r = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ minExperience: 8, maxExperience: 3, salaryMinLpa: -1, validThrough: '2020-01-01', publish: true }) });
  assert.equal(r.status, 422);
  assert.ok(r.data.details.maxExperience); assert.ok(r.data.details.salaryMinLpa); assert.ok(r.data.details.validThrough);
});

test('requirement IDs must be unique', async () => {
  const a = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ requirementId: 'KR-7777', publish: true }) });
  assert.equal(a.status, 201);
  const b = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ requirementId: 'kr-7777' }) });
  assert.equal(b.status, 422); assert.match(b.data.details.requirementId, /already used/);
});

test('rejects oversized and malformed bodies', async () => {
  const big = await call(adminApi, 'POST', '/api/admin/jobs', { body: { title: 'x', summary: 'y'.repeat(70000) } });
  assert.equal(big.status, 413);
  const junk = await adminApi(new Request(BASE + '/api/admin/jobs', { method: 'POST', headers: { cookie, 'x-kolmag-admin': '1' }, body: '{not json' }));
  assert.equal(junk.status, 400);
});

// ---------- lifecycle & public visibility ----------
test('full lifecycle: draft → publish → public → archive → closed → unarchive → delete', async () => {
  const created = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ title: 'SAP BTP Developer', requirementId: 'KR-2001', internalNotes: 'client pays 18 LPA' }) });
  const id = created.data.job.id; const slug = created.data.job.slug;
  assert.equal(slug, 'sap-btp-developer-hyderabad-kr-2001');

  let pub = await call(jobsApi, 'GET', '/api/jobs', { auth: false });
  assert.ok(!pub.data.jobs.some((j) => j.id === id), 'draft is not public');
  assert.equal((await call(jobsApi, 'GET', `/api/jobs/${slug}`, { auth: false })).status, 404, 'draft detail is 404');

  const live = await call(adminApi, 'POST', `/api/admin/jobs/${id}/publish`);
  assert.equal(live.data.job.status, 'open'); assert.ok(live.data.job.datePosted);
  pub = await call(jobsApi, 'GET', '/api/jobs', { auth: false });
  const listed = pub.data.jobs.find((j) => j.id === id);
  assert.ok(listed, 'published job is public');
  assert.equal(listed.internalNotes, undefined, 'admin notes never leak');

  await call(adminApi, 'POST', `/api/admin/jobs/${id}/archive`);
  pub = await call(jobsApi, 'GET', '/api/jobs', { auth: false });
  assert.ok(!pub.data.jobs.some((j) => j.id === id), 'archived job leaves the list');
  const detail = await call(jobsApi, 'GET', `/api/jobs/${slug}`, { auth: false });
  assert.equal(detail.status, 200); assert.equal(detail.data.job.status, 'archived', 'archived page still resolves as closed');

  const back = await call(adminApi, 'POST', `/api/admin/jobs/${id}/unarchive`);
  assert.equal(back.data.job.status, 'draft');

  assert.equal((await call(adminApi, 'DELETE', `/api/admin/jobs/${id}`)).status, 200);
  assert.equal((await call(adminApi, 'GET', `/api/admin/jobs/${id}`)).status, 404);
  assert.equal((await call(jobsApi, 'GET', `/api/jobs/${slug}`, { auth: false })).status, 404);
});

test('a live job keeps its URL when edited; a draft follows its title', async () => {
  const d = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ title: 'Java Developer', requirementId: 'KR-3001', category: 'software-engineering' }) });
  const id = d.data.job.id;
  const renamed = await call(adminApi, 'PUT', `/api/admin/jobs/${id}`, { body: validJob({ title: 'Senior Java Developer', requirementId: 'KR-3001', category: 'software-engineering' }) });
  assert.equal(renamed.data.job.slug, 'senior-java-developer-hyderabad-kr-3001');
  await call(adminApi, 'POST', `/api/admin/jobs/${id}/publish`);
  const edited = await call(adminApi, 'PUT', `/api/admin/jobs/${id}`, { body: validJob({ title: 'Lead Java Developer', requirementId: 'KR-3001', category: 'software-engineering' }) });
  assert.equal(edited.data.job.slug, 'senior-java-developer-hyderabad-kr-3001');
  assert.equal(edited.data.job.title, 'Lead Java Developer');
});

test('editing a live job cannot strip required fields', async () => {
  const d = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ requirementId: 'KR-3101', publish: true }) });
  const r = await call(adminApi, 'PUT', `/api/admin/jobs/${d.data.job.id}`, { body: validJob({ requirementId: 'KR-3101', summary: '' }) });
  assert.equal(r.status, 422); assert.ok(r.data.details.summary);
});

test('expired openings drop off the public list automatically', async () => {
  const d = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ requirementId: 'KR-4001', title: 'Expiring Role', publish: true }) });
  // simulate the closing date passing
  const rec = await store.getJob(d.data.job.id); await store.saveJob({ ...rec, validThrough: '2001-01-01' });
  const pub = await call(jobsApi, 'GET', '/api/jobs', { auth: false });
  assert.ok(!pub.data.jobs.some((j) => j.id === d.data.job.id));
  const admin = await call(adminApi, 'GET', `/api/admin/jobs/${d.data.job.id}`);
  assert.equal(admin.data.job.effectiveStatus, 'closed');
});

test('duplicate creates an independent draft with a new requirement ID', async () => {
  const d = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ requirementId: 'KR-5001', publish: true }) });
  const c = await call(adminApi, 'POST', `/api/admin/jobs/${d.data.job.id}/duplicate`);
  assert.equal(c.status, 201); assert.equal(c.data.job.status, 'draft');
  assert.notEqual(c.data.job.id, d.data.job.id); assert.notEqual(c.data.job.requirementId, 'KR-5001');
});

test('script-like input is stored as plain text and control characters are stripped', async () => {
  const r = await call(adminApi, 'POST', '/api/admin/jobs', { body: validJob({ requirementId: 'KR-6001', title: '<script>alert(1)</script> Dev\u0007', publish: true }) });
  assert.equal(r.status, 201);
  assert.equal(r.data.job.title, '<script>alert(1)</script> Dev');
  const xml = await (await sitemap()).text();
  assert.ok(!xml.includes('<script>'), 'sitemap escapes content');
});

test('public API rejects writes; unknown routes 404', async () => {
  assert.equal((await call(jobsApi, 'POST', '/api/jobs', { body: {}, auth: false })).status, 405);
  assert.equal((await call(adminApi, 'POST', '/api/admin/jobs/does-not-exist/archive')).status, 404);
});

test('admin is disabled when no password is configured', async () => {
  const saved = process.env.ADMIN_PASSWORD; delete process.env.ADMIN_PASSWORD;
  try {
    assert.equal((await call(authApi, 'POST', '/api/admin/login', { body: { username: 'admin', password: '' }, auth: false, ip: 'cfg' })).status, 503);
    assert.equal((await call(adminApi, 'GET', '/api/admin/jobs')).status, 503);
  } finally { process.env.ADMIN_PASSWORD = saved; }
});

test('jobs sitemap lists only live openings', async () => {
  const xml = await (await sitemap()).text();
  const pub = await call(jobsApi, 'GET', '/api/jobs', { auth: false });
  assert.equal((xml.match(/<loc>/g) || []).length, pub.data.count);
});
