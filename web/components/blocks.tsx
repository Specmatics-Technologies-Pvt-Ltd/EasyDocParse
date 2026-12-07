import Link from "next/link";
import type { PresetField } from "@/lib/content";

/** Animated five-stage pipeline: what happens to a document after it is posted. */
export function Pipeline() {
  const stages = [
    { title: "Upload", text: "PDF or image" },
    { title: "Read", text: "Every page, as a whole" },
    { title: "Structure", text: "Into your schema" },
    { title: "Check", text: "Sums and balances" },
    { title: "Respond", text: "JSON with sources" },
  ];
  return (
    <ol className="grid gap-4 md:grid-cols-5">
      {stages.map((stage, index) => (
        <li key={stage.title} className="relative rounded-lg border border-white/15 bg-white/[0.04] p-5">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky-300">
            <span className="pulse-node h-2 w-2 rounded-full bg-sky-300" style={{ animationDelay: `${index * 0.45}s` }} />
            Step {index + 1}
          </span>
          <p className="mt-3 text-lg font-semibold text-white">{stage.title}</p>
          <p className="mt-1 text-sm text-slate-300">{stage.text}</p>
          {index < stages.length - 1 ? (
            <svg className="absolute -right-4 top-1/2 hidden h-2 w-4 md:block" viewBox="0 0 16 2" aria-hidden="true">
              <line x1="0" y1="1" x2="16" y2="1" className="flow stroke-sky-400" strokeWidth="2" />
            </svg>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** Endless strip of field names, to show the breadth of what comes back. */
export function Marquee({ items }: { items: string[] }) {
  return (
    <div className="marquee overflow-hidden border-y border-line bg-white py-4" aria-hidden="true">
      <div className="marquee-track gap-3 pr-3">
        {[...items, ...items].map((item, index) => (
          <span key={index} className="shrink-0 rounded-full border border-line px-4 py-1.5 font-mono text-xs text-ink">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold text-ink">
            {item.q}
            <span aria-hidden="true" className="text-xl font-normal text-body transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FieldList({ fields, depth = 0 }: { fields: PresetField[]; depth?: number }) {
  return (
    <ul className={depth === 0 ? "divide-y divide-line" : "mt-2 space-y-1.5 border-l border-line pl-4"}>
      {fields.map((field) => (
        <li key={field.name} className={depth === 0 ? "py-2.5" : ""}>
          <span className="font-mono text-[13px] text-ink">{field.name}</span>{" "}
          <span className="text-xs text-body">{field.type}</span>
          {field.children ? <FieldList fields={field.children} depth={depth + 1} /> : null}
        </li>
      ))}
    </ul>
  );
}

/** A small paper-like rendering of a document, built from a few lines of text. */
export function DocMock({ lines }: { lines: string[] }) {
  return (
    <div className="rounded-lg border border-line bg-white p-6 text-[13px] leading-6 text-ink shadow-[0_18px_40px_-24px_rgba(11,31,51,0.45)]">
      {lines.map((line, index) => (
        <p key={line} className={index === 0 ? "mb-3 text-base font-semibold" : "border-t border-line/70 py-1.5 text-body"}>
          {line}
        </p>
      ))}
    </div>
  );
}

export function Breadcrumbs({ trail }: { trail: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
      <ol className="flex flex-wrap items-center gap-2">
        {trail.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? <Link href={item.href} className="hover:text-white">{item.label}</Link> : <span className="text-slate-200">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Dark page banner with a breadcrumb trail, for detail pages. */
export function DetailHero({
  trail,
  eyebrow,
  title,
  intro,
  children,
}: {
  trail: { href?: string; label: string }[];
  eyebrow: string;
  title: string;
  intro: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="hero-grid">
      <div className="mx-auto w-full max-w-6xl px-6 py-16">
        <Breadcrumbs trail={trail} />
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-white md:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">{intro}</p>
        {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </section>
  );
}
