import presetData from "./presets.json";

export type PresetField = { name: string; type: string; children?: PresetField[] };
export type PresetInfo = { name: string; version: number; hasChecks: boolean; fields: PresetField[] };

export const product = {
  name: "EasyDocParse",
  tagline: "Turn any document into clean JSON with one API call",
  description:
    "EasyDocParse is a document extraction API for developers. Send a PDF or image and a schema, get structured data back, with the source of every value.",
  apiBase: "https://api.easydocparse.com",
  email: "team@specmatics.ai",
  parent: { name: "Specmatics Technologies", url: "https://specmatics.ai" },
  /** Where the source code is published. */
  github: "https://github.com/Specmatics-Technologies-Pvt-Ltd/EasyDocParse",
  legalName: "Specmatics Technologies Private Limited",
};

/** Where "Get an API key" leads: the dashboard, which asks people to sign in first. */
export const accessHref = "/dashboard";

const presetCopy: Record<string, { title: string; summary: string }> = {
  invoice: { title: "Invoice", summary: "Vendor, customer, line items, tax and totals." },
  receipt: { title: "Receipt", summary: "Merchant, items, tax, tip, total and payment method." },
  bank_statement: { title: "Bank statement", summary: "Account details, balances and every transaction." },
  resume: { title: "Resume", summary: "Contact details, work history, education and skills." },
  id_document: { title: "ID document", summary: "Passports, licences and national IDs: names, numbers and dates." },
  contract: { title: "Contract", summary: "Parties, dates, term, renewal, termination and governing law." },
  payslip: { title: "Payslip", summary: "Employer, employee, earnings, deductions, gross and net pay." },
  bill_of_lading: { title: "Bill of lading", summary: "Shipper, consignee, vessel, ports, containers and goods." },
};

export const presets = (presetData as PresetInfo[]).map((preset) => ({
  ...preset,
  title: presetCopy[preset.name]?.title ?? preset.name,
  summary: presetCopy[preset.name]?.summary ?? "",
}));

export const steps = [
  { title: "Send a document", text: "Upload a PDF, PNG, JPEG or WebP to one endpoint. No templates to train and no zones to draw." },
  { title: "Say what you want", text: "Name a preset such as invoice, or describe your own fields in a line of JSON." },
  { title: "Get clean JSON", text: "Every field you asked for comes back typed. A value that is not in the document is null, never guessed." },
];

export const features = [
  {
    title: "A source for every value",
    text: "Each extracted field comes with the page it was found on and the text it was read from, so you can show your users the evidence or check it yourself.",
  },
  {
    title: "Checks that flag doubt",
    text: "Presets know their documents. If line items do not add up to the subtotal, or a statement's balances do not reconcile, you get a warning with the fields involved.",
  },
  {
    title: "Your own schema in one line",
    text: 'Not a common document? Send {"policy_number": "string", "premium": "number"} and get exactly those fields back. Full JSON Schema works too.',
  },
  {
    title: "Missing means null",
    text: "Every field is always present in the response. When the document does not contain a value, you get null instead of an invented one.",
  },
  {
    title: "Versioned presets",
    text: "Presets are versioned, such as invoice@1, so the shape your code depends on does not change underneath you.",
  },
  {
    title: "Errors you can act on",
    text: "Every error has a stable code and a plain message that says what to fix. Failed extractions are not counted against your pages.",
  },
];

export const schemaTypes = ["string", "number", "integer", "boolean", "date"];

export const limits = [
  { label: "File types", value: "PDF, PNG, JPEG, WebP" },
  { label: "Maximum file size", value: "50 MB" },
  { label: "Pages read while you wait", value: "Up to 20" },
  { label: "Pages read in the background", value: "Up to 500" },
  { label: "Results kept for", value: "7 days" },
];

export const errors = [
  { status: 400, code: "missing_file", meaning: "No document was attached as the file field." },
  { status: 400, code: "missing_schema", meaning: "No schema field was sent." },
  { status: 400, code: "invalid_schema", meaning: "The schema is not a preset name or valid JSON." },
  { status: 400, code: "unknown_preset", meaning: "The preset name does not exist. The message lists the available ones." },
  { status: 400, code: "unsupported_file", meaning: "The file is not a PDF, PNG, JPEG or WebP." },
  { status: 400, code: "password_protected", meaning: "The PDF is password protected." },
  { status: 400, code: "unreadable_file", meaning: "The PDF is damaged and could not be read." },
  { status: 400, code: "empty_file", meaning: "The uploaded file is empty." },
  { status: 401, code: "unauthorized", meaning: "The API key is missing, invalid or revoked." },
  { status: 404, code: "not_found", meaning: "No extraction with that id exists on your account." },
  { status: 410, code: "expired", meaning: "The extraction is older than 7 days and has been removed." },
  { status: 400, code: "invalid_webhook_url", meaning: "The webhook_url is not a public https address." },
  { status: 413, code: "file_too_large", meaning: "The file is larger than 50 MB." },
  { status: 413, code: "too_many_pages", meaning: "The document has more than 500 pages." },
  { status: 413, code: "use_async", meaning: "The document has more than 20 pages. Send the same request with async=true." },
  { status: 429, code: "quota_exceeded", meaning: "On the Free plan, the document would take you past your pages for the month." },
  { status: 429, code: "daily_quota_exceeded", meaning: "On the Free plan, the document would take you past your pages for the day. Resets at midnight UTC." },
  { status: 429, code: "overage_cap_reached", meaning: "On a paid plan, usage has reached the safety limit of five times the included pages." },
  { status: 502, code: "extraction_failed", meaning: "The document could not be extracted into the schema. You are not charged." },
  { status: 503, code: "engine_busy", meaning: "The service is at capacity. Try again shortly, or send the document with async=true." },
  { status: 504, code: "timeout", meaning: "Reading took too long to answer in one request. Send the document with async=true. You are not charged." },
];

export const plans = [
  {
    name: "Free",
    price: "$0",
    period: "per month",
    pages: "100 pages a month, 25 a day",
    points: ["All eight presets", "Your own schemas", "Sources and warnings", "No card needed"],
    highlight: false,
  },
  {
    name: "Pro",
    price: "$20",
    period: "per month",
    pages: "1,000 pages a month",
    points: ["Everything in Free", "Extra pages billed as you go", "Email support"],
    highlight: true,
  },
  {
    name: "Scale",
    price: "$90",
    period: "per month",
    pages: "6,000 pages a month",
    points: ["Everything in Pro", "Lower price per page", "Priority support"],
    highlight: false,
  },
];

export const pricingFaqs = [
  { q: "What counts as a page?", a: "Each page of a PDF counts as one page. An image counts as one page." },
  { q: "Am I charged for failed extractions?", a: "No. Pages are counted only when an extraction completes." },
  { q: "What happens when I reach my limit?", a: "On the Free plan the API answers with a quota_exceeded error that says how many pages remain; nothing is ever charged. On paid plans extra pages keep working and are billed on your next invoice, up to a safety limit of five times your included pages." },
];

export const sampleResponse = `{
  "id": "ext_3266cf7c1dcd1a320b8b",
  "status": "completed",
  "preset": "invoice@1",
  "pages": 1,
  "data": {
    "invoice_number": "INV-1042",
    "invoice_date": "2026-12-01",
    "currency": "INR",
    "vendor": { "name": "Acme Supplies Pvt Ltd" },
    "customer": { "name": "Example Traders" },
    "line_items": [
      { "description": "Widgets", "quantity": 10, "unit_price": 50, "amount": 500 }
    ],
    "subtotal": 500,
    "tax": 90,
    "total": 590
  },
  "sources": {
    "invoice_number": { "page": 1, "text": "INVOICE INV-1042" },
    "total": { "page": 1, "text": "Total: INR 590.00" }
  },
  "warnings": []
}`;

export const codeSamples = {
  curl: `curl ${product.apiBase}/v1/extract \\
  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY" \\
  -F file=@invoice.pdf \\
  -F schema=invoice`,
  node: `import { readFile } from "node:fs/promises";

const form = new FormData();
form.append("file", new Blob([await readFile("invoice.pdf")]), "invoice.pdf");
form.append("schema", "invoice");

const response = await fetch("${product.apiBase}/v1/extract", {
  method: "POST",
  headers: { Authorization: \`Bearer \${process.env.EASYDOCPARSE_API_KEY}\` },
  body: form,
});
const { data, sources, warnings } = await response.json();`,
  python: `import os, requests

response = requests.post(
    "${product.apiBase}/v1/extract",
    headers={"Authorization": f"Bearer {os.environ['EASYDOCPARSE_API_KEY']}"},
    files={"file": open("invoice.pdf", "rb")},
    data={"schema": "invoice"},
)
result = response.json()
print(result["data"]["total"])`,
};

export const asyncSamples = {
  submit: `curl ${product.apiBase}/v1/extract \\
  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY" \\
  -F file=@statement.pdf \\
  -F schema=bank_statement \\
  -F async=true \\
  -F webhook_url=https://example.com/hooks/easydocparse`,
  accepted: `{
  "id": "ext_3f9a1c2b7d5e4a6f8b01",
  "status": "processing",
  "preset": "bank_statement@1",
  "pages": 120,
  "pages_processed": 0,
  "data": null,
  "sources": {},
  "warnings": []
}`,
  poll: `curl ${product.apiBase}/v1/extractions/ext_3f9a1c2b7d5e4a6f8b01 \\
  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY"`,
  failed: `{
  "id": "ext_3f9a1c2b7d5e4a6f8b01",
  "status": "failed",
  "preset": "bank_statement@1",
  "pages": 120,
  "pages_processed": 0,
  "data": null,
  "sources": {},
  "warnings": [],
  "error": {
    "code": "extraction_failed",
    "message": "The document could not be extracted into the requested schema. You were not charged."
  }
}`,
  event: `{
  "id": "evt_8c1d0e9f2a3b4c5d6e7f",
  "type": "extraction.completed",
  "created_at": "2026-12-07T14:03:11.482Z",
  "data": {
    "id": "ext_3f9a1c2b7d5e4a6f8b01",
    "status": "completed",
    "preset": "bank_statement@1",
    "pages": 120,
    "pages_processed": 120,
    "data": { "bank_name": "...", "transactions": [] },
    "sources": {},
    "warnings": []
  }
}`,
  secret: `curl ${product.apiBase}/v1/webhook-secret \\
  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY"`,
  verifyNode: `import { createHmac, timingSafeEqual } from "node:crypto";

// rawBody is the request body exactly as received, before any JSON parsing.
export function isFromEasyDocParse(rawBody, signatureHeader, secret) {
  const parts = Object.fromEntries(signatureHeader.split(",").map((part) => part.split("=")));
  const expected = createHmac("sha256", secret).update(\`\${parts.t}.\${rawBody}\`).digest("hex");
  const fresh = Math.abs(Date.now() / 1000 - Number(parts.t)) < 300; // refuse old, replayed calls
  return fresh && parts.v1.length === expected.length && timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected));
}`,
  verifyPython: `import hashlib, hmac, time

# raw_body is the request body exactly as received (bytes), before any JSON parsing.
def is_from_easydocparse(raw_body: bytes, signature_header: str, secret: str) -> bool:
    parts = dict(part.split("=", 1) for part in signature_header.split(","))
    signed = parts["t"].encode() + b"." + raw_body
    expected = hmac.new(secret.encode(), signed, hashlib.sha256).hexdigest()
    fresh = abs(time.time() - int(parts["t"])) < 300  # refuse old, replayed calls
    return fresh and hmac.compare_digest(parts["v1"], expected)`,
};

export const customSchemaSample = `curl ${product.apiBase}/v1/extract \\
  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY" \\
  -F file=@policy.pdf \\
  -F 'schema={"policy_number": "string", "start_date": "date", "premium": "number",
              "insured": [{"name": "string", "date_of_birth": "date"}]}'`;


/* ---------- Document types: detail for each preset ---------- */

export interface PresetDetail {
  intro: string;
  knows: string[];
  checks: { code: string; text: string }[];
  usedFor: string[];
  /** Lines of a small mock document, used in visuals. */
  doc: string[];
  /** Example of the data object returned. */
  sample: string;
}

export const presetDetails: Record<string, PresetDetail> = {
  invoice: {
    intro: "Supplier invoices in any layout: one page or many, typed or scanned. You get the header, both parties, every line item and the totals.",
    knows: [
      "Keeps vendor and customer apart: the vendor issued the invoice, the customer is the party billed. A ship-to address is not mistaken for the customer.",
      "Assigns a tax registration number such as a VAT number or GSTIN to the party it belongs to.",
      "Line items are goods and services only. Subtotal, tax and previous-balance rows are left out.",
      "Tax is returned as an amount of money, never a percentage. Currency is the three-letter ISO code.",
    ],
    checks: [
      { code: "line_items_mismatch", text: "The line items do not add up to the subtotal." },
      { code: "totals_mismatch", text: "Subtotal plus tax minus discount does not equal the total." },
    ],
    usedFor: ["Accounts payable automation", "Three-way matching against purchase orders", "Expense and spend analytics"],
    doc: ["INVOICE INV-1042", "Acme Supplies Pvt Ltd", "Bill to: Example Traders", "Date: 2026-12-01", "Widgets x 10 @ 50.00   500.00", "GST 18%   90.00", "Total: INR 590.00"],
    sample: `{
  "invoice_number": "INV-1042",
  "invoice_date": "2026-12-01",
  "currency": "INR",
  "vendor": { "name": "Acme Supplies Pvt Ltd", "tax_id": null },
  "customer": { "name": "Example Traders" },
  "line_items": [
    { "description": "Widgets", "quantity": 10, "unit_price": 50, "amount": 500 }
  ],
  "subtotal": 500,
  "tax": 90,
  "total": 590
}`,
  },
  receipt: {
    intro: "Shop and restaurant receipts, including long thermal-printer slips and phone photos.",
    knows: [
      "Items are purchased products only. Subtotal, tax, tip, change and loyalty rows are left out.",
      "The total is the amount charged. Cash tendered and change are never used as the total.",
      "Payment method comes back as a short word such as cash, visa or upi, with the card's last four digits when printed.",
      "Time is returned in 24-hour form when it can be determined.",
    ],
    checks: [{ code: "totals_mismatch", text: "Subtotal plus tax and tip does not equal the total." }],
    usedFor: ["Employee expense claims", "Bookkeeping apps", "Loyalty and cashback programmes"],
    doc: ["GREEN LEAF CAFE", "12 Market Road", "2026-11-28  13:42", "Masala dosa   180.00", "Filter coffee x 2   120.00", "Tax   15.00", "TOTAL   315.00", "VISA **** 4821"],
    sample: `{
  "merchant": { "name": "Green Leaf Cafe", "address": "12 Market Road" },
  "date": "2026-11-28",
  "time": "13:42",
  "items": [
    { "description": "Masala dosa", "quantity": 1, "amount": 180 },
    { "description": "Filter coffee", "quantity": 2, "amount": 120 }
  ],
  "subtotal": 300,
  "tax": 15,
  "total": 315,
  "payment_method": "visa",
  "card_last4": "4821"
}`,
  },
  bank_statement: {
    intro: "Bank and card statements, transaction by transaction, with the account details and balances.",
    knows: [
      "Every transaction row is returned in the order printed. Rows are never summarised, skipped or merged.",
      "Amounts are signed: money leaving the account is negative, money entering is positive, decided from the debit and credit columns, DR/CR markers or the running balance.",
      "A description that wraps over several printed lines is one transaction.",
      "Opening and closing balance rows are not counted as transactions. Missing years on transaction dates are taken from the statement period.",
    ],
    checks: [{ code: "balance_mismatch", text: "Opening balance plus all transactions does not equal the closing balance, so a row may be missing or have the wrong sign." }],
    usedFor: ["Income and affordability checks", "Bookkeeping and reconciliation", "Personal finance apps"],
    doc: ["NORTHERN BANK  Statement", "Account 0042 7781 90", "01 Nov 2026 to 30 Nov 2026", "Opening balance   12,400.00", "03 Nov  Salary   +85,000.00", "05 Nov  Rent   -22,000.00", "Closing balance   75,400.00"],
    sample: `{
  "bank_name": "Northern Bank",
  "account_number": "0042 7781 90",
  "period_start": "2026-11-01",
  "period_end": "2026-11-30",
  "opening_balance": 12400,
  "closing_balance": 75400,
  "transactions": [
    { "date": "2026-11-03", "description": "Salary", "amount": 85000, "balance": 97400 },
    { "date": "2026-11-05", "description": "Rent", "amount": -22000, "balance": 75400 }
  ]
}`,
  },
  resume: {
    intro: "Resumes and CVs in any layout, turned into a profile you can search, score or load into your own system.",
    knows: [
      "Work experience and education are listed newest first, one entry per role or qualification.",
      "Dates are returned as year and month when the month is given, and a current role ends with present.",
      "Skills are individual skills, one per entry, not whole sentences.",
      "Nothing is inferred that is not written, such as age, gender or nationality.",
    ],
    checks: [],
    usedFor: ["Applicant tracking systems", "Candidate search and matching", "Staffing and recruitment platforms"],
    doc: ["PRIYA NAIR", "priya.nair@example.com", "Senior Backend Engineer, Orbit Labs", "2022-03 to present", "B.Tech Computer Science, 2018", "Skills: Java, Kafka, Postgres"],
    sample: `{
  "name": "Priya Nair",
  "email": "priya.nair@example.com",
  "work_experience": [
    { "company": "Orbit Labs", "title": "Senior Backend Engineer",
      "start_date": "2022-03", "end_date": "present" }
  ],
  "education": [
    { "degree": "B.Tech", "field": "Computer Science", "end_date": "2018" }
  ],
  "skills": ["Java", "Kafka", "Postgres"]
}`,
  },
  id_document: {
    intro: "Passports, driving licences, national ID cards and residence permits.",
    knows: [
      "Classifies the document as a passport, driving licence, national ID, residence permit or other.",
      "Copies the machine-readable zone exactly when one is present, and prefers the printed fields if the two disagree.",
      "Resolves day-first and month-first dates using the issuing country's convention.",
      "Reports what is printed. It does not judge whether a document is genuine.",
    ],
    checks: [],
    usedFor: ["Customer onboarding", "Know-your-customer data entry", "Guest and visitor registration"],
    doc: ["PASSPORT   IND", "Surname: RAO", "Given names: ANIL KUMAR", "Date of birth: 14/08/1990", "Date of expiry: 02/05/2031", "P<INDRAO<<ANIL<KUMAR<<<<<<<<<<"],
    sample: `{
  "document_type": "passport",
  "document_number": "Z1234567",
  "first_name": "Anil Kumar",
  "last_name": "Rao",
  "date_of_birth": "1990-08-14",
  "nationality": "IND",
  "issuing_country": "IND",
  "expiry_date": "2031-05-02",
  "mrz": "P<INDRAO<<ANIL<KUMAR<<<<<<<<<<..."
}`,
  },
  contract: {
    intro: "Contracts and agreements: the parties, the dates and the commercial terms, summarised in plain words.",
    knows: [
      "Labels the type of agreement, such as nda, employment, lease or services.",
      "Parties are the legal entities bound by the agreement, with the role the contract gives them.",
      "The effective date is kept separate from the signing dates, and an end date is returned only when the contract fixes one.",
      "Term, renewal, termination and payment terms are short summaries of what the contract says, without interpretation or legal advice.",
    ],
    checks: [],
    usedFor: ["Contract repositories", "Renewal and notice-date tracking", "Vendor onboarding"],
    doc: ["MASTER SERVICES AGREEMENT", "Between Orbit Labs Pvt Ltd (Supplier)", "and Example Traders Ltd (Client)", "Effective 1 January 2027", "Term: 24 months, renews yearly", "Termination: 60 days written notice", "Governing law: India"],
    sample: `{
  "title": "Master Services Agreement",
  "contract_type": "services",
  "parties": [
    { "name": "Orbit Labs Pvt Ltd", "role": "Supplier" },
    { "name": "Example Traders Ltd", "role": "Client" }
  ],
  "effective_date": "2027-01-01",
  "term": "24 months, renewing yearly",
  "termination_terms": "Either party may terminate with 60 days written notice.",
  "governing_law": "India"
}`,
  },
  payslip: {
    intro: "Salary slips and pay stubs: who paid whom, each earning and deduction, and the gross and net figures.",
    knows: [
      "Earnings and deductions keep their labels exactly as printed, such as Basic, HRA, PF, TDS, PAYE or UIF.",
      "Figures come from the current pay period column only. Year-to-date totals are returned separately.",
      "Employer contributions that are not taken from the employee's pay are not treated as deductions.",
      "Net pay is the amount actually paid to the employee.",
    ],
    checks: [
      { code: "earnings_mismatch", text: "The earnings lines do not add up to gross pay." },
      { code: "net_pay_mismatch", text: "Gross pay minus deductions does not equal net pay." },
    ],
    usedFor: ["Income verification for lending", "Tenant screening", "Payroll migration"],
    doc: ["PAYSLIP  November 2026", "Orbit Labs Pvt Ltd", "Employee: Priya Nair  E-1187", "Basic   60,000.00", "HRA   25,000.00", "PF   -7,200.00", "Net pay   77,800.00"],
    sample: `{
  "employer": { "name": "Orbit Labs Pvt Ltd" },
  "employee": { "name": "Priya Nair", "employee_id": "E-1187" },
  "pay_period_start": "2026-11-01",
  "pay_period_end": "2026-11-30",
  "earnings": [
    { "label": "Basic", "amount": 60000 },
    { "label": "HRA", "amount": 25000 }
  ],
  "deductions": [{ "label": "PF", "amount": 7200 }],
  "gross_pay": 85000,
  "total_deductions": 7200,
  "net_pay": 77800
}`,
  },
  bill_of_lading: {
    intro: "Bills of lading and sea waybills: the parties, the voyage, the containers and the cargo.",
    knows: [
      "Shipper, consignee and notify party are read from their own labelled boxes. To order is kept as written.",
      "Container numbers follow the four-letters-seven-digits pattern and are paired with their seal number and type.",
      "Cargo rows carry package count, gross weight and volume with the units as printed.",
      "Forms are dense and often stamped over. A box that is empty or unreadable comes back as null.",
    ],
    checks: [],
    usedFor: ["Freight forwarding systems", "Customs and trade documentation", "Shipment tracking and visibility"],
    doc: ["BILL OF LADING  MAEU123456789", "Shipper: Acme Exports Ltd", "Consignee: To order", "Vessel: MV Horizon  Voy 042E", "Nhava Sheva to Rotterdam", "MSKU1234567  Seal 778812  40HC", "120 cartons  2,450 KGS"],
    sample: `{
  "bl_number": "MAEU123456789",
  "shipper": { "name": "Acme Exports Ltd" },
  "consignee": { "name": "To order" },
  "vessel": "MV Horizon",
  "voyage_number": "042E",
  "port_of_loading": "Nhava Sheva",
  "port_of_discharge": "Rotterdam",
  "containers": [
    { "container_number": "MSKU1234567", "seal_number": "778812", "type": "40HC" }
  ],
  "goods": [
    { "packages": 120, "package_type": "cartons", "gross_weight": 2450, "weight_unit": "KGS" }
  ]
}`,
  },
};

/* ---------- Product capabilities ---------- */

export const capabilities = [
  {
    slug: "sources",
    title: "Sources for every value",
    short: "Each field comes with the page and the text it was read from.",
    intro: "Extraction is only useful if you can trust it. Every value in the response is traceable to the exact words on the page, so your users can see the evidence and your code can check it.",
    points: [
      { title: "Page and text", text: "For each field found, the response gives the page number and the text the value was read from." },
      { title: "Show the evidence", text: "Build review screens where a reviewer clicks a field and sees where it came from, without hunting through the document." },
      { title: "Check it in code", text: "Compare a value with its source text to catch transposed digits or the wrong line before it reaches your database." },
      { title: "Nothing extra to request", text: "Sources are part of every response, for presets and for your own schemas." },
    ],
  },
  {
    slug: "checks",
    title: "Consistency checks",
    short: "Warnings when the numbers in a document do not agree with each other.",
    intro: "Financial documents carry their own proof: line items add up to a subtotal, balances reconcile. Presets run those sums for you and tell you when something is off.",
    points: [
      { title: "Arithmetic you would write anyway", text: "Line items against subtotal, subtotal and tax against total, opening balance and transactions against closing balance, earnings against gross pay." },
      { title: "A warning, not a correction", text: "A failed check never changes the data. It names the fields involved so you can route the document to a person." },
      { title: "Stable codes", text: "Each warning has a code such as totals_mismatch that your code can branch on, and a message a person can read." },
      { title: "Catches both kinds of error", text: "A mismatch can mean a misread digit or a document that is itself wrong. Either way it deserves a look." },
    ],
  },
  {
    slug: "custom-schemas",
    title: "Custom schemas",
    short: "Describe your own fields in one line of JSON.",
    intro: "Your documents are not always one of the eight presets. Describe the fields you want, with their types, and get exactly that shape back.",
    points: [
      { title: "Name and type", text: "Write each field as a name and a type: string, number, integer, boolean or date." },
      { title: "Lists and groups", text: "Nest an object to group fields. Wrap one in square brackets to get a list, such as every insured person on a policy." },
      { title: "JSON Schema accepted", text: "If you already describe your data with JSON Schema, send it as it is." },
      { title: "Always the same shape", text: "Every field is returned every time. A value that is not in the document is null, so your code never has to guess whether a key exists." },
    ],
  },
];

/* ---------- Use cases ---------- */

export const useCases = [
  {
    slug: "accounts-payable",
    title: "Accounts payable automation",
    short: "Read supplier invoices straight into your payables workflow.",
    problem: "Finance teams still key invoices by hand, or maintain a template for every supplier layout. New suppliers and changed layouts break the process.",
    how: [
      "Post each incoming invoice with the invoice preset.",
      "Use the vendor tax number and purchase order number to match it to your records.",
      "Send invoices with warnings, such as totals that do not add up, to a reviewer. Pass the rest straight through.",
    ],
    presets: ["invoice", "receipt"],
    outcomes: ["No template to build or maintain per supplier", "Line items and totals arrive typed and ready to post", "Reviewers see only the documents that need a person"],
  },
  {
    slug: "expense-management",
    title: "Expense management",
    short: "Turn photographed receipts into claim lines.",
    problem: "Employees photograph receipts and then retype the merchant, date and amount. Finance checks each one against the image.",
    how: [
      "Post the photo with the receipt preset as soon as it is taken.",
      "Prefill the claim with merchant, date, total, tax and payment method.",
      "Keep the source text beside each value so an approver can confirm it at a glance.",
    ],
    presets: ["receipt", "invoice"],
    outcomes: ["Claims filled in for the employee", "Tax amounts captured separately for reclaim", "Evidence attached to every figure"],
  },
  {
    slug: "income-verification",
    title: "Lending and income verification",
    short: "Read payslips and bank statements for affordability checks.",
    problem: "Underwriters read payslips and months of bank statements by eye to establish income and outgoings. It is slow and inconsistent.",
    how: [
      "Post payslips with the payslip preset and statements with the bank_statement preset.",
      "Take gross and net pay from the payslip and compare them with salary credits on the statement.",
      "Use the balance check to confirm that every transaction on the statement was captured.",
    ],
    presets: ["payslip", "bank_statement", "id_document"],
    outcomes: ["Every transaction as a signed, dated row", "Reconciliation warnings when a statement does not balance", "Current-period pay kept apart from year-to-date figures"],
  },
  {
    slug: "customer-onboarding",
    title: "Customer onboarding",
    short: "Prefill onboarding forms from identity documents.",
    problem: "New customers type their details from a passport or licence, make mistakes, and abandon long forms.",
    how: [
      "Post a photo of the document with the id_document preset.",
      "Prefill name, date of birth, document number and expiry date.",
      "Store the machine-readable zone alongside the printed fields for your own comparison.",
    ],
    presets: ["id_document", "bank_statement"],
    outcomes: ["Shorter forms and fewer typing errors", "Dates read with the issuing country's convention", "Country and nationality as standard three-letter codes"],
  },
  {
    slug: "recruitment",
    title: "Recruitment and applicant tracking",
    short: "Turn resumes into searchable candidate profiles.",
    problem: "Resumes arrive in every layout. Recruiters copy details into the tracking system or candidates are asked to retype their own CV.",
    how: [
      "Post each resume with the resume preset when a candidate applies.",
      "Load work history, education and skills into the candidate profile.",
      "Search and filter on individual skills and on dates in a consistent format.",
    ],
    presets: ["resume"],
    outcomes: ["Candidates apply without retyping their CV", "Roles and qualifications newest first", "No inferred personal attributes"],
  },
  {
    slug: "freight-and-logistics",
    title: "Freight and logistics",
    short: "Read bills of lading into your shipment records.",
    problem: "Forwarders and shippers rekey bills of lading into their own systems. The forms are dense, stamped and different for every carrier.",
    how: [
      "Post the bill with the bill_of_lading preset.",
      "Create or update the shipment with parties, vessel, voyage and ports.",
      "Load containers with their seal numbers and the cargo rows with weights and volumes.",
    ],
    presets: ["bill_of_lading", "invoice"],
    outcomes: ["Containers paired with seals and types", "Weights and volumes with their printed units", "Empty or unreadable boxes returned as null, not guessed"],
  },
  {
    slug: "contract-intake",
    title: "Contract intake",
    short: "Capture parties, dates and key terms from agreements.",
    problem: "Signed contracts sit in shared drives. Nobody knows when they renew or what notice they need until it is too late.",
    how: [
      "Post each signed agreement with the contract preset.",
      "Record the parties, effective date, end date and governing law in your repository.",
      "Use the renewal and termination summaries to set reminders.",
    ],
    presets: ["contract"],
    outcomes: ["A consistent record for every agreement", "Plain summaries of term, renewal and termination", "Signatories listed with the party they signed for"],
  },
];

/* ---------- Home page ---------- */

export const stats = [
  { value: 8, label: "document types ready to use" },
  { value: 1, label: "endpoint to integrate" },
  { value: 4, label: "file formats accepted" },
  { value: 5, label: "field types for your own schemas" },
];

export const comparison = {
  columns: ["Template-based OCR", "Building it yourself", "EasyDocParse"],
  rows: [
    { label: "New document layout", values: ["A new template for each layout", "Prompt changes and retesting", "Works without setup"] },
    { label: "Output shape", values: ["Fixed by the vendor", "Whatever your prompt produces", "Your schema, every field always present"] },
    { label: "Where a value came from", values: ["Coordinates, if any", "You build it", "Page and source text for each field"] },
    { label: "Wrong or inconsistent figures", values: ["Not detected", "You write the checks", "Warnings from built-in checks"] },
    { label: "Time to first result", values: ["Days of setup", "Weeks of engineering", "One request"] },
  ],
};

export const homeFaqs = [
  { q: "Which documents can it read?", a: "Any PDF, PNG, JPEG or WebP. Eight common document types have ready presets, and for anything else you describe your own fields." },
  { q: "Do I need to train it or set up templates?", a: "No. There is nothing to train and no zones to draw. A new layout of the same document type works without changes." },
  { q: "What happens when a value is not in the document?", a: "The field is still returned, with the value null. The API does not invent values to fill a schema." },
  { q: "How do I know a value is right?", a: "Each field comes with the page and text it was read from, and presets warn you when figures in the document do not agree with each other." },
  { q: "How large can a document be?", a: "Up to 50 MB and 500 pages. Documents of up to 20 pages are answered in the same request. Longer ones are read in the background, and you fetch the result or receive it at your webhook." },
  { q: "Is there a client library?", a: "Not yet. The API is one multipart request, so it works from any language with an HTTP client. Libraries are on the roadmap." },
];

/* ---------- Roadmap, security, about ---------- */

export const roadmap = [
  {
    stage: "Available now",
    items: [
      { title: "Extraction API", text: "One endpoint for PDFs and images, with presets, custom schemas, sources and warnings." },
      { title: "Eight presets", text: "Invoice, receipt, bank statement, resume, ID document, contract, payslip and bill of lading." },
      { title: "Long documents", text: "Up to 500 pages read in the background, with progress you can poll and the result sent to your webhook." },
      { title: "Stored results", text: "Fetch any extraction again for 7 days." },
      { title: "Self-service signup", text: "Sign in with GitHub, Google or your email and create an API key yourself." },
      { title: "Dashboard", text: "Your plan, usage and API keys in one place." },
    ],
  },
  {
    stage: "In progress",
    items: [
      { title: "Card billing", text: "Monthly plans paid by card." },
      { title: "Past extractions in the dashboard", text: "Browse and reopen recent results without calling the API." },
    ],
  },
  {
    stage: "Planned",
    items: [
      { title: "Client libraries", text: "Official libraries for Node.js and Python." },
      { title: "More presets", text: "Tell us which document you want next." },
    ],
  },
];

export const securityPoints = [
  { title: "API keys are stored as hashes", text: "We store only a SHA-256 hash of each key. The key itself is shown once, when it is created, and cannot be read back." },
  { title: "Your file is not kept", text: "The uploaded document is used to produce the extraction. A document sent for background reading is held only until it has been read, then deleted. Only the extracted data, its sources and any warnings are stored." },
  { title: "Results expire after 7 days", text: "A stored extraction can be fetched for 7 days. After that the API no longer returns it." },
  { title: "Results belong to one account", text: "An extraction can be fetched only with a key from the account that created it." },
  { title: "Keys can be revoked", text: "A revoked key stops working immediately." },
  { title: "Encrypted in transit", text: "The API is served over HTTPS only." },
];

/* ---------- Docs ---------- */

export const docPages = [
  { slug: "", title: "Quickstart", summary: "Make your first request in a few minutes." },
  { slug: "authentication", title: "Authentication", summary: "API keys and how to send them." },
  { slug: "extract", title: "Extract a document", summary: "The one endpoint that does the work." },
  { slug: "schemas", title: "Schemas", summary: "Presets, your own fields and JSON Schema." },
  { slug: "response", title: "The response", summary: "Data, sources and warnings." },
  { slug: "long-documents", title: "Long documents", summary: "Background reading for documents of up to 500 pages." },
  { slug: "webhooks", title: "Webhooks", summary: "Be called when a background extraction finishes." },
  { slug: "retrieve", title: "Fetch a result", summary: "Get an extraction, or its progress, by id." },
  { slug: "errors", title: "Errors", summary: "Every error code and what to do about it." },
  { slug: "limits", title: "Limits", summary: "File size, pages and retention." },
];

/* ---------- Navigation ---------- */

export const menus = [
  {
    key: "product",
    label: "Product",
    href: "/product",
    intro: "One API that reads documents into the structure you ask for, with evidence for every value.",
    allLabel: "Product overview",
    links: [
      ...capabilities.map((c) => ({ href: `/product/${c.slug}`, label: c.title })),
      { href: "/playground", label: "Playground" },
      { href: "/accuracy", label: "Accuracy" },
      { href: "/compare", label: "Compare" },
      { href: "/security", label: "Security and data" },
      { href: "/roadmap", label: "Roadmap" },
    ],
  },
  {
    key: "documents",
    label: "Document types",
    href: "/presets",
    intro: "Eight presets with ready-made schemas and document knowledge built in.",
    allLabel: "All document types",
    links: presets.map((p) => ({ href: `/presets/${p.name}`, label: p.title })),
  },
  {
    key: "use-cases",
    label: "Use cases",
    href: "/use-cases",
    intro: "What teams build with document extraction.",
    allLabel: "All use cases",
    links: useCases.map((u) => ({ href: `/use-cases/${u.slug}`, label: u.title })),
  },
  {
    key: "developers",
    label: "Developers",
    href: "/docs",
    intro: "Everything you need to integrate, on a handful of short pages.",
    allLabel: "Documentation",
    links: docPages.map((d) => ({ href: d.slug ? `/docs/${d.slug}` : "/docs", label: d.title })),
  },
];

/* ---------- Accuracy ---------- */

/**
 * Results of the evaluation in `api/eval`, run on 7 December 2026 against the engine the hosted
 * service uses. Update these only from a fresh run: every number here is a measured one.
 */
export const accuracy = {
  measuredOn: "7 December 2026",
  results: [
    { document: "Invoice, 46 line items", kind: "Text PDF", pages: 2, right: 203, total: 203, seconds: 22 },
    { document: "Receipt", kind: "Text PDF", pages: 1, right: 24, total: 24, seconds: 19 },
    { document: "Resume", kind: "Text PDF", pages: 1, right: 35, total: 35, seconds: 10 },
    { document: "Bank statement", kind: "Text PDF", pages: 12, right: 1808, total: 1808, seconds: 83 },
    { document: "Bank statement", kind: "Text PDF", pages: 40, right: 6063, total: 6064, seconds: 125 },
    { document: "Bank statement", kind: "Text PDF", pages: 120, right: 18224, total: 18224, seconds: 283 },
    { document: "Invoice, 46 line items", kind: "Scan", pages: 2, right: 203, total: 203, seconds: 15 },
    { document: "Receipt", kind: "Scan", pages: 1, right: 23, total: 24, seconds: 10 },
    { document: "Resume", kind: "Scan", pages: 1, right: 35, total: 35, seconds: 6 },
    { document: "Bank statement", kind: "Scan", pages: 12, right: 1648, total: 1808, seconds: 77 },
  ],
  method: [
    { title: "Documents with known answers", text: "A script builds each test document from data it also keeps, so there is an exact right answer for every field: every line item, every transaction, every date." },
    { title: "The real pipeline", text: "Each document goes through the same reading code and the same model the hosted API uses, including the page-by-page reading of long documents." },
    { title: "Every value is scored", text: "A value counts as right only if it matches exactly. A number that is one cent off, a missing row or a date in the wrong year is a miss. Nothing is rounded in our favour." },
    { title: "Scans are made the hard way", text: "For the scan rows, each page is turned into a picture first, so the model has no text layer to lean on and must read the image." },
  ],
  limits: [
    "These are documents we generated, with clean layouts. Real documents are messier: stamps, handwriting, skewed photos, unusual layouts. Expect lower numbers on those, and test with your own.",
    "Four presets have been measured so far: invoice, receipt, bank statement and resume. ID document, contract, payslip and bill of lading are built but not yet measured.",
    "Dense tables in scans are the weak spot. On the scanned 12-page statement, most misses came from rows that slipped out of position in long tables; the scoring compares row by row, so one slipped row marks the rows after it as wrong too.",
    "The model can give a different answer on a second run. Each row above is one run, not an average.",
  ],
};
