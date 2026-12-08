// Product APIs as clients see them: the /docs/ page and the client app (sidebar, one page per API with Try).
// Behaviour and prices live in the API repo (manka-client-api, app/products/); keep paths and fields in sync.
// PUBLIC: this repo and every page built from it can be read by anyone. Only how to call an API goes here. What it
// returns (fields, values, samples) is for logged-in clients: GET /account/reference/{name}, app/reference.py in the API
// repo. Prices come from GET /account.

export const apiBase = 'https://api.mankacommerceandconsultancy.co.in';

/** Sidebar sections in the client app, in order. */
export const apiGroups = ['KYC', 'Bank', 'Income', 'Location'] as const;
export type ApiGroup = (typeof apiGroups)[number];

export type ApiField = {
  name: string;
  label: string;
  type: 'string' | 'number' | 'file';
  example: string | number;
  doc: string;
  /** false = documented in the fields table but left out of the curl example (an optional switch). */
  curl?: false;
};

export type ApiProduct = {
  name: string;
  group: ApiGroup;
  title: string;
  /** Submit button on the Try form. */
  verb: string;
  method: 'GET' | 'POST';
  path: string;
  /** What you send and what you get, in plain words. */
  summary: string;
  /** What it does not do. Keep it honest: no "verified", no accuracy claims. */
  limits: string;
  fields: ApiField[];
  /** Sent as multipart form data (a file), not JSON (BSA). */
  upload?: boolean;
  /** Try uses the browser's own location instead of a form (Maps API). */
  tryLocation?: boolean;
  /** Using it from a web page (Maps JavaScript API): the HTML example. */
  script?: string;
  /** A second, free endpoint that reads the result (Maps API). */
  result?: { method: 'GET'; path: string; summary: string; example: string };
};

export const apiProducts: ApiProduct[] = [
  {
    name: 'pan',
    group: 'KYC',
    title: 'PAN check',
    verb: 'Check',
    method: 'POST',
    path: '/v1/pan/check',
    summary: 'Check a PAN’s format in one call and get the holder type with it.',
    limits: 'Format only. Catches format mistakes before they reach your team.',
    fields: [{ name: 'pan', label: 'PAN', type: 'string', example: 'ABCPE1234F', doc: '10 characters.' }],
  },
  {
    name: 'gstin',
    group: 'KYC',
    title: 'GSTIN check',
    verb: 'Check',
    method: 'POST',
    path: '/v1/gstin/check',
    summary: 'Check a GSTIN’s format in one call and get the state and PAN with it.',
    limits: 'Format only, for regular GSTINs. Catches format mistakes before they reach your team.',
    fields: [{ name: 'gstin', label: 'GSTIN', type: 'string', example: '07ABCPE1234F1ZD', doc: '15 characters.' }],
  },
  {
    name: 'ifsc',
    group: 'Bank',
    title: 'IFSC lookup',
    verb: 'Look up',
    method: 'GET',
    path: '/v1/ifsc/{ifsc}',
    summary: 'Send an IFSC. Get the bank, branch, full address, MICR and payment modes (UPI, NEFT, RTGS, IMPS).',
    limits: 'Every answer shows when the branch data was last updated.',
    fields: [{ name: 'ifsc', label: 'IFSC', type: 'string', example: 'SBIN0000691', doc: '11 characters, in the path.' }],
  },
  {
    name: 'bsa',
    group: 'Bank',
    title: 'BSA (Bank Statement Analyser)',
    verb: 'Analyse',
    upload: true,
    method: 'POST',
    path: '/v1/bsa/analyze',
    summary: 'Send a bank statement PDF. Know if it looks genuine and get income, EMIs, bounces, average balance and every transaction, as JSON or Excel.',
    limits: 'Works with PDFs downloaded from the bank, not scans or Account Aggregator PDFs. The statement is not stored.',
    fields: [
      { name: 'file', label: 'Statement (PDF)', type: 'file', example: 'statement.pdf', doc: 'The bank’s PDF. Up to 10 MB.' },
      { name: 'password', label: 'PDF password', type: 'string', example: 'your-pdf-password', doc: 'Optional. Only if the PDF is password protected.' },
      { name: 'format', label: 'Format', type: 'string', example: 'xlsx', doc: 'Optional. json (default) or xlsx for the Excel report.', curl: false },
    ],
  },
  {
    name: 'payslip',
    group: 'Income',
    title: 'Payslip Checker',
    verb: 'Check',
    upload: true,
    method: 'POST',
    path: '/v1/payslip/check',
    summary: 'Send a payslip PDF. Know if it looks genuine and why, and get the salary figures.',
    limits: 'Works with the PDF issued by the employer or payroll system. The payslip is not stored.',
    fields: [
      { name: 'file', label: 'Payslip (PDF)', type: 'file', example: 'payslip.pdf', doc: 'The payslip PDF. Up to 10 MB.' },
      { name: 'password', label: 'PDF password', type: 'string', example: 'your-pdf-password', doc: 'Optional. Only if the PDF is password protected.' },
    ],
  },
  {
    name: 'maps',
    group: 'Location',
    title: 'Maps API',
    verb: 'Try it',
    tryLocation: true,
    method: 'POST',
    path: '/v1/maps/link',
    summary: 'Send a person a link. Get their location and a map image once they agree.',
    limits: 'Location comes from the person’s phone, with their consent. A link works once, within 24 hours. Accuracy depends on the phone.',
    fields: [{ name: 'reference', label: 'Reference', type: 'string', example: 'LN-1042', doc: 'Your own id, e.g. a loan number. Up to 64 characters.' }],
    script: mapsScript(),
    result: {
      method: 'GET',
      path: '/v1/maps/link/{request}',
      summary: 'Reads the location. Free.',
      example: 'loc_x7Kp2mQ9aB1c',
    },
  },
];

/** Not built yet: listed in the client app with an empty page, left out of the docs. Move to apiProducts when live. */
export const apiPlanned: { name: string; group: ApiGroup; title: string }[] = [];

/** Banks the BSA reads (client app only, not in the docs). */
export const bsaBanks: string[] = [
  'HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank', 'IDFC FIRST Bank', 'Yes Bank', 'IndusInd Bank',
  'Bank of Baroda', 'Punjab National Bank', 'Canara Bank', 'Union Bank of India', 'Bank of India', 'Indian Bank', 'Central Bank of India',
  'Bank of Maharashtra', 'Indian Overseas Bank', 'UCO Bank', 'IDBI Bank', 'Federal Bank', 'Karnataka Bank', 'Karur Vysya Bank',
  'South Indian Bank', 'City Union Bank', 'RBL Bank', 'DCB Bank', 'Bandhan Bank', 'AU Small Finance Bank', 'Equitas Small Finance Bank',
  'Jana Small Finance Bank', 'ESAF Small Finance Bank', 'Standard Chartered', 'HSBC', 'DBS Bank', 'SBM Bank India', 'Saraswat Bank',
  'TJSB Sahakari Bank', 'Airtel Payments Bank', 'Fino Payments Bank',
];

/** Errors any API can return. An API's own errors are in its reference (see top). */
export const apiErrors = [
  { status: 401, code: 'invalid_key', when: 'Key missing, wrong or replaced' },
  { status: 402, code: 'insufficient_balance', when: 'Balance too low for the call' },
  { status: 404, code: 'not_found', when: 'Nothing found, e.g. an unknown IFSC' },
  { status: 422, code: 'invalid_request', when: 'Input missing or in the wrong format' },
  { status: 429, code: 'busy', when: 'Too many files at once. Retry after the Retry-After seconds' },
  { status: 500, code: 'server_error', when: 'Something failed on our side' },
];

/** Maps JavaScript API: the script tag, then the visitor's coordinates and map image. */
export function mapsScript(key = 'YOUR_MAPS_KEY'): string {
  return `<img id="map" alt="Map">
<p id="coords"></p>
<script src="${apiBase}/v1/maps.js?key=${key}"></script>
<script>
  MapsAPI.locate().then((loc) => {
    document.getElementById('map').src = loc.image;
    document.getElementById('coords').textContent = loc.lat + ', ' + loc.lng;
  });
</script>`;
}

/** The curl example for a product, built from its example inputs. */
export function curl(p: ApiProduct): string {
  const auth = '  -H "Authorization: Bearer YOUR_KEY"';
  if (p.upload) {
    const forms = p.fields.filter((f) => f.curl !== false).map((f) => `  -F "${f.name}=${f.type === 'file' ? '@' : ''}${f.example}"`);
    return [`curl ${apiBase}${p.path}`, auth, ...forms].join(' \\\n');
  }
  const body = Object.fromEntries(p.fields.map((f) => [f.name, f.example]));
  if (p.method === 'GET') return `curl ${apiBase}${p.path.replace(/\{(\w+)\}/g, (_, k) => String(body[k]))} \\\n${auth}`;
  return `curl ${apiBase}${p.path} \\\n${auth} \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(body)}'`;
}
