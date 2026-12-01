// Technology delivery services — a secondary service line, kept separate from recruitment.
// Publish delivery claims only where Kolmag can support them (strategy spec section 02).
export const techServices = [
  {
    slug: 'software-development',
    icon: 'code',
    title: 'Software development',
    summary: 'Web applications, internal tools and integrations built with modern, maintainable stacks.',
    offerings: ['Web and mobile application development', 'API design and system integration', 'Modernisation of legacy applications', 'Maintenance and support'],
    approach: ['Discovery and scope definition', 'Iterative delivery in short sprints', 'Code review, testing and documentation', 'Handover with support options'],
  },
  {
    slug: 'cybersecurity',
    icon: 'shield',
    title: 'Cybersecurity',
    summary: 'Security reviews and hardening to reduce risk across applications and infrastructure.',
    offerings: ['Application security review', 'Vulnerability assessment (authorised scope)', 'Security hardening and configuration review', 'Security awareness for teams'],
    approach: ['Agree scope and written authorisation', 'Assess and document findings by severity', 'Remediation guidance', 'Re-test after fixes'],
  },
  {
    slug: 'cloud-devops',
    icon: 'cloud',
    title: 'Cloud & DevOps',
    summary: 'Cloud setup, CI/CD pipelines and infrastructure automation for reliable releases.',
    offerings: ['Cloud environment setup on AWS, Azure or GCP', 'CI/CD pipeline implementation', 'Infrastructure as code', 'Monitoring and backup setup'],
    approach: ['Assess current hosting and constraints', 'Design a right-sized target setup', 'Automate builds and deployments', 'Document runbooks'],
  },
  {
    slug: 'ai-data',
    icon: 'spark',
    title: 'AI & data solutions',
    summary: 'Practical data and AI features — reporting, automation and assistant workflows.',
    offerings: ['Dashboards and reporting', 'Workflow automation', 'AI assistant prototypes', 'Data pipeline setup'],
    approach: ['Identify a measurable use case', 'Prototype with real data', 'Review accuracy with humans in the loop', 'Production hardening'],
  },
];

export const findService = (slug) => techServices.find((s) => s.slug === slug);
