// Recruitment expertise taxonomy (strategy spec section 04).
// This describes the talent we RECRUIT — not implementation services Kolmag delivers.

export const sapGroups = [
  {
    id: 'technical',
    title: 'SAP technical',
    text: 'Developers, integration and platform specialists for S/4HANA and BTP landscapes.',
    skills: ['BTP', 'CAP (CAPM)', 'ABAP on S/4HANA', 'RAP', 'Fiori', 'SAPUI5', 'OData', 'HANA Cloud', 'Integration Suite / CPI', 'Basis', 'Security & GRC'],
  },
  {
    id: 'functional',
    title: 'SAP functional',
    text: 'Consultants who configure and run core business processes.',
    skills: ['FICO', 'MM', 'SD', 'PP', 'EWM', 'QM', 'PM / EAM', 'TM'],
  },
  {
    id: 'specialist',
    title: 'SAP specialist',
    text: 'Line-of-business clouds and analytics, subject to recruiter capability for the role.',
    skills: ['SuccessFactors', 'Ariba', 'SAP Analytics Cloud', 'Datasphere', 'Build Process Automation', 'SAP Business AI'],
  },
];

// Module landing pages. `phase: 'launch'` modules are featured; 'expansion' are listed.
export const sapModules = [
  {
    slug: 'fico',
    code: 'FICO',
    name: 'SAP FICO',
    area: 'Finance and controlling',
    phase: 'launch',
    intro: 'Finance and controlling consultants for S/4HANA and ECC landscapes, from general ledger design to product costing.',
    roles: ['FICO functional consultant', 'S/4HANA Finance lead', 'Controlling (CO-PA / product costing) consultant', 'FICO support analyst'],
    skills: ['GL, AP, AR and asset accounting', 'New GL / universal journal (ACDOCA)', 'Cost centre and profit centre accounting', 'Product costing and CO-PA', 'Integration with MM and SD', 'Month-end and year-end close'],
    screening: ['Explain the posting logic behind a goods receipt and invoice receipt', 'Walk through a period-end close they have run', 'Troubleshoot an account determination error', 'Describe one S/4HANA Finance change versus ECC'],
  },
  {
    slug: 'mm',
    code: 'MM',
    name: 'SAP MM',
    area: 'Procurement and inventory',
    phase: 'launch',
    intro: 'Materials management consultants covering procure-to-pay, inventory and valuation.',
    roles: ['MM functional consultant', 'Procurement / P2P lead', 'Inventory management analyst', 'MM support consultant'],
    skills: ['Procure-to-pay cycle', 'Release strategies', 'Inventory management and valuation', 'Pricing procedures', 'Split valuation', 'Integration with FI and WM/EWM'],
    screening: ['Configure a release strategy for purchase orders', 'Explain movement types and their FI impact', 'Debug an output determination issue', 'Describe a P2P rollout they supported'],
  },
  {
    slug: 'sd',
    code: 'SD',
    name: 'SAP SD',
    area: 'Sales and distribution',
    phase: 'launch',
    intro: 'Sales and distribution consultants for order-to-cash, pricing and billing.',
    roles: ['SD functional consultant', 'Order-to-cash lead', 'Pricing and billing specialist', 'SD support consultant'],
    skills: ['Order-to-cash cycle', 'Pricing procedures and condition techniques', 'Billing and credit management', 'Shipping and delivery processing', 'Output determination', 'Integration with FI and MM'],
    screening: ['Build a pricing procedure for a given scenario', 'Explain copy control between documents', 'Resolve a billing block issue', 'Describe an O2C process they owned'],
  },
  {
    slug: 'pp', code: 'PP', name: 'SAP PP', area: 'Production planning', phase: 'expansion',
    intro: 'Production planning consultants for discrete, process and repetitive manufacturing on S/4HANA and ECC.',
    roles: ['PP functional consultant', 'MRP / supply planning specialist', 'PP-PI (process industries) consultant', 'Manufacturing support analyst'],
    skills: ['MRP and MRP Live on S/4HANA', 'Demand management and planned independent requirements', 'BOMs, routings, work centres and master recipes', 'Production and process orders', 'Capacity planning and levelling', 'Integration with MM, QM and CO (product costing)'],
    screening: ['Explain an MRP run and interpret its exception messages', 'Configure a production order type and its scheduling', 'Troubleshoot a missing-component issue at order release', 'Walk through a manufacturing rollout they supported'],
  },
  {
    slug: 'ewm', code: 'EWM', name: 'SAP EWM', area: 'Warehouse management', phase: 'expansion',
    intro: 'Extended warehouse management consultants for embedded and decentralised EWM, including migrations from WM.',
    roles: ['EWM functional consultant', 'Warehouse solution lead', 'WM-to-EWM migration consultant', 'EWM support analyst'],
    skills: ['Inbound, outbound and internal warehouse processes', 'Storage types, bins and putaway strategies', 'Wave management and picking', 'Warehouse tasks, orders and process-oriented storage control', 'RF framework and labour management', 'Integration with MM, SD and TM'],
    screening: ['Design a putaway strategy for a given warehouse layout', 'Explain the warehouse task lifecycle end to end', 'Troubleshoot a delivery stuck before goods issue', 'Describe an embedded vs decentralised EWM decision'],
  },
  {
    slug: 'qm', code: 'QM', name: 'SAP QM', area: 'Quality management', phase: 'expansion',
    intro: 'Quality management consultants for inspection planning, results recording and quality notifications.',
    roles: ['QM functional consultant', 'Quality systems analyst', 'QM support consultant'],
    skills: ['Inspection types, lots and plans', 'Master inspection characteristics and sampling', 'Results recording and usage decisions', 'Quality notifications and certificates', 'Batch management integration', 'Integration with MM, PP and SD'],
    screening: ['Configure an inspection type for goods receipt', 'Explain usage decisions and their stock postings', 'Set up a sampling procedure', 'Walk through a quality notification process'],
  },
  {
    slug: 'pm-eam', code: 'PM/EAM', name: 'SAP PM / EAM', area: 'Asset maintenance', phase: 'expansion',
    intro: 'Plant maintenance and enterprise asset management consultants for preventive and corrective maintenance.',
    roles: ['PM / EAM functional consultant', 'Maintenance planning specialist', 'Asset management support analyst'],
    skills: ['Functional locations and equipment hierarchies', 'Maintenance plans and task lists', 'Notifications and work orders', 'Order settlement and costing', 'Measuring points and counters', 'Integration with MM, CO and FI-AA'],
    screening: ['Set up a time- or counter-based preventive maintenance plan', 'Explain maintenance order settlement', 'Troubleshoot a plan that is not generating calls', 'Describe a maintenance process they supported'],
  },
  {
    slug: 'tm', code: 'TM', name: 'SAP TM', area: 'Transport management', phase: 'expansion',
    intro: 'Transportation management consultants for freight planning, carrier selection and freight settlement.',
    roles: ['TM functional consultant', 'Logistics solution consultant', 'TM support analyst'],
    skills: ['Freight units and freight orders', 'Transportation planning and optimisation', 'Carrier selection and tendering', 'Charge calculation and freight settlement', 'Integration with SD, MM and EWM', 'Embedded TM on S/4HANA'],
    screening: ['Explain freight unit building rules', 'Walk through charge calculation and settlement', 'Configure a carrier selection scenario', 'Describe a transport planning process they owned'],
  },
  { slug: 'btp', code: 'BTP', name: 'SAP BTP & CAP', area: 'Business Technology Platform', phase: 'launch',
    intro: 'Cloud developers and architects building side-by-side extensions on SAP BTP.',
    roles: ['BTP developer', 'CAP (Node.js / Java) developer', 'BTP solution architect', 'Integration Suite developer'],
    skills: ['CAP with Node.js or Java', 'Fiori elements and SAPUI5', 'HANA Cloud', 'Integration Suite / CPI', 'XSUAA and destinations', 'CI/CD on BTP'],
    screening: ['Model a CDS entity and expose an OData service', 'Explain role collections and XSUAA', 'Debug a destination connectivity issue', 'Describe a deployed MTA they built'] },
  { slug: 'abap', code: 'ABAP', name: 'SAP ABAP & RAP', area: 'S/4HANA development', phase: 'launch',
    intro: 'ABAP developers for classic, OO and RESTful ABAP on S/4HANA.',
    roles: ['ABAP developer', 'S/4HANA RAP developer', 'ABAP technical lead'],
    skills: ['ABAP OO', 'CDS views and AMDP', 'RAP business objects', 'BAdIs and enhancements', 'OData services', 'Performance tuning'],
    screening: ['Build a RAP business object with a validation', 'Optimise a slow SELECT', 'Explain clean core and released APIs', 'Walk through an enhancement they delivered'] },
];

export const itCategories = [
  {
    slug: 'software-engineering',
    title: 'Software engineering',
    intro: 'Developers across modern web, backend and enterprise stacks.',
    skills: ['Java', '.NET', 'Python', 'React', 'Angular', 'Node.js', 'Full-stack', 'Mobile'],
    roles: ['Backend engineer', 'Frontend engineer', 'Full-stack developer', 'Technical lead'],
    screening: ['Live problem-solving in the target language', 'Code review of a short sample', 'System design discussion for senior roles'],
  },
  {
    slug: 'cloud-devops',
    title: 'Cloud & DevOps',
    intro: 'Engineers who build, automate and run cloud infrastructure.',
    skills: ['AWS', 'Azure', 'GCP', 'Kubernetes', 'Terraform', 'CI/CD', 'Linux', 'Observability'],
    roles: ['DevOps engineer', 'Cloud engineer', 'SRE', 'Platform engineer'],
    screening: ['Troubleshoot a failing deployment pipeline', 'Design an IaC module', 'Incident walkthrough'],
  },
  {
    slug: 'cybersecurity',
    title: 'Cybersecurity',
    intro: 'Security analysts and engineers for SOC, cloud and application security.',
    skills: ['SOC / SIEM', 'Incident response', 'VAPT', 'Cloud security', 'IAM', 'GRC'],
    roles: ['SOC analyst (L1–L3)', 'Security engineer', 'VAPT specialist', 'GRC analyst'],
    screening: ['Triage a sample alert', 'Explain a recent attack technique', 'Scenario-based incident response'],
  },
  {
    slug: 'data-ai',
    title: 'Data & AI',
    intro: 'Data engineers, analysts and ML practitioners.',
    skills: ['Data engineering', 'SQL', 'Spark', 'Power BI', 'Machine learning', 'LLM applications'],
    roles: ['Data engineer', 'BI developer', 'ML engineer', 'Data analyst'],
    screening: ['SQL and data-modelling exercise', 'Pipeline design discussion', 'Model evaluation questions'],
  },
  {
    slug: 'qa-support',
    title: 'QA & IT support',
    intro: 'Quality engineers and infrastructure support professionals.',
    skills: ['Manual testing', 'Automation (Selenium, Playwright)', 'API testing', 'Service desk', 'Infrastructure support', 'Networking'],
    roles: ['QA engineer', 'Automation tester', 'IT support engineer', 'System administrator'],
    screening: ['Write test cases for a feature', 'Automation coding task', 'Troubleshooting scenario'],
  },
  {
    slug: 'non-it',
    title: 'Non-IT recruitment',
    intro: 'Operations and business support roles where relevant to the requirement.',
    skills: ['Healthcare operations', 'BPO / customer support', 'Finance & accounts', 'HR operations', 'Business support'],
    roles: ['Operations executive', 'Customer support associate', 'Accounts executive', 'HR executive'],
    screening: ['Process and role-fit interview', 'Communication assessment', 'Domain questions for the role'],
  },
];

export const findSapModule = (slug) => sapModules.find((m) => m.slug === slug);
export const findItCategory = (slug) => itCategories.find((c) => c.slug === slug);
