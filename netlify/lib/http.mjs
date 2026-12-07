// Small HTTP helpers shared by the functions.
export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
  });

export const fail = (status, error, details) => json({ error, ...(details ? { details } : {}) }, status);

export async function readJson(req, maxBytes = 64 * 1024) {
  const text = await req.text();
  if (text.length > maxBytes) throw Object.assign(new Error('Request too large.'), { status: 413 });
  try { return text ? JSON.parse(text) : {}; } catch { throw Object.assign(new Error('Invalid JSON.'), { status: 400 }); }
}

/** Path segments after a base, e.g. ('/api/admin/jobs/abc/archive', '/api/admin/jobs') → ['abc','archive'] */
export const segmentsAfter = (req, base) => new URL(req.url).pathname.replace(/\/+$/, '').slice(base.length).split('/').filter(Boolean).map(decodeURIComponent);

export const clientIp = (req, context) => context?.ip || req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
