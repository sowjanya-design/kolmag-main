// Job opening schema — shared by the admin editor (browser) and the API (Netlify Functions),
// so validation rules are identical on both sides. Plain ESM, no browser or Node APIs.

export const CATEGORIES = [
  { value: 'sap', label: 'SAP' },
  { value: 'software-engineering', label: 'Software engineering' },
  { value: 'cloud-devops', label: 'Cloud & DevOps' },
  { value: 'cybersecurity', label: 'Cybersecurity' },
  { value: 'data-ai', label: 'Data & AI' },
  { value: 'qa-support', label: 'QA & IT support' },
  { value: 'non-it', label: 'Non-IT' },
];
export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Contract', 'Contract-to-hire'];
export const STATUSES = ['draft', 'open', 'archived'];

export const categoryLabel = (v) => CATEGORIES.find((c) => c.value === v)?.label || v;

const LIMITS = {
  title: 120, requirementId: 40, location: 80, hiringOrganization: 120, summary: 1200,
  listItem: 400, listMax: 20, skill: 40, skillsMax: 20, internalNotes: 2000,
};

// eslint-disable-next-line no-control-regex -- strip control characters from admin input
const str = (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : '');
const list = (v, max, each) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split('\n') : [])
  .map(str).filter(Boolean).slice(0, max).map((s) => s.slice(0, each));
const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Normalise untrusted input into a clean job draft (no validation errors thrown). */
export function normalizeJob(input = {}) {
  const skills = [...new Set(list(input.skills, LIMITS.skillsMax, LIMITS.skill).map((s) => s.replace(/,/g, '')))];
  return {
    title: str(input.title).slice(0, LIMITS.title),
    requirementId: str(input.requirementId).toUpperCase().replace(/\s+/g, '-').slice(0, LIMITS.requirementId),
    category: str(input.category),
    skills,
    location: str(input.location).slice(0, LIMITS.location),
    workMode: str(input.workMode),
    employmentType: str(input.employmentType),
    minExperience: num(input.minExperience),
    maxExperience: num(input.maxExperience),
    salaryMinLpa: num(input.salaryMinLpa),
    salaryMaxLpa: num(input.salaryMaxLpa),
    openings: num(input.openings) ?? 1,
    hiringOrganization: str(input.hiringOrganization).slice(0, LIMITS.hiringOrganization) || 'Confidential client',
    validThrough: str(input.validThrough) || null,
    summary: str(input.summary).slice(0, LIMITS.summary),
    responsibilities: list(input.responsibilities, LIMITS.listMax, LIMITS.listItem),
    qualifications: list(input.qualifications, LIMITS.listMax, LIMITS.listItem),
    eligibility: list(input.eligibility, 8, LIMITS.listItem),
    internalNotes: str(input.internalNotes).slice(0, LIMITS.internalNotes),
  };
}

/**
 * Validate a normalised job. `forPublish` applies the stricter rules needed for a live opening.
 * Returns an object of field → message (empty when valid).
 */
export function validateJob(job, { forPublish = false, today = new Date().toISOString().slice(0, 10) } = {}) {
  const e = {};
  if (job.title.length < 3) e.title = 'Enter a job title (at least 3 characters).';
  if (job.requirementId && !/^[A-Z0-9][A-Z0-9-]{1,39}$/.test(job.requirementId)) e.requirementId = 'Use letters, numbers and hyphens only (e.g. KR-1042).';
  if (job.category && !CATEGORIES.some((c) => c.value === job.category)) e.category = 'Choose a category.';
  if (job.workMode && !WORK_MODES.includes(job.workMode)) e.workMode = 'Choose a work mode.';
  if (job.employmentType && !EMPLOYMENT_TYPES.includes(job.employmentType)) e.employmentType = 'Choose an employment type.';
  for (const k of ['minExperience', 'maxExperience', 'salaryMinLpa', 'salaryMaxLpa', 'openings']) {
    const v = job[k];
    if (v !== null && (!Number.isFinite(v) || v < 0 || v > (k === 'openings' ? 500 : 200))) e[k] = 'Enter a valid number.';
  }
  if (job.openings !== null && Number.isFinite(job.openings) && job.openings < 1) e.openings = 'At least 1 opening.';
  if (!e.minExperience && !e.maxExperience && job.maxExperience !== null && job.minExperience !== null && job.maxExperience < job.minExperience) e.maxExperience = 'Must be at least the minimum.';
  if (!e.salaryMinLpa && !e.salaryMaxLpa && job.salaryMaxLpa !== null && job.salaryMinLpa !== null && job.salaryMaxLpa < job.salaryMinLpa) e.salaryMaxLpa = 'Must be at least the minimum.';
  if (job.validThrough && !isDate(job.validThrough)) e.validThrough = 'Enter a valid date.';

  if (forPublish) {
    if (!job.category) e.category = 'Choose a category.';
    if (!job.location) e.location = 'Enter a location (or "Remote").';
    if (!job.workMode) e.workMode = 'Choose a work mode.';
    if (!job.employmentType) e.employmentType = 'Choose an employment type.';
    if (job.minExperience === null) e.minExperience = 'Enter minimum experience.';
    if (job.skills.length < 1) e.skills = 'Add at least one skill.';
    if (job.summary.length < 40) e.summary = 'Write a summary of at least 40 characters.';
    if (job.responsibilities.length < 1) e.responsibilities = 'Add at least one responsibility.';
    if (job.qualifications.length < 1) e.qualifications = 'Add at least one qualification.';
    if (job.validThrough && isDate(job.validThrough) && job.validThrough < today) e.validThrough = 'The closing date is in the past.';
  }
  return e;
}

export const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export const buildSlug = (job) => slugify([job.title, job.location, job.requirementId].filter(Boolean).join(' '));

/** Status a visitor sees: an open job past its closing date is 'closed'. */
export function effectiveStatus(job, now = new Date()) {
  if (job.status === 'open' && job.validThrough && new Date(`${job.validThrough}T23:59:59+05:30`) < now) return 'closed';
  return job.status;
}

/** Fields safe to show the public (drops admin-only notes and audit fields). */
export function publicJob(job, now = new Date()) {
  // eslint-disable-next-line no-unused-vars
  const { internalNotes, createdAt, updatedAt, archivedAt, ...rest } = job;
  return { ...rest, status: effectiveStatus(job, now) };
}
