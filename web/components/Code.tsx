"use client";

import { useState } from "react";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard blocked: the text can still be selected by hand.
        }
      }}
      className="rounded border border-white/20 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/** Dark code panel with a title bar and a copy button. */
export function CodeBlock({ code, title }: { code: string; title?: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-ink-soft bg-ink">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="text-xs font-medium text-slate-400">{title}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-6 text-slate-100" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** Code panel with one tab per language. */
export function CodeTabs({ samples }: { samples: { label: string; code: string }[] }) {
  const [active, setActive] = useState(0);
  const current = samples[active]!;
  return (
    <div className="overflow-hidden rounded-lg border border-ink-soft bg-ink">
      <div className="flex items-center justify-between border-b border-white/10 px-2 py-1.5">
        <div role="tablist" aria-label="Language" className="flex gap-1">
          {samples.map((sample, index) => (
            <button
              key={sample.label}
              type="button"
              role="tab"
              aria-selected={index === active}
              onClick={() => setActive(index)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${index === active ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"}`}
            >
              {sample.label}
            </button>
          ))}
        </div>
        <span className="pr-2">
          <CopyButton text={current.code} />
        </span>
      </div>
      <pre key={current.label} className="panel-in overflow-x-auto p-4 text-[13px] leading-6 text-slate-100" tabIndex={0}>
        <code>{current.code}</code>
      </pre>
    </div>
  );
}
