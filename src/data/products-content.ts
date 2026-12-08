// Rich content for each product page, keyed by the slugs in site.ts `products`.
// Everything shown in mockups and API samples is sample data, not real customers.
// Products are built but have no clients yet: no production, track-record or time claims.
import {
  Upload, Tags, Calculator, ShieldAlert, FileSpreadsheet, LayoutDashboard, Timer, Scale,
  Webhook, FileLock, BadgeCheck, Landmark, ScanSearch, Gauge, MapPin, Link2, Code, FileJson,
  UserPlus, Workflow, Bell, Smartphone, ChartPie, Funnel, CalendarCheck, Clock, Wallet,
  FileText, Star, ScanFace, ListChecks, Target, HandCoins, UserCheck, TrendingUp,
} from '@lucide/astro';
import { apiProducts } from './api-content';

// API samples come from api-content.ts so product pages and /docs/ cannot drift apart.
const sample = (name: string) => apiProducts.find((p) => p.name === name)!;
const pick = (o: Record<string, unknown>, keys: string[]) => Object.fromEntries(keys.map((k) => [k, o[k]]));

/** `visual` keys a mini-visual in components/products/FeatureVisual.astro (featured items only). */
export type Item = { title: string; text: string; icon: any; visual?: string };
export type Point = { title: string; icon: any };
export type Step = { title: string; text: string };
export type Faq = { q: string; a: string };

export type ProductContent = {
  meta: { title: string; description: string };
  hero: { title: string; highlight: string; intro: string };
  /** The first two items are featured (with a mini-visual); the rest render as a plain list. */
  features: { title: string; highlight: string; items: Item[] };
  steps: { title: string; items: Step[] };
  /** Live APIs only (the ones in api-content.ts). CRM and HRMS APIs are built per client, so they have no sample. */
  api?: {
    title: string;
    /** Section id on /docs/ */
    docs: string;
    method: 'GET' | 'POST';
    endpoint: string;
    /** Raw HTTP request as shown in the code block */
    request: string;
    response: unknown;
    options: Point[];
  };
  /** Product-specific security points, shown alongside the common ones */
  security: string[];
  related: { slug: string; reason: string }[];
  faqs: Faq[];
  /** Closing CtaBand heading */
  cta: string;
};

/** Shared security & deployment capabilities, shown on every product page */
export const securityCommon: Point[] = [
  { title: 'Encrypted in transit and at rest', icon: FileLock },
  { title: 'Role-based access', icon: UserCheck },
  { title: 'Audit logs', icon: ListChecks },
  { title: 'Retention you control', icon: Timer },
];

export const productsContent: Record<string, ProductContent> = {
  /* ---------------------------------------------------------------- BSA */
  'bank-statement-analyser': {
    meta: {
      title: 'Bank Statement Analyser (BSA) for Lenders',
      description:
        'Upload bank-downloaded PDF statements and get ABB, cash flow, salary, EMIs for FOIR, bounces and an authenticity verdict. Dashboard, Excel or API.',
    },
    hero: {
      title: 'Bank statements, down to ABB, EMIs and bounces',
      highlight: 'EMIs and bounces',
      intro:
        'BSA (Bank Statement Analyser) reads bank-downloaded PDF statements, including password-protected ones.',
    },
    features: {
      title: 'Statement reading and maths, done for you',
      highlight: 'done for you',
      items: [
        { title: 'ABB and monthly cash flow', text: 'Average bank balance, plus monthly inflow, outflow and closing balance.', icon: Calculator, visual: 'bsa-flow' },
        { title: 'Authenticity verdict', text: 'Original, suspicious or fake, with the reasons.', icon: ShieldAlert, visual: 'bsa-verdict' },
        { title: 'Bank PDFs', text: 'As downloaded from the bank, up to 10 MB, password-protected or not.', icon: Upload },
        { title: 'Transaction categories', text: 'Salary, EMI, UPI, NEFT/IMPS, cash, cheque returns and charges.', icon: Tags },
        { title: 'EMI obligations for FOIR', text: 'Recurring EMIs pulled out and totalled for your FOIR check.', icon: HandCoins },
        { title: 'Dashboard, Excel and API', text: 'Review on screen, download Excel, or take JSON into your LOS.', icon: LayoutDashboard },
      ],
    },
    steps: { title: 'From upload to decision in four steps', items: [
      { title: 'Upload', text: 'From the dashboard or through the API.' },
      { title: 'Extract', text: 'BSA identifies the bank and pulls out every transaction.' },
      { title: 'Analyse', text: 'Categories, ABB, cash flow and authenticity.' },
      { title: 'Decide', text: 'Your analyst or your LOS applies your policy.' },
    ] },
    api: {
      title: 'Send a statement, get structured JSON back',
      docs: 'bsa',
      method: 'POST',
      endpoint: '/v1/bsa/analyze',
      request: `POST /v1/bsa/analyze
Authorization: Bearer <your-api-key>
Content-Type: multipart/form-data

file=@statement.pdf
password=********`,
      response: pick(sample('bsa').response, ['id', 'meta', 'authenticity', 'data_quality', 'summary']),
      options: [
        { title: 'JSON or Excel', icon: FileSpreadsheet },
        { title: 'Web dashboard', icon: LayoutDashboard },
      ],
    },
    security: [
      'The statement is not stored.',
      'Send the password only if the PDF has one.',
    ],
    related: [
      { slug: 'payslip-checker', reason: 'Check salary slips alongside the statement.' },
      { slug: 'crm', reason: 'Trigger analysis from a lead and show the summary on the loan file.' },
      { slug: 'maps-api', reason: 'Review the applicant’s statement alongside their location.' },
    ],
    faqs: [
      { q: 'Which banks does BSA support?', a: 'The major public, private and co-operative banks used in Indian lending. Send a sample statement and we’ll run it in the demo.' },
      { q: 'Can it read scanned statements?', a: 'No. Send the PDF downloaded from your bank.' },
      { q: 'Does BSA make the credit decision?', a: 'No. It gives you the numbers and the verdict. Your credit policy decides.' },
      { q: 'Do we need a tech team to start?', a: 'No. Start with the dashboard and Excel download, and move to the API when your LOS team is ready.' },
    ],
    cta: 'Send us a statement. See the analysis.',
  },

  /* ---------------------------------------------------------- Payslip */
  'payslip-checker': {
    meta: {
      title: 'Payslip Checker: Salary Slip Verification',
      description:
        'Verify salary slips before you lend: totals, PF, PT and TDS checks, edit detection and the salary figures extracted. Dashboard or API.',
    },
    hero: {
      title: 'Catch an edited payslip before it becomes a bad loan',
      highlight: 'edited payslip',
      intro:
        'Payslip Checker redoes the maths, checks PF, PT and TDS, and flags files edited after they were generated.',
    },
    features: {
      title: 'The checks a sharp credit officer would do',
      highlight: 'sharp credit officer',
      items: [
        { title: 'Arithmetic checks', text: 'Gross must equal earnings. Net must equal gross minus deductions.', icon: Calculator, visual: 'ps-math' },
        { title: 'Edit detection', text: 'Flags files changed after they were generated.', icon: ScanSearch, visual: 'ps-tamper' },
        { title: 'PF, PT and TDS checks', text: 'Deductions checked against the slip.', icon: Scale },
        { title: 'Salary figures extracted', text: 'Basic, gross, deductions and net pay as data.', icon: FileText },
        { title: 'Verdict with reasons', text: 'Genuine, needs review, probably fake or fake, with a risk band and the checks behind it.', icon: Gauge },
      ],
    },
    steps: { title: 'From upload to verdict in four steps', items: [
      { title: 'Upload the slip', text: 'A PDF, from the dashboard or the API.' },
      { title: 'Read and recompute', text: 'Every total is recalculated.' },
      { title: 'Check', text: 'Statutory and edit checks run.' },
      { title: 'Review', text: 'Warnings go to a person, with the reason shown.' },
    ] },
    api: {
      title: 'Send a slip, get every check back',
      docs: 'payslip',
      method: 'POST',
      endpoint: '/v1/payslip/check',
      request: `POST /v1/payslip/check
Authorization: Bearer <your-api-key>
Content-Type: multipart/form-data

file=@payslip.pdf
password=********`,
      response: pick(sample('payslip').response, ['id', 'verdict', 'risk', 'confidence', 'summary', 'red_flags', 'checks', 'ids']),
      options: [
        { title: 'JSON response', icon: FileJson },
        { title: 'Web dashboard', icon: LayoutDashboard },
      ],
    },
    security: [
      'The payslip is not stored.',
      'Send the password only if the PDF has one.',
    ],
    related: [
      { slug: 'bank-statement-analyser', reason: 'Check the bank statement the salary is paid into.' },
      { slug: 'crm', reason: 'Attach the verdict to the lead.' },
      { slug: 'hrms', reason: 'Our HRMS makes clean payslips for your own staff.' },
    ],
    faqs: [
      { q: 'Does it work with our applicants’ payslip formats?', a: 'Send the PDF as issued by the employer or payroll system. Send a few samples and we’ll run them in the demo.' },
      { q: 'What about scanned payslips?', a: 'A scanned PDF is accepted, but comes back with a warning that it can’t be checked digitally.' },
      { q: 'Is a flagged slip a rejection?', a: 'No. It’s for triage. Your credit team decides.' },
      { q: 'Do we need BSA as well?', a: 'No. They are separate. Use either or both.' },
    ],
    cta: 'See it catch an edited slip.',
  },

  /* ------------------------------------------------------------- Maps */
  'maps-api': {
    meta: {
      title: 'Maps API: Get a Customer’s GPS Location by Link',
      description:
        'Send a link, get the person’s GPS location once they allow it. A link works once and expires in 24 hours. REST API and a script tag for web pages.',
    },
    hero: {
      title: 'Get a customer’s GPS location with one link',
      highlight: 'one link',
      intro:
        'Create a link and send it. When the person allows location, you get their GPS point and a map image.',
    },
    features: {
      title: 'The location, with the person’s consent',
      highlight: 'with the person’s consent',
      items: [
        { title: 'One link, no app', text: 'The person opens the link on their phone and taps Share location.', icon: Link2, visual: 'maps-link' },
        { title: 'GPS point with accuracy', text: 'Latitude, longitude, accuracy in metres and the time, plus a map image.', icon: MapPin, visual: 'maps-fix' },
        { title: 'Works once, expires in 24 hours', text: 'A used or old link stops working.', icon: Timer },
        { title: 'Inside your own page', text: 'One script tag asks for location on your website and draws the map.', icon: Code },
      ],
    },
    steps: { title: 'From a link to a location in three steps', items: [
      { title: 'Send the link', text: 'Create it with your own reference, such as a loan number, and send it to the person.' },
      { title: 'Person shares location', text: 'They tap Share location on their phone.' },
      { title: 'Read the result', text: 'Status turns done with the point and map image.' },
    ] },
    api: {
      title: 'Create a link, read the location back',
      docs: 'maps',
      method: 'POST',
      endpoint: '/v1/maps/link',
      request: `POST /v1/maps/link
Authorization: Bearer <your-api-key>
Content-Type: application/json

{ "reference": "LN-1042" }`,
      response: sample('maps').response,
      options: [
        { title: 'Script tag for your page', icon: Code },
        { title: 'Read result by request id', icon: Link2 },
        { title: 'Web dashboard', icon: LayoutDashboard },
      ],
    },
    security: [
      'The person is asked before location is shared.',
      'A link works once and expires after 24 hours.',
    ],
    related: [
      { slug: 'crm', reason: 'Call it from your CRM or any system through the API.' },
      { slug: 'bank-statement-analyser', reason: 'Review the applicant’s statement alongside their location.' },
      { slug: 'payslip-checker', reason: 'Check the salary slip for the same loan file.' },
    ],
    faqs: [
      { q: 'Does the person need to install anything?', a: 'No. They open the link in their phone browser and allow location.' },
      { q: 'What if they don’t allow it?', a: 'The request stays pending and expires after 24 hours.' },
      { q: 'How accurate is it?', a: 'It depends on the phone. Each result returns the accuracy in metres.' },
      { q: 'Can I use it on my own website?', a: 'Yes. Add the script tag and call MapsAPI.locate().' },
    ],
    cta: 'Try it with a real phone.',
  },

  /* -------------------------------------------------------------- CRM */
  crm: {
    meta: {
      title: 'Lending CRM for NBFCs, DSAs & Sales Teams',
      description:
        'Lending CRM for NBFCs, DSAs and sales teams: capture leads from web, WhatsApp and DSA portals, auto-assign, and track every file to disbursal.',
    },
    hero: {
      title: 'Every lead, follow-up and loan file on one pipeline',
      highlight: 'one pipeline',
      intro:
        'CRM pulls in leads from your website, WhatsApp, Excel and DSA partners.',
    },
    features: {
      title: 'Built for teams that sell on the phone and in the field',
      highlight: 'in the field',
      items: [
        { title: 'Your pipeline stages', text: 'Stages per product, with required fields and documents.', icon: Workflow, visual: 'crm-stages' },
        { title: 'Auto-assignment', text: 'By pincode, branch or product. Duplicates caught on mobile number.', icon: Funnel, visual: 'crm-assign' },
        { title: 'Leads from everywhere', text: 'Website, WhatsApp, Excel, DSA portals and walk-ins.', icon: UserPlus },
        { title: 'Follow-up reminders', text: 'A daily list for every salesperson.', icon: Bell },
        { title: 'Field-sales app', text: 'Visits, location check-in and photos, built for patchy networks.', icon: Smartphone },
        { title: 'Role-based dashboards', text: 'Salesperson, branch and leadership views.', icon: ChartPie },
        { title: 'Lending stages', text: 'Lead → login → sanction → disbursal, with TAT at each stage.', icon: Landmark },
        { title: 'API built for you', text: 'Connects your website, LOS or accounts, made for your business.', icon: Webhook },
      ],
    },
    steps: { title: 'Live in four steps, set up around your team', items: [
      { title: 'Map your process', text: 'Stages, products, branches and roles.' },
      { title: 'Connect your sources', text: 'Forms, WhatsApp and your old Excel sheets.' },
      { title: 'Train the team', text: 'Short sessions for each role.' },
      { title: 'Go live', text: 'Then adjust rules as you learn.' },
    ] },
    security: [
      'Mobile numbers can be masked for roles that do not need to see them.',
      'Bulk export can be restricted to managers and logged.',
    ],
    related: [
      { slug: 'bank-statement-analyser', reason: 'Run statement analysis from the lead and see the summary on the file.' },
      { slug: 'maps-api', reason: 'Ask a customer to share their location with a link.' },
      { slug: 'payslip-checker', reason: 'Verify income documents as part of the login stage.' },
    ],
    faqs: [
      { q: 'Can it match our exact sales process?', a: 'Yes. Stages, fields, rules and roles are set up for you, and our engineers build anything custom.' },
      { q: 'Can we import our existing leads?', a: 'Yes, from Excel or CSV, with duplicates flagged by mobile number.' },
      { q: 'Is it only for lenders?', a: 'No. It works for any sales team. Lenders also get login, sanction and disbursal stages.' },
      { q: 'Can it connect to our LOS or accounting system?', a: 'Yes. We build the API or connector for your business.' },
    ],
    cta: 'See your pipeline in our CRM.',
  },

  /* ------------------------------------------------------------- HRMS */
  hrms: {
    meta: {
      title: 'HRMS for Attendance, Leave & Indian Payroll',
      description:
        'HRMS for Indian teams: geo-fenced selfie attendance, shifts, leave, payroll with PF, ESI, PT and TDS, payslips, appraisals and an employee app.',
    },
    hero: {
      title: 'Attendance to payslip, without the spreadsheets',
      highlight: 'without the spreadsheets',
      intro:
        'HRMS works out PF, ESI, PT and TDS from attendance, shifts and leave.',
    },
    features: {
      title: 'The whole employee lifecycle in one system',
      highlight: 'in one system',
      items: [
        { title: 'Selfie and geo-fenced attendance', text: 'Check-in inside an office radius, with a selfie to stop proxy punches.', icon: ScanFace, visual: 'hr-attend' },
        { title: 'Payroll with statutory deductions', text: 'Salary structures, PF, ESI, PT by state and TDS.', icon: Wallet, visual: 'hr-payroll' },
        { title: 'Shifts and rosters', text: 'Rotating and night shifts, late marks and overtime.', icon: Clock },
        { title: 'Leave', text: 'Leave types and holiday calendars, approved on the phone.', icon: CalendarCheck },
        { title: 'Payslips', text: 'Published to the employee app every month.', icon: FileText },
        { title: 'Appraisals', text: 'Goals and reviews on a cycle you define.', icon: Star },
        { title: 'Employee app', text: 'Attendance, leave and payslips in one app.', icon: Smartphone },
        { title: 'API built for you', text: 'Connects your accounts or other systems, made for your business.', icon: Webhook },
      ],
    },
    steps: { title: 'From setup to your first payroll run', items: [
      { title: 'Set up your company', text: 'Locations, salary structures and holidays.' },
      { title: 'Import employees', text: 'From your Excel sheet.' },
      { title: 'Roll out the app', text: 'Staff start checking in.' },
      { title: 'Run payroll', text: 'Review, approve and publish payslips.' },
    ] },
    security: [
      'Salary data is visible only to payroll roles; managers see attendance, not pay.',
      'Selfie images are used for check-in verification and kept only for the period you set.',
    ],
    related: [
      { slug: 'crm', reason: 'Field check-ins in our CRM can count as attendance.' },
      { slug: 'payslip-checker', reason: 'For lenders checking salary slips.' },
    ],
    faqs: [
      { q: 'Which statutory deductions does payroll handle?', a: 'PF, ESI, professional tax by state, LWF and TDS, with the reports your accountant needs.' },
      { q: 'Can we use our biometric devices?', a: 'If the device can export attendance, yes. We confirm your model in the demo.' },
      { q: 'How big a team does it suit?', a: 'Teams from about 10 people upwards, in one or many locations.' },
      { q: 'Can we switch payroll mid-year?', a: 'Yes. We import year-to-date figures so TDS stays correct.' },
    ],
    cta: 'Run your next payroll on our HRMS.',
  },
};

/** Products index: how the lending tools chain together on one loan file */
export const lendingJourney = [
  { slug: 'crm', title: 'Lead captured and assigned', icon: UserPlus },
  { slug: 'maps-api', title: 'Location shared by link', icon: MapPin },
  { slug: 'payslip-checker', title: 'Payslip verified', icon: BadgeCheck },
  { slug: 'bank-statement-analyser', title: 'Statement analysed', icon: TrendingUp },
  { slug: 'crm', title: 'Sanction and disbursal', icon: Target },
];
