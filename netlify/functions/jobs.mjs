// PUBLIC jobs API
//   GET /api/jobs          → all live openings (status open, not past closing date), newest first
//   GET /api/jobs/:slug    → one opening (open or closed/archived; drafts are never public)
import { allJobs } from '../lib/store.mjs';
import { json, fail, segmentsAfter } from '../lib/http.mjs';
import { publicJob } from '../../src/lib/jobSchema.js';

export default async (req) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405, 'Method not allowed.');
  try {
    const [slug] = segmentsAfter(req, '/api/jobs');
    const jobs = await allJobs();
    if (slug) {
      const job = jobs.find((j) => j.slug === slug && j.status !== 'draft');
      return job ? json({ job: publicJob(job) }) : fail(404, 'Job not found.');
    }
    const live = jobs.map((j) => publicJob(j)).filter((j) => j.status === 'open')
      .sort((a, b) => (b.datePosted || '').localeCompare(a.datePosted || ''));
    return json({ jobs: live, count: live.length });
  } catch (err) {
    console.error('jobs api', err);
    return fail(err.status === 503 ? 503 : 500, 'Could not load jobs.');
  }
};

export const config = { path: ['/api/jobs', '/api/jobs/*'] };
