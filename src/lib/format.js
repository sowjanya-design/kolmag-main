export const expLabel = (j) => (j.maxExperience ? `${j.minExperience}–${j.maxExperience} yrs` : `${j.minExperience}+ yrs`);

// Category → icon name for expertise cards
export const categoryIcon = {
  'software-engineering': 'code', 'cloud-devops': 'cloud', cybersecurity: 'shield', 'data-ai': 'database',
  'qa-support': 'bug', 'non-it': 'office', sap: 'layers',
};
