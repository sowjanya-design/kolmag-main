// Staffing models from the strategy spec (section 04).
// `conditional: true` = publish only once the stated prerequisite is in place.
export const staffingModels = [
  {
    id: 'permanent',
    icon: 'briefcase',
    title: 'Permanent & lateral hiring',
    summary: 'We source and screen candidates for full-time roles and present a shortlist your panel can interview with confidence.',
    points: ['Role intake and JD refinement', 'Targeted sourcing for niche skills', 'HR + technical screening before submission'],
  },
  {
    id: 'vendor-support',
    icon: 'handshake',
    title: 'Vendor recruitment support',
    summary: 'Recruitment vendors share approved requirements; we fulfil them with screened profiles under one requirement ID, so nothing is submitted twice.',
    points: ['Approved requirements only', 'Duplicate-checked submissions', 'Status updates through to joining'],
  },
  {
    id: 'screening',
    icon: 'clipboard',
    title: 'Technical screening',
    summary: 'Role-specific assessments with a documented scorecard, so every profile you receive comes with evidence, not just a CV.',
    points: ['Role-specific rubrics', 'Scenario and debugging questions', 'Written evaluation notes'],
  },
  {
    id: 'contract',
    icon: 'file',
    title: 'Contract & contract-to-hire sourcing',
    summary: 'Sourcing for vendor-managed contract and C2H positions. Payroll and statutory employment remain with the vendor or client.',
    points: ['Short-notice availability checks', 'Rate and notice-period alignment', 'Handover to the managing vendor'],
    conditional: true,
  },
  {
    id: 'volume',
    icon: 'users',
    title: 'Bulk, fresher & RPO hiring',
    summary: 'Drive-based and volume hiring where recruiter capacity and commercial scope have been agreed up front.',
    points: ['Scope agreed before kickoff', 'Structured assessment rounds', 'Weekly pipeline reporting'],
    conditional: true,
  },
  {
    id: 'non-it',
    icon: 'building',
    title: 'Non-IT recruitment',
    summary: 'Healthcare operations, BPO, finance, HR and business support roles, where relevant to the requirement.',
    points: ['Operations and support roles', 'Finance and HR positions', 'Process-driven screening'],
  },
];

export const operatingModel = [
  { step: 'Requirement', text: 'A vendor or employer shares a genuine, approved job requirement.' },
  { step: 'Publish', text: 'Approved roles are published with confidential details removed.' },
  { step: 'Source', text: 'Candidates apply or are sourced from our screened talent pool.' },
  { step: 'Screen', text: 'Recruiters run HR screening, then a role-specific technical screen.' },
  { step: 'Submit', text: 'Qualified profiles are submitted with a scorecard and notes.' },
  { step: 'Interview', text: 'Vendor or client interviews; we coordinate schedules and feedback.' },
  { step: 'Join', text: 'Offer, joining and follow-up through the agreed guarantee period.' },
];

export const screeningScorecard = [
  { criterion: 'Core module expertise and role relevance', weight: 35 },
  { criterion: 'Practical scenario, debugging or configuration', weight: 30 },
  { criterion: 'Project experience and communication', weight: 20 },
  { criterion: 'Availability and role-specific requirements', weight: 15 },
];

export const hiringUseCases = [
  { title: 'Niche SAP roles', text: 'BTP, CAP, RAP, Integration Suite and S/4HANA functional roles where generic sourcing returns noise.' },
  { title: 'Rapid sourcing', text: 'Short-notice requirements where a vendor needs a screened shortlist within days, not weeks.' },
  { title: 'Volume recruitment', text: 'Multiple openings for one skill family, run as a structured pipeline with weekly reporting.' },
];
