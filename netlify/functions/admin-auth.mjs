// ADMIN session
//   POST /api/admin/login   { username, password } → sets session cookie
//   POST /api/admin/logout  → clears it
//   GET  /api/admin/me      → { user } when signed in
import { json, fail, readJson, clientIp } from '../lib/http.mjs';
import {
  adminConfigured, checkCredentials, issueToken, verifyToken, readCookie, sessionCookie, clearCookie,
  loginLocked, recordLoginFailure, clearLoginFailures,
} from '../lib/auth.mjs';

export default async (req, context) => {
  const action = new URL(req.url).pathname.replace(/\/+$/, '').split('/').pop();
  if (!adminConfigured()) return fail(503, 'Admin is not configured. Set ADMIN_PASSWORD in the hosting environment.');

  if (action === 'me' && req.method === 'GET') {
    const session = verifyToken(readCookie(req));
    return session ? json({ user: session.sub, expiresAt: session.exp * 1000 }) : fail(401, 'Not signed in.');
  }

  if (action === 'logout' && req.method === 'POST') {
    return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(req) });
  }

  if (action === 'login' && req.method === 'POST') {
    try { return await login(req, context); } catch (err) {
      console.error('admin login', err);
      return fail(err.status === 503 ? 503 : 500, err.status === 503 ? 'Database unavailable. Try again shortly.' : 'Sign-in failed. Try again.');
    }
  }

  return fail(404, 'Not found.');
};

async function login(req, context) {
  {
    const ip = clientIp(req, context);
    if (await loginLocked(ip)) return fail(429, 'Too many failed attempts. Try again in 15 minutes.');
    let body;
    try { body = await readJson(req, 4096); } catch (e) { return fail(e.status || 400, e.message); }
    if (!checkCredentials(body.username, body.password)) {
      await recordLoginFailure(ip);
      await new Promise((r) => setTimeout(r, 400)); // slow down guessing
      return fail(401, 'Incorrect username or password.');
    }
    await clearLoginFailures(ip);
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(issueToken(), req) });
  }
}

export const config = { path: ['/api/admin/login', '/api/admin/logout', '/api/admin/me'] };
