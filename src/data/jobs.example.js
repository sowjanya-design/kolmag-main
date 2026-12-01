// TEMPLATE ONLY — these are not real vacancies and are never shown on the live site.
// Copy an object into jobs.js and replace every field with the approved requirement.

/**
 * @typedef {Object} Job
 * @property {string} slug            URL part: role + location + requirement ID, e.g. 'sap-fico-consultant-hyderabad-kr1024'
 * @property {string} requirementId   Master requirement ID shared across brands (prevents duplicate submissions)
 * @property {'open'|'closed'} status
 * @property {string} title
 * @property {string} category        'sap' | an itCategories slug
 * @property {string[]} skills
 * @property {string} location        City, or 'Remote'
 * @property {'On-site'|'Hybrid'|'Remote'} workMode
 * @property {'Full-time'|'Contract'|'Contract-to-hire'} employmentType
 * @property {number} minExperience   Years
 * @property {number} [maxExperience]
 * @property {string} hiringOrganization  Approved display name, or 'Confidential client'
 * @property {string} datePosted      ISO date
 * @property {string} [validThrough]  ISO date — applications close after this
 * @property {string} summary
 * @property {string[]} responsibilities
 * @property {string[]} qualifications
 * @property {string[]} [eligibility] Role-specific questions shown on the apply form
 */

/** @type {Job[]} */
export const exampleJobs = [
  {
    slug: 'sap-fico-consultant-hyderabad-kr0000',
    requirementId: 'KR-0000',
    status: 'open',
    title: 'SAP FICO Consultant (TEMPLATE)',
    category: 'sap',
    skills: ['FICO', 'S/4HANA', 'Product costing'],
    location: 'Hyderabad',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    minExperience: 5,
    maxExperience: 8,
    hiringOrganization: 'Confidential client',
    datePosted: '2026-12-01',
    validThrough: '2026-12-31',
    summary: 'Template description — replace with the approved job description.',
    responsibilities: ['Replace with approved responsibilities'],
    qualifications: ['Replace with approved qualifications'],
    eligibility: ['Are you available to join within 30 days?'],
  },
];
