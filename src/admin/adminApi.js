// Admin API client. The session lives in an HttpOnly cookie, so no token handling here.
export class ApiError extends Error {
  constructor(message, status, details) { super(message); this.status = status; this.details = details || {}; }
}

async function request(method, path, body) {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...(method !== 'GET' && { 'X-Kolmag-Admin': '1' }), ...(body !== undefined && { 'Content-Type': 'application/json' }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status, data.details);
  return data;
}

export const api = {
  me: () => request('GET', '/api/admin/me'),
  login: (username, password) => request('POST', '/api/admin/login', { username, password }),
  logout: () => request('POST', '/api/admin/logout'),
  list: () => request('GET', '/api/admin/jobs').then((d) => d.jobs),
  get: (id) => request('GET', `/api/admin/jobs/${id}`).then((d) => d.job),
  create: (job, publish) => request('POST', '/api/admin/jobs', { ...job, publish }).then((d) => d.job),
  update: (id, job, publish) => request('PUT', `/api/admin/jobs/${id}`, { ...job, publish }).then((d) => d.job),
  action: (id, action) => request('POST', `/api/admin/jobs/${id}/${action}`).then((d) => d.job),
  remove: (id) => request('DELETE', `/api/admin/jobs/${id}`),
};
