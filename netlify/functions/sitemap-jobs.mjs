// Live sitemap of open job pages, so new openings are discoverable without a rebuild.
import { allJobs } from '../lib/store.mjs';
import { publicJob } from '../../src/lib/jobSchema.js';

const SITE = 'https://kolmagtech.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export default async () => {
  let jobs = [];
  try { jobs = (await allJobs()).map((j) => publicJob(j)).filter((j) => j.status === 'open'); } catch (e) { console.error(e); }
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${jobs.map((j) => `  <url><loc>${SITE}/jobs/${esc(j.slug)}</loc><lastmod>${esc(j.datePosted || '')}</lastmod><priority>0.7</priority></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
};

export const config = { path: '/sitemap-jobs.xml' };
