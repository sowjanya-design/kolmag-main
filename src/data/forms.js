// Form definitions. Used by <SmartForm> in the app AND by scripts/prerender.mjs, which writes
// matching static <form netlify> markup into the built HTML so Netlify Forms detects every field.
// Field names must stay stable once live — they become columns in the submissions export.

const RESUME = { name: 'resume', label: 'Resume', type: 'file', accept: '.pdf,.doc,.docx', maxMB: 5, hint: 'PDF or Word, up to 5 MB.' };
const CONSENT = { name: 'consent', type: 'consent', required: true, label: 'I agree that Kolmag may use these details to respond to this request, as described in the privacy notice.' };

const experience = ['0–1 years', '1–3 years', '3–5 years', '5–8 years', '8–12 years', '12+ years'];
const notice = ['Immediate / serving notice', '15 days', '30 days', '60 days', '90 days'];
const hiringTypes = ['Permanent / full-time', 'Contract (vendor-managed)', 'Contract-to-hire', 'Not sure yet'];

export const forms = {
  employer: {
    title: 'Request talent',
    intro: 'Tell us about the role. We reply with a screening plan and realistic timelines — usually within one business day.',
    submitLabel: 'Send requirement',
    success: 'Thanks — your requirement has been received. A recruiter will contact you to confirm the details.',
    fields: [
      { name: 'company', label: 'Company', required: true },
      { name: 'name', label: 'Your name', required: true },
      { name: 'email', label: 'Work email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'tel', required: true },
      { name: 'role', label: 'Role / job title', required: true },
      { name: 'vacancies', label: 'Number of openings', type: 'number', min: 1, required: true },
      { name: 'skills', label: 'Key skills', required: true, hint: 'e.g. SAP FICO, S/4HANA, product costing' },
      { name: 'location', label: 'Location & work mode', required: true, hint: 'e.g. Hyderabad, hybrid' },
      { name: 'experience', label: 'Experience required', type: 'select', options: experience, required: true },
      { name: 'hiringType', label: 'Hiring type', type: 'select', options: hiringTypes, required: true },
      { name: 'budget', label: 'Budget / salary range', hint: 'Optional — helps us screen realistically.' },
      { name: 'deadline', label: 'Target joining date', type: 'date' },
      { name: 'jd', label: 'Job description', type: 'file', accept: '.pdf,.doc,.docx', maxMB: 5, full: true, hint: 'Optional. PDF or Word, up to 5 MB.' },
      { name: 'notes', label: 'Anything else we should know', type: 'textarea', full: true },
      CONSENT,
    ],
  },
  vendor: {
    title: 'Register as a vendor partner',
    intro: 'Share your business details and the kind of requirements you handle. Commercial terms are discussed privately and agreed in writing.',
    submitLabel: 'Submit registration',
    success: 'Thanks — your registration has been received. Our partnerships team will contact you to discuss scope and terms.',
    fields: [
      { name: 'company', label: 'Vendor company', required: true },
      { name: 'website', label: 'Company website', type: 'url' },
      { name: 'name', label: 'Point of contact', required: true },
      { name: 'designation', label: 'Designation' },
      { name: 'email', label: 'Work email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'tel', required: true },
      { name: 'scope', label: 'Hiring scope', type: 'select', options: ['SAP technical', 'SAP functional', 'SAP technical + functional', 'Other IT', 'SAP + other IT', 'Non-IT'], required: true },
      { name: 'volume', label: 'Expected monthly requirements', type: 'select', options: ['1–5', '6–15', '16–30', '30+'], required: true },
      { name: 'locations', label: 'Typical locations', full: true },
      { name: 'jd', label: 'Sample requirement / JD', type: 'file', accept: '.pdf,.doc,.docx', maxMB: 5, full: true, hint: 'Optional. Share only what you are authorised to share.' },
      { name: 'notes', label: 'Message', type: 'textarea', full: true },
      CONSENT,
    ],
  },
  application: {
    title: 'Apply for this role',
    intro: 'We review every application against the requirement. If your profile fits, a recruiter will contact you before anything is shared with the hiring company.',
    submitLabel: 'Submit application',
    success: 'Application received. If your profile matches, a recruiter will contact you for an HR screen. We never submit your profile without your permission.',
    hidden: ['jobTitle', 'requirementId'],
    fields: [
      { name: 'name', label: 'Full name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'tel', required: true },
      { name: 'location', label: 'Current location', required: true },
      { name: 'experience', label: 'Relevant experience', type: 'select', options: experience, required: true },
      { name: 'notice', label: 'Notice period', type: 'select', options: notice, required: true },
      { name: 'skills', label: 'Key skills', required: true, full: true },
      { ...RESUME, required: true, full: true },
      { name: 'eligibility', label: 'Role-specific questions', type: 'textarea', full: true, hint: 'Answer the eligibility questions listed in the job description, if any.' },
      CONSENT,
    ],
  },
  resume: {
    title: 'Join the talent pool',
    intro: 'We contact you only when an approved requirement matches your profile.',
    submitLabel: 'Submit resume',
    success: 'Thanks — your resume is in our talent pool. We will contact you when a matching approved requirement opens.',
    fields: [
      { name: 'name', label: 'Full name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'tel', required: true },
      { name: 'location', label: 'Current location', required: true },
      { name: 'category', label: 'Primary area', type: 'select', options: ['SAP technical', 'SAP functional', 'Software engineering', 'Cloud & DevOps', 'Cybersecurity', 'Data & AI', 'QA & IT support', 'Non-IT'], required: true },
      { name: 'experience', label: 'Total experience', type: 'select', options: experience, required: true },
      { name: 'skills', label: 'Key skills', required: true },
      { name: 'notice', label: 'Notice period', type: 'select', options: notice, required: true },
      { ...RESUME, required: true, full: true },
      CONSENT,
      { name: 'futureConsent', type: 'consent', label: 'Optional: keep my profile for future opportunities for up to 12 months.' },
    ],
  },
  training: {
    title: 'Training enquiry',
    intro: 'Tell us which track interests you. Training enquiries are handled separately from job applications.',
    submitLabel: 'Send enquiry',
    success: 'Thanks — our academy team will contact you with batch dates and details.',
    fields: [
      { name: 'name', label: 'Full name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'tel', required: true },
      { name: 'track', label: 'Track', type: 'select', options: ['SAP foundations', 'Full-stack web development', 'Python & backend engineering', 'Cybersecurity foundations', 'Cloud & DevOps foundations', 'Data & AI foundations', 'Internship enquiry'], required: true },
      { name: 'status', label: 'Current status', type: 'select', options: ['Student', 'Recent graduate', 'Working professional', 'Career switcher'], required: true },
      { name: 'college', label: 'College / organisation' },
      { name: 'notes', label: 'Questions', type: 'textarea', full: true },
      CONSENT,
    ],
  },
  contact: {
    title: 'General enquiry',
    intro: 'For anything that does not fit the forms above.',
    submitLabel: 'Send message',
    success: 'Thanks — your message has been received. We usually reply within one business day.',
    fields: [
      { name: 'name', label: 'Full name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'tel' },
      { name: 'topic', label: 'Topic', type: 'select', options: ['Technology services', 'Partnership', 'Media', 'Other'], required: true },
      { name: 'message', label: 'Message', type: 'textarea', required: true, full: true },
      CONSENT,
    ],
  },
};
