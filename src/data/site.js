// Company facts shown across the site.
// Everything here must be verified by management before launch (see README → "Before launch").
export const site = {
  name: 'Kolmag',
  legalName: 'Kolmag Cyber Technologies',
  url: 'https://kolmagtech.com',
  email: 'contact@kolmagtech.com',
  careersEmail: 'career@kolmagtech.com', // jobs, resumes, applications and internal hiring
  phone: '+91 63096 49554',
  phoneHref: '+916309649554',
  city: 'Hyderabad',
  region: 'Telangana',
  country: 'India',
  // Leave empty until verified. Footer and schema skip empty values.
  streetAddress: '',
  postalCode: '',
  social: {
    linkedin: '',
  },
  tagline: 'IT & SAP staffing, vendor recruitment support and technical screening.',
};

// Where each website form is emailed. Change an address here to route a form elsewhere.
export const formRecipients = {
  employer: 'career@kolmagtech.com',
  vendor: 'career@kolmagtech.com',
  application: 'career@kolmagtech.com',
  resume: 'career@kolmagtech.com',
  training: 'career@kolmagtech.com',
  contact: 'career@kolmagtech.com',
};

export const primaryNav = [
  { label: 'Staffing', to: '/staffing' },
  {
    label: 'Expertise',
    to: '/expertise/sap',
    children: [
      { label: 'SAP recruitment', to: '/expertise/sap', note: 'Technical & functional' },
      { label: 'Software engineering', to: '/expertise/software-engineering' },
      { label: 'Cloud & DevOps', to: '/expertise/cloud-devops' },
      { label: 'Cybersecurity', to: '/expertise/cybersecurity' },
      { label: 'Data & AI', to: '/expertise/data-ai' },
      { label: 'QA & IT support', to: '/expertise/qa-support' },
      { label: 'Non-IT recruitment', to: '/expertise/non-it' },
    ],
  },
  { label: 'Jobs', to: '/jobs' },
  { label: 'Vendors', to: '/vendors' },
  {
    label: 'Company',
    to: '/about',
    children: [
      { label: 'About Kolmag', to: '/about' },
      { label: 'Technology services', to: '/services' },
      { label: 'Training academy', to: '/training' },
      { label: 'Insights', to: '/insights' },
      { label: 'Careers at Kolmag', to: '/careers' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];
