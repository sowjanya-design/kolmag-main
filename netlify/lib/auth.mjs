// Admin authentication.
//  - Password comes from the ADMIN_PASSWORD environment variable (set in Netlify → Site settings).
//  - On login we issue a signed session token (HMAC-SHA256) in an HttpOnly, SameSite=Strict cookie
//    scoped to /api/admin, valid for 12 hours. No session table needed.
//  - Mutating requests must also send the X-Kolmag-Admin header (blocks cross-site form posts).
//  - Repeated wrong passwords from one IP are locked out for 15 minutes.
import { createHmac, createHash, timingSafeEqual, randomBytes } from 'node:crypto';
import { getLogin, setLogin, clearLogin } from './store.mjs';
import { fail } from './http.mjs';

export const COOKIE = 'kolmag_admin';
const TTL_SECONDS = 12 * 60 * 60;
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

const b64u = (buf) => Buffer.from(buf).toString('base64url');
const env = (k) => (typeof Netlify !== 'undefined' ? Netlify.env.get(k) : undefined) ?? process.env[k];

export const adminConfigured = () => Boolean(env('ADMIN_PASSWORD'));
const adminUser = () => (env('ADMIN_USERNAME') || 'admin').toLowerCase();

function secret() {
  const s = env('ADMIN_SESSION_SECRET');
  if (s && s.length >= 32) return s;
  // Fallback: derived from the password, so changing the password also signs everyone out.
  return createHash('sha256').update(`kolmag-session:${env('ADMIN_PASSWORD') || ''}`).digest('hex');
}

const sign = (payload) => b64u(createHmac('sha256', secret()).update(payload).digest());

export function issueToken(now = Date.now()) {
  const payload = b64u(JSON.stringify({ sub: adminUser(), iat: Math.floor(now / 1000), exp: Math.floor(now / 1000) + TTL_SECONDS, n: b64u(randomBytes(8)) }));
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token, now = Date.now()) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig || '');
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (!data.exp || data.exp * 1000 < now || data.sub !== adminUser()) return null;
    return data;
  } catch { return null; }
}

const safeEqual = (a, b) => {
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
};

export const checkCredentials = (username, password) =>
  adminConfigured() && safeEqual(String(username || '').trim().toLowerCase(), adminUser()) && safeEqual(password || '', env('ADMIN_PASSWORD'));

export function readCookie(req, name = COOKIE) {
  const raw = req.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function sessionCookie(token, req) {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${TTL_SECONDS}${secure}`;
}
export function clearCookie(req) {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

/** Returns a Response to send back if the request is NOT an authorised admin request, else null. */
export function requireAdmin(req) {
  if (!adminConfigured()) return fail(503, 'Admin is not configured. Set ADMIN_PASSWORD in the hosting environment.');
  if (!verifyToken(readCookie(req))) return fail(401, 'Please sign in.');
  if (req.method !== 'GET' && req.headers.get('x-kolmag-admin') !== '1') return fail(403, 'Missing admin request header.');
  const origin = req.headers.get('origin');
  if (origin && req.method !== 'GET' && new URL(origin).host !== new URL(req.url).host) return fail(403, 'Cross-site request blocked.');
  return null;
}

// --- login throttling (per IP; records expire automatically) ---
export async function loginLocked(ip, now = Date.now()) {
  const rec = await getLogin(ip);
  return Boolean(rec && rec.fails >= MAX_FAILS && now - rec.first < LOCK_MS);
}
export async function recordLoginFailure(ip, now = Date.now()) {
  const rec = await getLogin(ip);
  const fresh = !rec || now - rec.first >= LOCK_MS;
  await setLogin(ip, { fails: fresh ? 1 : rec.fails + 1, first: fresh ? now : rec.first }, LOCK_MS);
}
export async function clearLoginFailures(ip) { await clearLogin(ip); }
