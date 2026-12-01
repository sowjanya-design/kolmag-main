// Live vendor / client vacancies shown on /jobs.
//
// RULES (strategy spec section 08):
//  - Publish only genuine requirements that the vendor has approved for publication.
//  - Never disclose the confidential end-client name or commercial terms.
//  - Kolmag is the recruiter, not the employer — keep `hiringOrganization` as the
//    vendor/client name only when they have approved that, otherwise "Confidential client".
//  - When a role closes, set `status: 'closed'` (applications stop, JobPosting markup is removed)
//    and delete it after a few weeks.
//
// Copy the shape from jobs.example.js. An empty list shows a talent-pool call to action.

/** @type {import('./jobs.example.js').Job[]} */
export const jobs = [];

export const isOpen = (j, now = new Date()) => j.status === 'open' && (!j.validThrough || new Date(`${j.validThrough}T23:59:59+05:30`) >= now);
export const openJobs = () => jobs.filter((j) => isOpen(j));
export const findJob = (slug) => jobs.find((j) => j.slug === slug);
