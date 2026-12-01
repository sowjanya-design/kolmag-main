// JobPosting structured data — used on single vacancy pages only (runtime + prerender).
import { site } from '../data/site.js';

const typeMap = { 'Full-time': 'FULL_TIME', Contract: 'CONTRACTOR', 'Contract-to-hire': 'CONTRACTOR' };

export function jobPostingLd(j) {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: j.title,
    description: `<p>${j.summary}</p><h3>Responsibilities</h3><ul>${j.responsibilities.map((r) => `<li>${r}</li>`).join('')}</ul><h3>Qualifications</h3><ul>${j.qualifications.map((r) => `<li>${r}</li>`).join('')}</ul>`,
    identifier: { '@type': 'PropertyValue', name: site.name, value: j.requirementId },
    datePosted: j.datePosted,
    ...(j.validThrough && { validThrough: `${j.validThrough}T23:59:59+05:30` }),
    employmentType: typeMap[j.employmentType] || 'FULL_TIME',
    hiringOrganization: { '@type': 'Organization', name: j.hiringOrganization || 'Confidential client' },
    ...(j.workMode === 'Remote'
      ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'India' } }
      : { jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: j.location, addressCountry: 'IN' } } }),
    experienceRequirements: { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: j.minExperience * 12 },
    skills: j.skills.join(', '),
  };
}
