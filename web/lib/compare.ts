// Comparisons with other document extraction services.
//
// Rules for this file:
// - A statement about another company must come from that company's own public pages, linked in `sources`.
// - Where their pages do not say, write "Not stated on their site". Never guess, and never claim they lack something.
// - Say plainly where they are stronger. A comparison that only flatters us is not believed.
// - Update `checkedOn` only after reading the linked pages again.

export const checkedOn = "9 December 2026";

export type Row = { topic: string; us: string; them: string };

export type Competitor = {
  slug: string;
  name: string;
  /** The search phrase the page answers. */
  title: string;
  description: string;
  /** What they are, in words close to their own. */
  about: string;
  /** One paragraph: the real difference, told fairly. */
  summary: string;
  rows: Row[];
  chooseThem: string[];
  chooseUs: string[];
  sources: { label: string; href: string }[];
};

/** Our own side of every table, so the three pages cannot drift apart. */
const us = {
  price: "Free for 100 pages a month, with no card. Pro is $20 a month for 1,000 pages; Scale is $90 a month for 6,000.",
  fields: "Send the fields you want with the request, as a short list or a JSON Schema. The JSON that comes back has exactly that shape. Nothing to set up first.",
  types: "Eight ready-made types: invoice, receipt, bank statement, resume, ID document, contract, payslip and bill of lading.",
  where: "The page number and the text each value was read from. No boxes drawn on the page and no confidence scores; presets warn when figures disagree.",
  files: "PDF, PNG, JPEG and WebP, up to 50 MB and 500 pages. Up to 20 pages are read while you wait; longer documents run in the background with a signed callback.",
  open: "Open source under AGPL 3.0. You can run the whole service yourself.",
  compliance: "No certifications yet. Hosted in the United States. Uploaded files are not kept after reading; results are kept for 7 days.",
  start: "Create an API key in the dashboard and send one request.",
};

export const competitors: Competitor[] = [
  {
    slug: "mindee",
    name: "Mindee",
    title: "EasyDocParse vs Mindee",
    description: "A fair comparison of EasyDocParse and Mindee for document extraction: pricing, custom fields, document types, sources, limits and self-hosting.",
    about: "Mindee is a hosted document processing API with a catalogue of ready-made models, client libraries in six languages and a platform for building extraction models.",
    summary:
      "Both turn documents into structured data through an API. Mindee is the more mature service: more ready-made document types, official client libraries, security certifications and a choice of processing region. EasyDocParse is smaller and simpler: it has a free plan, you send your fields with each request without creating a model first, and the code is open source so you can run it yourself.",
    rows: [
      { topic: "Price to start", us: us.price, them: "No permanent free plan: a 14-day trial with 200 credits, limited to 10 pages per document. Paid plans are billed in credits, where one page is one credit, with reference prices from €44 a month on annual billing. See their pricing page for current figures." },
      { topic: "Your own fields", us: us.fields, them: "You build an extraction model on their platform and define its data schema, with an AI assistant to help. A request names that model, and can override the schema for that one call. One level of nesting; they recommend at most 25 fields." },
      { topic: "Ready-made document types", us: us.types, them: "27 templates, including invoices, receipts, IDs, passports, bank statements, pay stubs, resumes, bills of lading and contracts, plus tools to split, crop and classify documents." },
      { topic: "Where each value came from", us: us.where, them: "The page and a polygon around each value, and a confidence level of low, medium, high or certain. Both are options you switch on; confidence costs 1.5 credits a page instead of 1." },
      { topic: "Files and limits", us: us.files, them: "PDF, JPEG, PNG, WebP, TIFF and HEIC, up to 100 MB. Every request is processed in the background: you poll for the result or receive a webhook." },
      { topic: "Open source and self-hosting", us: us.open, them: "The client libraries are open source under the MIT licence. The extraction service is a hosted API; their site does not describe a self-hosted version." },
      { topic: "Security and data", us: us.compliance, them: "SOC 2 Type II, GDPR with a data processing agreement, and HIPAA-eligible infrastructure. Processing in the EU or the US on Pro and Enterprise plans. Uploaded files are not stored by default; results are kept for hours, not days." },
      { topic: "Getting started", us: us.start, them: "Sign up, create or pick a model on the platform, then call it. Official libraries for Python, Node.js, PHP, Ruby, Java and .NET." },
    ],
    chooseThem: [
      "You need a document type we do not have ready, such as passports, customs declarations or purchase orders.",
      "You need a box around each value on the page, or a confidence level, to drive a review screen.",
      "Your buyer asks for SOC 2 or for processing inside the EU.",
      "You want an official client library in your language.",
    ],
    chooseUs: [
      "You want a free plan that does not end after 14 days.",
      "You want to send a schema with the request and get JSON in that shape, with no model to create or manage.",
      "You want to read the code, or run the service on your own servers.",
      "You want prices in plain pages, published on the site.",
    ],
    sources: [
      { label: "Mindee pricing", href: "https://www.mindee.com/pricing" },
      { label: "Mindee plans (documentation)", href: "https://docs.mindee.com/account-management/plans" },
      { label: "Mindee extraction models", href: "https://docs.mindee.com/extraction-models/extraction-models-overview" },
      { label: "Mindee technical limitations", href: "https://docs.mindee.com/integrations/technical-limitations" },
      { label: "Mindee products", href: "https://www.mindee.com/products" },
      { label: "Mindee security", href: "https://www.mindee.com/platform/security" },
    ],
  },
  {
    slug: "nanonets",
    name: "Nanonets",
    title: "EasyDocParse vs Nanonets",
    description: "A fair comparison of EasyDocParse and Nanonets: an extraction API for developers against a workflow platform for document-heavy business processes.",
    about: "Nanonets is a platform for automating business processes that start with documents: it imports files, extracts data, routes them for approval and exports to accounting and business systems.",
    summary:
      "These are different kinds of product. Nanonets is a workflow platform for operations and finance teams: inboxes, approval steps, human review and exports to systems such as QuickBooks, Xero, NetSuite and SAP. EasyDocParse is one API call for developers who are building the workflow themselves and only need the document turned into JSON. If you want the whole process handled, Nanonets does far more. If you want a small, predictable building block, EasyDocParse is simpler and cheaper per page.",
    rows: [
      { topic: "Price to start", us: us.price, them: "$50 in credits to start, with no card. After that, credits are bought and spent per step: their pricing page lists data extraction at $0.30 a run, where each page read is one run, and says a typical invoice workflow comes to under $2 per invoice. Larger plans are quoted on request." },
      { topic: "Your own fields", us: us.fields, them: "You create a model on their platform and define its fields as labels with descriptions. Models can work without training data, learn from files you approve, or be trained on at least 10 annotated samples." },
      { topic: "Ready-made document types", us: us.types, them: "Their documentation lists ready-made models for invoices, purchase orders, bank statements, driving licences, bills of lading, passports and receipts." },
      { topic: "Where each value came from", us: us.where, them: "The page, a box around each value and a confidence score." },
      { topic: "Files and limits", us: us.files, them: "PDF, PNG, JPG and TIFF, and also CSV, XLS, XLSX, TXT and DOCX. An optional background mode for longer files. We did not find a maximum file size on their site." },
      { topic: "Open source and self-hosting", us: us.open, them: "The platform is commercial. Private cloud and on-premises deployment are offered on the Enterprise plan. Separately, they publish open-source tools, including the DocStrange library under the MIT licence." },
      { topic: "Security and data", us: us.compliance, them: "ISO 27001 certification and a yearly SOC 2 Type II examination. Servers in the United States, the EU and India, with data residency and a HIPAA agreement on the Enterprise plan." },
      { topic: "Beyond extraction", us: "Nothing: one API that returns JSON. Routing, review and exports are yours to build.", them: "A workflow builder, approval rules, a review screen for people, duplicate detection, and exports to accounting and business systems." },
    ],
    chooseThem: [
      "You want the whole process handled: inbox, extraction, approval and export to your accounting system.",
      "People who are not developers will set up and run the process.",
      "You need a review screen for staff, with low-confidence results sent to a person.",
      "You need the service inside your own cloud with a vendor contract, certifications and support.",
    ],
    chooseUs: [
      "You are a developer and want one request that returns JSON, with the workflow in your own code.",
      "You want to send a schema with each request, with no model to create first.",
      "You want a known price per page: $0.02 on Pro, against $0.30 for each page of extraction on their published price list.",
      "You want the source code, free to run yourself.",
    ],
    sources: [
      { label: "Nanonets pricing", href: "https://nanonets.com/pricing" },
      { label: "Nanonets billing by usage", href: "https://docs.nanonets.com/docs/consumption-based-billing" },
      { label: "Nanonets overview", href: "https://docs.nanonets.com/docs/nanonets-overview" },
      { label: "Nanonets file formats", href: "https://docs.nanonets.com/docs/file-formats" },
      { label: "Nanonets on-premises", href: "https://docs.nanonets.com/docs/on-prem-offerings" },
      { label: "Nanonets privacy notice", href: "https://legal.nanonets.com/privacy" },
    ],
  },
  {
    slug: "amazon-textract",
    name: "Amazon Textract",
    title: "EasyDocParse vs Amazon Textract",
    description: "A fair comparison of EasyDocParse and Amazon Textract: price per page, custom fields, document types, limits and what you need to set up.",
    about: "Amazon Textract is the document analysis service of Amazon Web Services. Textract Core detects text, forms, tables and answers to queries; Textract Insights, a newer generative AI capability, extracts fields from a schema.",
    summary:
      "Textract is built for very large volumes inside AWS: documents of up to 3,000 pages, 18 regions, deep compliance coverage and raw text reading at a fraction of a cent per page. It is also more work to use: you need an AWS account, permissions and storage buckets, and with Textract Core you assemble your fields from low-level blocks. EasyDocParse does less, but one request with a schema returns finished JSON, and you can start on a free plan without a cloud account.",
    rows: [
      { topic: "Price to start", us: us.price, them: "Pay per page with no minimum. In US East: $1.50 per 1,000 pages for plain text, $10 per 1,000 for invoices and receipts, $15 per 1,000 for queries, $50 per 1,000 for forms, and $40 per 1,000 for schema-based extraction with Textract Insights. New AWS customers get a free tier for three months." },
      { topic: "Your own fields", us: us.fields, them: "Textract Core: ask up to 15 questions per page, or 30 in background jobs, and assemble the answers from blocks yourself. Textract Insights: describe your fields in a blueprint, which uses AWS's own schema format, and receive JSON keyed by those fields; it runs only as a background job through S3, in two US regions." },
      { topic: "Ready-made document types", us: us.types, them: "Invoices and receipts, US passports and driving licences, and 36 kinds of mortgage document in Core. Insights adds 35 public blueprints, including bank statements and payslips. Resumes, contracts and bills of lading are not in the lists we read." },
      { topic: "Where each value came from", us: us.where, them: "The page, the exact position of each item and a confidence score, down to single words and table cells in Core." },
      { topic: "Files and limits", us: us.files, them: "PDF, PNG, JPEG and TIFF. While you wait: one page, up to 10 MB. Background jobs: up to 3,000 pages and 500 MB, with the document in an S3 bucket and completion announced through a notification topic." },
      { topic: "Open source and self-hosting", us: us.open, them: "A service inside AWS. Their pages do not describe a self-hosted version." },
      { topic: "Security and data", us: us.compliance, them: "HIPAA eligible and covered by SOC, ISO and PCI programmes. Core is available in 18 regions. AWS may use content to improve the service unless you opt out through an AWS Organizations policy." },
      { topic: "Getting started", us: us.start, them: "An AWS account, an identity with permissions, and S3 buckets for anything longer than one page." },
    ],
    chooseThem: [
      "Your systems already run on AWS and documents already sit in S3.",
      "You process very large volumes, or documents longer than 500 pages.",
      "You mostly need raw text, tables or word positions, where its price per page is far lower than ours.",
      "You need handwriting, signature detection, a specific region, or HIPAA and PCI coverage.",
    ],
    chooseUs: [
      "You want finished JSON in your own shape from one request, without assembling blocks or learning a blueprint format.",
      "You want to send a multi-page PDF directly and get the answer back in the same request, up to 20 pages.",
      "You do not want to set up a cloud account, permissions and storage to read a document.",
      "You want open-source code you can run anywhere, including outside AWS.",
    ],
    sources: [
      { label: "Amazon Textract pricing", href: "https://aws.amazon.com/textract/pricing/" },
      { label: "What is Amazon Textract", href: "https://docs.aws.amazon.com/textract/latest/dg/what-is.html" },
      { label: "Textract limits", href: "https://docs.aws.amazon.com/textract/latest/dg/limits-document.html" },
      { label: "Textract Insights compared with Core", href: "https://docs.aws.amazon.com/textract/latest/dg/insights-compared-core.html" },
      { label: "Textract Insights custom extraction", href: "https://docs.aws.amazon.com/textract/latest/dg/insights-custom-extraction.html" },
      { label: "Amazon Textract FAQs", href: "https://aws.amazon.com/textract/faqs/" },
    ],
  },
];

/** The short table on the overview page: one line per topic, all four side by side. */
export const overview: { topic: string; us: string; cells: Record<string, string> }[] = [
  { topic: "Best for", us: "Developers who want JSON from one request", cells: { mindee: "Teams wanting a mature API with many ready models", nanonets: "Operations teams automating a whole process", "amazon-textract": "Large volumes inside AWS" } },
  { topic: "Free to start", us: "100 pages every month", cells: { mindee: "14-day trial, 200 credits", nanonets: "$50 in credits", "amazon-textract": "Free tier for three months" } },
  { topic: "Your own fields", us: "Schema sent with the request", cells: { mindee: "Model built on their platform", nanonets: "Model built on their platform", "amazon-textract": "Queries, or a blueprint in background jobs" } },
  { topic: "Ready-made types", us: "8", cells: { mindee: "27", nanonets: "7 listed", "amazon-textract": "Invoices, receipts, US IDs, mortgage documents and more" } },
  { topic: "Position on the page and confidence", us: "Page and text only", cells: { mindee: "Yes, as options", nanonets: "Yes", "amazon-textract": "Yes" } },
  { topic: "Open source, run it yourself", us: "Yes", cells: { mindee: "Client libraries only", nanonets: "On-premises on Enterprise; not open source", "amazon-textract": "No, an AWS service" } },
  { topic: "Security certifications", us: "None yet", cells: { mindee: "SOC 2 Type II", nanonets: "ISO 27001, SOC 2 Type II", "amazon-textract": "HIPAA eligible, SOC, ISO, PCI" } },
];
