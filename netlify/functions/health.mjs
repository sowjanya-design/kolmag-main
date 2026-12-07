// GET /api/health — quick deploy check: is the database configured and reachable?
// Reveals no secrets: only the backend type and whether a query succeeded.
import { allJobs, backendName } from '../lib/store.mjs';
import { json } from '../lib/http.mjs';
import { adminConfigured } from '../lib/auth.mjs';

export default async () => {
  const started = Date.now();
  let database = 'ok';
  try { await allJobs(); } catch (e) { database = e.code === 'DB_UNCONFIGURED' ? 'not configured' : 'unreachable'; }
  const ok = database === 'ok';
  return json({ ok, backend: backendName(), database, adminConfigured: adminConfigured(), ms: Date.now() - started }, ok ? 200 : 503);
};

export const config = { path: '/api/health' };
