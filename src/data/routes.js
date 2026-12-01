// Single source of truth for every public URL's metadata.
// Used at runtime by <Seo> and at build time by scripts/prerender.mjs (per-route HTML + sitemap).
import { sapModules, itCategories } from './expertise.js';
import { techServices } from './services.js';
import { articles } from './insights.js';
import { jobs } from './jobs.js';

const S = ' | Kolmag';

export const staticRoutes = {
  '/': {
    title: 'IT & SAP Staffing Services in Hyderabad | Kolmag',
    description: 'Kolmag connects recruitment vendors and employers with screened SAP and IT professionals. Share hiring requirements or explore approved job openings.',
    priority: 1.0,
  },
  '/staffing': { title: 'IT Staffing & Vendor Recruitment Support' + S, description: 'Permanent hiring, vendor recruitment support and technical screening for SAP and IT roles, with documented scorecards on every profile.', priority: 0.9 },
  '/expertise/sap': { title: 'SAP Staffing & Recruitment — Technical and Functional' + S, description: 'Recruitment for SAP BTP, CAP, ABAP/RAP, Fiori, FICO, MM, SD and more. Screened SAP consultants and developers for vendors and employers.', priority: 0.9 },
  '/employers': { title: 'Hire Screened IT & SAP Talent' + S, description: 'Share a hiring requirement and receive a screened shortlist with technical scorecards. Permanent and vendor-managed roles.', priority: 0.8 },
  '/vendors': { title: 'Partner With Us — Vendor Recruitment Support' + S, description: 'Recruitment vendors: share approved requirements and receive duplicate-checked, screened candidate submissions.', priority: 0.8 },
  '/jobs': { title: 'IT & SAP Jobs' + S, description: 'Explore approved SAP and IT job openings shared by our vendor and employer partners, and apply in a few minutes.', priority: 0.9 },
  '/submit-resume': { title: 'Submit Your Resume' + S, description: 'Join the Kolmag talent pool for SAP and IT roles. We contact you only when a matching approved requirement opens.', priority: 0.7 },
  '/careers': { title: 'Careers at Kolmag' + S, description: 'Internal roles at Kolmag. Looking for client or vendor vacancies? Explore our jobs board.', priority: 0.5 },
  '/services': { title: 'Technology Services — Software, Security, Cloud' + S, description: 'Kolmag technology services: software development, cybersecurity, cloud & DevOps and AI/data solutions.', priority: 0.6 },
  '/training': { title: 'Training Academy' + S, description: 'Project-based training in SAP foundations, full-stack development, cybersecurity, cloud and data. Separate from job applications; no placement guarantees.', priority: 0.6 },
  '/about': { title: 'About Kolmag' + S, description: 'How Kolmag works: a recruitment-first company focused on SAP and IT staffing, vendor support and documented technical screening.', priority: 0.6 },
  '/insights': { title: 'Recruitment & SAP Hiring Insights' + S, description: 'Practical guides on SAP hiring, vendor submission processes and IT recruitment in India.', priority: 0.6 },
  '/contact': { title: 'Contact Kolmag' + S, description: 'Contact Kolmag in Hyderabad. Separate routes for employers, vendors, candidates and training enquiries.', priority: 0.7 },
  '/privacy': { title: 'Privacy Notice' + S, description: 'How Kolmag collects, uses, shares and retains personal data, including candidate data.', priority: 0.3 },
  '/terms': { title: 'Terms of Use' + S, description: 'Terms governing use of the Kolmag website.', priority: 0.3 },
};

export function allRoutes() {
  const routes = Object.entries(staticRoutes).map(([path, meta]) => ({ path, ...meta }));
  for (const m of sapModules) {
    routes.push({ path: `/expertise/sap/${m.slug}`, title: `${m.name} Consultant Hiring & Recruitment${S}`, description: `Recruit screened ${m.name} professionals (${m.area.toLowerCase()}). ${m.intro}`, priority: m.phase === 'launch' ? 0.8 : 0.6 });
  }
  for (const c of itCategories) {
    routes.push({ path: `/expertise/${c.slug}`, title: `${c.title} Recruitment${S}`, description: `${c.intro} Screened candidates for vendors and employers: ${c.skills.slice(0, 5).join(', ')}.`, priority: 0.7 });
  }
  for (const s of techServices) {
    routes.push({ path: `/services/${s.slug}`, title: `${s.title} Services${S}`, description: s.summary, priority: 0.5 });
  }
  for (const a of articles) {
    routes.push({ path: `/insights/${a.slug}`, title: a.title + S, description: a.description, priority: 0.6, type: 'article' });
  }
  for (const j of jobs) {
    if (j.status !== 'open') continue;
    routes.push({ path: `/jobs/${j.slug}`, title: `${j.title} — ${j.location}${S}`, description: j.summary.slice(0, 155), priority: 0.7, type: 'job' });
  }
  return routes;
}

export const metaFor = (path) => allRoutes().find((r) => r.path === path);
