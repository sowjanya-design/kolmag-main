// JobPosting structured data for Google for Jobs — only for open roles on their own page.
import { site } from '../data/site.js';

const typeMap = { 'Full-time': 'FULL_TIME', Contract: 'CONTRACTOR', 'Contract-to-hire': 'CONTRACTOR' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ul = (items) => `<ul>${items.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`;

export function jobPostingLd(j) {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: j.title,
    description: `<p>${esc(j.summary)}</p><h3>Responsibilities</h3>${ul(j.responsibilities)}<h3>Qualifications</h3>${ul(j.qualifications)}`,
    identifier: { '@type': 'PropertyValue', name: site.name, value: j.requirementId },
    datePosted: j.datePosted,
    ...(j.validThrough && { validThrough: `${j.validThrough}T23:59:59+05:30` }),
    employmentType: typeMap[j.employmentType] || 'FULL_TIME',
    hiringOrganization: { '@type': 'Organization', name: j.hiringOrganization || 'Confidential client' },
    ...(j.workMode === 'Remote'
      ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'India' } }
      : { jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: j.location, addressCountry: 'IN' } } }),
    ...(j.salaryMinLpa != null && {
      baseSalary: {
        '@type': 'MonetaryAmount', currency: 'INR',
        value: { '@type': 'QuantitativeValue', unitText: 'YEAR', minValue: j.salaryMinLpa * 100000, ...(j.salaryMaxLpa != null && { maxValue: j.salaryMaxLpa * 100000 }) },
      },
    }),
    ...(j.openings > 1 && { totalJobOpenings: j.openings }),
    experienceRequirements: { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: (j.minExperience || 0) * 12 },
    skills: j.skills.join(', '),
    directApply: true,
  };
}
