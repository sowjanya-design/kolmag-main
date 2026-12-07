// ADMIN jobs API (signed-in admin only)
//   GET    /api/admin/jobs                 → every job incl. drafts/archived + admin notes
//   POST   /api/admin/jobs                 → create { ...job, publish?: boolean }
//   GET    /api/admin/jobs/:id             → one job
//   PUT    /api/admin/jobs/:id             → update { ...job, publish?: boolean }
//   POST   /api/admin/jobs/:id/publish     → make live (validates required fields)
//   POST   /api/admin/jobs/:id/archive     → take offline, keep record (page shows "closed")
//   POST   /api/admin/jobs/:id/unarchive   → back to draft
//   POST   /api/admin/jobs/:id/duplicate   → copy as a new draft
//   DELETE /api/admin/jobs/:id             → delete permanently
import { randomUUID } from 'node:crypto';
import { allJobs, getJob, saveJob, deleteJob } from '../lib/store.mjs';
import { json, fail, readJson, segmentsAfter } from '../lib/http.mjs';
import { requireAdmin } from '../lib/auth.mjs';
import { normalizeJob, validateJob, buildSlug, effectiveStatus } from '../../src/lib/jobSchema.js';

const BASE = '/api/admin/jobs';
const today = () => new Date().toISOString().slice(0, 10);
const withStatus = (j) => ({ ...j, effectiveStatus: effectiveStatus(j) });

function autoRequirementId(jobs) {
  const used = new Set(jobs.map((j) => j.requirementId));
  let n = 1000 + jobs.length;
  while (used.has(`KR-${n}`)) n++;
  return `KR-${n}`;
}

function uniqueSlug(base, jobs, selfId) {
  let slug = base || 'job';
  let i = 2;
  while (jobs.some((j) => j.slug === slug && j.id !== selfId)) slug = `${base}-${i++}`;
  return slug;
}

function checkUnique(job, jobs, selfId) {
  const clash = jobs.find((j) => j.id !== selfId && j.requirementId === job.requirementId);
  return clash ? { requirementId: `Requirement ID ${job.requirementId} is already used by "${clash.title}".` } : {};
}

export default async (req) => {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const [id, action] = segmentsAfter(req, BASE);
    const jobs = await allJobs();

    // Collection
    if (!id) {
      if (req.method === 'GET') {
        const list = jobs.map(withStatus).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
        return json({ jobs: list });
      }
      if (req.method === 'POST') {
        const body = await readJson(req);
        const job = normalizeJob(body);
        if (!job.requirementId) job.requirementId = autoRequirementId(jobs);
        const errors = { ...validateJob(job, { forPublish: !!body.publish }), ...checkUnique(job, jobs) };
        if (Object.keys(errors).length) return fail(422, 'Please fix the highlighted fields.', errors);
        const now = new Date().toISOString();
        const record = {
          id: randomUUID(), ...job, slug: uniqueSlug(buildSlug(job), jobs),
          status: body.publish ? 'open' : 'draft', datePosted: body.publish ? today() : null,
          createdAt: now, updatedAt: now, archivedAt: null,
        };
        await saveJob(record);
        return json({ job: withStatus(record) }, 201);
      }
      return fail(405, 'Method not allowed.');
    }

    const existing = await getJob(id);
    if (!existing) return fail(404, 'Job not found.');
    const now = new Date().toISOString();

    if (!action) {
      if (req.method === 'GET') return json({ job: withStatus(existing) });
      if (req.method === 'DELETE') { await deleteJob(id); return json({ ok: true, deleted: id }); }
      if (req.method === 'PUT') {
        const body = await readJson(req);
        const job = normalizeJob(body);
        if (!job.requirementId) job.requirementId = existing.requirementId;
        const goingLive = body.publish || existing.status === 'open';
        const errors = { ...validateJob(job, { forPublish: goingLive }), ...checkUnique(job, jobs, id) };
        if (Object.keys(errors).length) return fail(422, 'Please fix the highlighted fields.', errors);
        // Keep URLs stable once a job has been public; drafts follow their title.
        const slug = existing.datePosted ? existing.slug : uniqueSlug(buildSlug(job), jobs, id);
        const status = body.publish ? 'open' : existing.status;
        const record = { ...existing, ...job, slug, status, datePosted: status === 'open' ? existing.datePosted || today() : existing.datePosted, updatedAt: now };
        await saveJob(record);
        return json({ job: withStatus(record) });
      }
      return fail(405, 'Method not allowed.');
    }

    if (req.method !== 'POST') return fail(405, 'Method not allowed.');
    switch (action) {
      case 'publish': {
        const errors = validateJob(normalizeJob(existing), { forPublish: true });
        if (Object.keys(errors).length) return fail(422, 'This opening is missing details needed to publish.', errors);
        const record = { ...existing, status: 'open', datePosted: existing.datePosted || today(), archivedAt: null, updatedAt: now };
        await saveJob(record);
        return json({ job: withStatus(record) });
      }
      case 'archive': {
        const record = { ...existing, status: 'archived', archivedAt: now, updatedAt: now };
        await saveJob(record);
        return json({ job: withStatus(record) });
      }
      case 'unarchive': {
        const record = { ...existing, status: 'draft', archivedAt: null, updatedAt: now };
        await saveJob(record);
        return json({ job: withStatus(record) });
      }
      case 'duplicate': {
        const copy = normalizeJob({ ...existing, title: `${existing.title} (copy)`, requirementId: '' });
        copy.requirementId = autoRequirementId(jobs);
        const record = { id: randomUUID(), ...copy, slug: uniqueSlug(buildSlug(copy), jobs), status: 'draft', datePosted: null, createdAt: now, updatedAt: now, archivedAt: null };
        await saveJob(record);
        return json({ job: withStatus(record) }, 201);
      }
      default:
        return fail(404, 'Unknown action.');
    }
  } catch (err) {
    if (err.code === 'DUP_requirementId') return fail(422, 'Please fix the highlighted fields.', { requirementId: err.message });
    if (err.code === 'DUP_slug') return fail(422, 'Please fix the highlighted fields.', { title: err.message });
    if (err.status) return fail(err.status, err.message);
    console.error('admin jobs api', err);
    return fail(500, 'Something went wrong. Please try again.');
  }
};

export const config = { path: ['/api/admin/jobs', '/api/admin/jobs/*'] };
