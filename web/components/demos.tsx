"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/* ---------- Hero: a document becomes JSON, for three document types in turn ---------- */

interface HeroDoc {
  key: string;
  label: string;
  doc: string[];
  json: string[];
}

export function HeroDemo({ docs }: { docs: HeroDoc[] }) {
  const [state, setState] = useState({ active: 0, shown: 99, auto: true });
  const { active, shown } = state;
  const current = docs[active]!;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setState((s) => {
        const length = docs[s.active]!.json.length;
        if (s.shown < length + 7) return { ...s, shown: s.shown + 1 };
        return { ...s, active: s.auto ? (s.active + 1) % docs.length : s.active, shown: 0 };
      });
    }, 380);
    return () => clearInterval(timer);
  }, [docs]);

  const visible = Math.min(shown, current.json.length);
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div role="tablist" aria-label="Example document" className="mb-4 flex gap-1.5">
        {docs.map((doc, index) => (
          <button
            key={doc.key}
            type="button"
            role="tab"
            aria-selected={index === active}
            onClick={() => setState({ active: index, shown: 0, auto: false })}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${index === active ? "bg-white text-ink" : "text-slate-300 hover:bg-white/10"}`}
          >
            {doc.label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-[0.85fr_1.15fr]" aria-hidden="true">
        <div key={current.key} className="fade-in rounded-lg bg-white p-5 text-[11px] leading-5 text-ink shadow-lg">
          {current.doc.map((line, index) => (
            <p key={line} className={index === 0 ? "mb-2 text-sm font-semibold" : "border-t border-line/70 py-1 text-body first:border-t-0"}>
              {line}
            </p>
          ))}
          <div className="mt-3 h-1 overflow-hidden rounded bg-mist">
            <div className="h-full bg-accent transition-all duration-300" style={{ width: `${(visible / current.json.length) * 100}%` }} />
          </div>
        </div>
        <pre className="min-h-[17rem] overflow-hidden rounded-lg bg-ink p-4 text-[12px] leading-6 text-sky-100">
          {current.json.slice(0, visible).map((line, index) => (
            <span key={current.key + index} className="fade-in block whitespace-pre">{line}</span>
          ))}
        </pre>
      </div>
    </div>
  );
}

/* ---------- Sources: pick a field, see where it came from ---------- */

const SOURCE_DOC = ["INVOICE INV-1042", "Acme Supplies Pvt Ltd", "Bill to: Example Traders", "Date: 2026-12-01", "Widgets x 10 @ 50.00   500.00", "GST 18%   90.00", "Total: INR 590.00"];
const SOURCE_FIELDS = [
  { field: "invoice_number", value: "INV-1042", line: 0 },
  { field: "vendor.name", value: "Acme Supplies Pvt Ltd", line: 1 },
  { field: "customer.name", value: "Example Traders", line: 2 },
  { field: "invoice_date", value: "2026-12-01", line: 3 },
  { field: "line_items[0].amount", value: "500", line: 4 },
  { field: "tax", value: "90", line: 5 },
  { field: "total", value: "590", line: 6 },
];

export function SourceExplorer() {
  const [active, setActive] = useState(6);
  const current = SOURCE_FIELDS[active]!;
  return (
    <div className="grid gap-5 rounded-xl border border-line bg-white p-5 md:grid-cols-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-body">Extracted fields</p>
        <ul className="mt-3 space-y-1.5">
          {SOURCE_FIELDS.map((item, index) => (
            <li key={item.field}>
              <button
                type="button"
                aria-pressed={index === active}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
                className={`flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors ${index === active ? "border-accent bg-accent/5" : "border-line hover:border-accent"}`}
              >
                <span className="font-mono text-[12px] text-ink">{item.field}</span>
                <span className="truncate text-ink">{item.value}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-body">Document, page 1</p>
        <div className="mt-3 rounded-lg border border-line bg-mist p-4 text-[13px] leading-7 text-ink">
          {SOURCE_DOC.map((line, index) => (
            <p key={line} className={`rounded px-2 transition-colors duration-300 ${index === current.line ? "bg-amber-200 font-medium" : ""}`}>
              {line}
            </p>
          ))}
        </div>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-ink p-3 text-[12px] leading-6 text-sky-100">
{`"${current.field}": { "page": 1, "text": "${SOURCE_DOC[current.line]}" }`}
        </pre>
      </div>
    </div>
  );
}

/* ---------- Checks: change a figure, watch the warning appear ---------- */

export function ChecksDemo() {
  const [total, setTotal] = useState(590);
  const expected = 500 + 90;
  const off = total !== expected;
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-body">Extracted from the invoice</p>
          <dl className="mt-3 divide-y divide-line rounded-lg border border-line text-sm">
            <div className="flex justify-between px-4 py-2.5"><dt className="font-mono text-[12px] text-ink">subtotal</dt><dd className="text-ink">500</dd></div>
            <div className="flex justify-between px-4 py-2.5"><dt className="font-mono text-[12px] text-ink">tax</dt><dd className="text-ink">90</dd></div>
            <div className={`flex justify-between px-4 py-2.5 transition-colors ${off ? "bg-amber-50" : ""}`}>
              <dt className="font-mono text-[12px] text-ink">total</dt>
              <dd className="font-semibold text-ink">{total}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm">Pretend the document printed a different total:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[590, 950, 509].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={total === value}
                onClick={() => setTotal(value)}
                className={`rounded-md border px-3.5 py-2 text-sm font-semibold transition-colors ${total === value ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink"}`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-wide text-body">Warnings in the response</p>
          {off ? (
            <pre key={total} className="fade-in mt-3 overflow-x-auto rounded-lg bg-ink p-4 text-[12px] leading-6 text-amber-200">
{`"warnings": [
  {
    "code": "totals_mismatch",
    "message": "Subtotal plus tax minus discount
                is ${expected}, but total is ${total}.",
    "fields": ["subtotal", "tax", "discount", "total"]
  }
]`}
            </pre>
          ) : (
            <pre className="fade-in mt-3 rounded-lg bg-ink p-4 text-[12px] leading-6 text-emerald-200">{`"warnings": []`}</pre>
          )}
          <p className="mt-3 text-sm">{off ? "The data is returned unchanged. The warning tells you which fields to review." : "The figures agree, so there is nothing to flag."}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Schema builder: add fields, get the request ---------- */

const TYPES = ["string", "number", "integer", "boolean", "date"];

export function SchemaBuilder({ apiBase }: { apiBase: string }) {
  const [fields, setFields] = useState([
    { name: "policy_number", type: "string" },
    { name: "start_date", type: "date" },
    { name: "premium", type: "number" },
  ]);
  const update = (index: number, patch: Partial<{ name: string; type: string }>) =>
    setFields((list) => list.map((field, i) => (i === index ? { ...field, ...patch } : field)));
  const named = fields.filter((field) => field.name.trim());
  const schema = `{${named.map((field) => `"${field.name.trim()}": "${field.type}"`).join(", ")}}`;
  const request = `curl ${apiBase}/v1/extract \\\n  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY" \\\n  -F file=@document.pdf \\\n  -F 'schema=${schema}'`;
  const response = `{\n${named.map((field) => `  "${field.name.trim()}": ${{ string: '"..."', date: '"2026-12-01"', number: "1250.5", integer: "3", boolean: "true" }[field.type]}`).join(",\n")}\n}`;

  return (
    <div className="grid gap-5 rounded-xl border border-line bg-white p-5 lg:grid-cols-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-body">Your fields</p>
        <ul className="mt-3 space-y-2">
          {fields.map((field, index) => (
            <li key={index} className="flex gap-2">
              <input
                aria-label={`Field ${index + 1} name`}
                value={field.name}
                onChange={(event) => update(index, { name: event.target.value.replace(/[^a-zA-Z0-9_]/g, "_") })}
                className="min-w-0 flex-1 rounded-md border border-line px-3 py-2 font-mono text-[13px] text-ink"
              />
              <select
                aria-label={`Field ${index + 1} type`}
                value={field.type}
                onChange={(event) => update(index, { type: event.target.value })}
                className="rounded-md border border-line bg-white px-2 py-2 text-sm text-ink"
              >
                {TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
              <button
                type="button"
                aria-label={`Remove field ${index + 1}`}
                onClick={() => setFields((list) => list.filter((_, i) => i !== index))}
                className="rounded-md border border-line px-3 text-sm text-ink hover:border-ink"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setFields((list) => [...list, { name: `field_${list.length + 1}`, type: "string" }])}
          className="mt-3 rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-ink"
        >
          Add a field
        </button>
      </div>
      <div className="min-w-0 space-y-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-body">Request</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-ink p-4 text-[12px] leading-6 text-slate-100">{request}</pre>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-body">Shape of the data you get back</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-ink p-4 text-[12px] leading-6 text-sky-100">{response}</pre>
        </div>
      </div>
    </div>
  );
}

/* ---------- Use case browser on the home page ---------- */

interface TabCase {
  slug: string;
  title: string;
  short: string;
  outcomes: string[];
  presets: string[];
}

export function UseCaseTabs({ items }: { items: TabCase[] }) {
  const [active, setActive] = useState(0);
  const current = items[active]!;
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
      <div role="tablist" aria-label="Use cases" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((item, index) => (
          <button
            key={item.slug}
            type="button"
            role="tab"
            aria-selected={index === active}
            onClick={() => setActive(index)}
            className={`shrink-0 rounded-md border px-4 py-3 text-left text-sm font-semibold transition-colors lg:shrink ${index === active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"}`}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div key={current.slug} role="tabpanel" className="fade-in rounded-lg border border-line bg-white p-8">
        <h3 className="text-2xl font-semibold">{current.title}</h3>
        <p className="mt-3 text-lg leading-relaxed">{current.short}</p>
        <ul className="mt-6 grid gap-3">
          {current.outcomes.map((point) => (
            <li key={point} className="flex gap-3 text-sm leading-relaxed">
              <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
              {point}
            </li>
          ))}
        </ul>
        <p className="mt-6 flex flex-wrap gap-2">
          {current.presets.map((preset) => (
            <span key={preset} className="rounded-full bg-mist px-3 py-1 font-mono text-xs text-ink">{preset}</span>
          ))}
        </p>
        <Link href={`/use-cases/${current.slug}`} className="mt-7 inline-block text-sm font-semibold text-accent hover:underline">
          See how it works
        </Link>
      </div>
    </div>
  );
}

/* ---------- Pricing: which plan fits a monthly volume ---------- */

export function PlanFinder({ plans }: { plans: { name: string; price: string; limit: number }[] }) {
  const steps = [50, 100, 250, 500, 1000, 2000, 4000, 6000, 10000, 25000];
  const [index, setIndex] = useState(3);
  const pages = steps[index]!;
  const plan = plans.find((item) => pages <= item.limit);
  return (
    <div className="rounded-xl border border-line bg-white p-7">
      <label htmlFor="volume" className="text-sm font-semibold text-ink">How many pages do you process a month?</label>
      <p className="mt-3 text-4xl font-semibold text-ink">{pages.toLocaleString("en-US")} <span className="text-base font-normal text-body">pages</span></p>
      <input
        id="volume"
        type="range"
        min={0}
        max={steps.length - 1}
        value={index}
        onChange={(event) => setIndex(Number(event.target.value))}
        className="mt-4 w-full accent-[#0f62fe]"
      />
      <p key={plan?.name ?? "custom"} className="fade-in mt-5 rounded-lg bg-mist px-5 py-4 text-sm" aria-live="polite">
        {plan ? (
          <>
            The <span className="font-semibold text-ink">{plan.name}</span> plan covers this at{" "}
            <span className="font-semibold text-ink">{plan.price}</span> a month.
          </>
        ) : (
          <>That is more than the Scale plan includes. Email us and we will set up a volume plan.</>
        )}
      </p>
    </div>
  );
}
