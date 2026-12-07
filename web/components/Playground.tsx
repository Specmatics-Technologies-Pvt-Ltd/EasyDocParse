"use client";

import { useRef, useState } from "react";
import { presets } from "@/lib/content";

type Extraction = {
  id: string;
  status?: "completed" | "processing" | "failed";
  pages_processed?: number;
  error?: { code: string; message: string };
  preset: string | null;
  pages: number;
  data: unknown;
  sources: Record<string, { page: number; text: string }>;
  warnings: { code: string; message: string; fields: string[] }[];
};

type State =
  | { status: "idle" }
  | { status: "working"; note: string; id?: string; pages?: number; done?: number }
  | { status: "done"; result: Extraction }
  | { status: "error"; message: string };

const CUSTOM_EXAMPLE = '{\n  "vendor_name": "string",\n  "invoice_date": "date",\n  "total": "number"\n}';

/** Flattens nested data into rows such as vendor.name or line_items[0].amount. */
function flatten(value: unknown, path = ""): { path: string; value: string | null }[] {
  if (value === null || value === undefined) return [{ path, value: null }];
  if (Array.isArray(value)) {
    if (value.length === 0) return [{ path, value: null }];
    return value.flatMap((item, index) => flatten(item, `${path}[${index}]`));
  }
  if (typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => flatten(child, path ? `${path}.${key}` : key));
  }
  return [{ path, value: String(value) }];
}

export function Playground({ signedIn }: { signedIn: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"preset" | "custom">("preset");
  const [preset, setPreset] = useState("invoice");
  const [custom, setCustom] = useState(CUSTOM_EXAMPLE);
  const [background, setBackground] = useState(false);
  const [view, setView] = useState<"fields" | "json">("fields");
  const [dragging, setDragging] = useState(false);
  const [state, setState] = useState<State>({ status: "idle" });
  const input = useRef<HTMLInputElement>(null);
  /** The id of the background document being followed, so an older one stops updating the page. */
  const run = useRef<string | null>(null);

  async function useSample() {
    const response = await fetch("/sample-invoice.pdf");
    setFile(new File([await response.blob()], "sample-invoice.pdf", { type: "application/pdf" }));
    setMode("preset");
    setPreset("invoice");
  }

  const fail = (message: string) => setState({ status: "error", message });

  /** Asks for progress every two seconds until the document has been read. */
  async function follow(id: string, pages: number) {
    let misses = 0;
    for (;;) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      if (run.current !== id) return; // another document was started
      try {
        const response = await fetch(`/api/playground/${id}`, { cache: "no-store" });
        const body = await response.json();
        if (!response.ok) return fail(body?.error?.message ?? "Something went wrong. Please try again.");
        misses = 0;
        if (body.status === "completed") return setState({ status: "done", result: body as Extraction });
        if (body.status === "failed") return fail(body.error?.message ?? "The document could not be read.");
        setState({ status: "working", note: "Reading in the background, page by page.", id, pages, done: body.pages_processed ?? 0 });
      } catch {
        if (++misses >= 5) return fail(`We lost the connection. The document is still being read: its id is ${id}.`);
      }
    }
  }

  async function send(inBackground: boolean): Promise<void> {
    const form = new FormData();
    form.append("file", file!);
    form.append("schema", mode === "preset" ? preset : custom);
    if (inBackground) form.append("async", "true");
    const response = await fetch("/api/playground", { method: "POST", body: form });
    const body = await response.json();
    if (response.status === 202) {
      run.current = body.id;
      setState({ status: "working", note: "Queued. Reading starts in a moment.", id: body.id, pages: body.pages, done: 0 });
      return follow(body.id, body.pages);
    }
    // Too long to read while waiting: send it again to be read in the background.
    if (!inBackground && body?.error?.code === "use_async") {
      setBackground(true);
      setState({ status: "working", note: "This is a long document, so it is being read in the background." });
      return send(true);
    }
    if (!response.ok) return fail(body?.error?.message ?? "Something went wrong. Please try again.");
    setState({ status: "done", result: body as Extraction });
  }

  async function start() {
    if (!signedIn) return fail("Sign in to try a document.");
    if (!file) return fail("Choose a document first, or use the sample invoice.");
    run.current = null;
    setState({ status: "working", note: "Reading the document. This can take a few seconds." });
    try {
      await send(background);
    } catch {
      fail("We could not reach the server. Check your connection and try again.");
    }
  }

  const tab = (active: boolean) =>
    `rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${active ? "bg-ink text-white" : "text-ink hover:bg-mist"}`;
  const rows = state.status === "done" ? flatten(state.result.data) : [];

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-6">
        <div>
          <h2 className="text-sm font-semibold text-ink">1. Document</h2>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const dropped = event.dataTransfer.files[0];
              if (dropped) setFile(dropped);
            }}
            className={`mt-3 rounded-lg border-2 border-dashed p-6 text-center transition-colors ${dragging ? "border-accent bg-accent/5" : "border-line bg-mist"}`}
          >
            <input
              ref={input}
              id="document"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
            {file ? (
              <p className="text-sm font-medium text-ink">
                {file.name} <span className="font-normal text-body">({Math.max(1, Math.round(file.size / 1024))} KB)</span>
              </p>
            ) : (
              <p className="text-sm">Drop a PDF or image here</p>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <label htmlFor="document" className="cursor-pointer rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-ink">
                {file ? "Choose another" : "Choose a file"}
              </label>
              <button type="button" onClick={useSample} className="rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-ink">
                Use the sample invoice
              </button>
            </div>
            <p className="mt-3 text-xs">PDF, PNG, JPEG or WebP, up to 20 MB in the playground.</p>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-ink">2. What to extract</h2>
          <div className="mt-3 flex gap-2" role="tablist" aria-label="Schema type">
            <button type="button" role="tab" aria-selected={mode === "preset"} onClick={() => setMode("preset")} className={tab(mode === "preset")}>
              Preset
            </button>
            <button type="button" role="tab" aria-selected={mode === "custom"} onClick={() => setMode("custom")} className={tab(mode === "custom")}>
              My own fields
            </button>
          </div>
          {mode === "preset" ? (
            <div className="mt-3">
              <label htmlFor="preset" className="sr-only">Preset</label>
              <select
                id="preset"
                value={preset}
                onChange={(event) => setPreset(event.target.value)}
                className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm text-ink"
              >
                {presets.map((item) => (
                  <option key={item.name} value={item.name}>{item.title}</option>
                ))}
              </select>
              <p className="mt-2 text-sm">{presets.find((item) => item.name === preset)?.summary}</p>
            </div>
          ) : (
            <div className="mt-3">
              <label htmlFor="custom" className="sr-only">Your fields as JSON</label>
              <textarea
                id="custom"
                value={custom}
                onChange={(event) => setCustom(event.target.value)}
                rows={7}
                spellCheck={false}
                className="w-full rounded-md border border-line bg-white px-3 py-2.5 font-mono text-[13px] leading-6 text-ink"
              />
              <p className="mt-2 text-sm">Field name, then its type: string, number, integer, boolean or date.</p>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-ink">3. How to read it</h2>
          <div className="mt-3 flex gap-2" role="tablist" aria-label="How to read it">
            <button type="button" role="tab" aria-selected={!background} onClick={() => setBackground(false)} className={tab(!background)}>
              Wait for the result
            </button>
            <button type="button" role="tab" aria-selected={background} onClick={() => setBackground(true)} className={tab(background)}>
              In the background
            </button>
          </div>
          <p className="mt-2 text-sm">
            {background
              ? "Sent with async=true: the document is queued and read page by page, and this page shows the progress. Use it for long documents, up to 500 pages."
              : "One request that answers when the document has been read. For documents of up to 20 pages; longer ones switch to the background on their own."}
          </p>
        </div>

        <button
          type="button"
          onClick={start}
          disabled={state.status === "working"}
          className="w-full rounded-md bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:opacity-60"
        >
          {state.status === "working" ? "Reading the document" : "Extract"}
        </button>
      </div>

      <div className="min-h-[28rem] rounded-lg border border-line" aria-live="polite">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <h2 className="text-sm font-semibold text-ink">Result</h2>
          <div className="flex gap-1" role="tablist" aria-label="Result view">
            <button type="button" role="tab" aria-selected={view === "fields"} onClick={() => setView("fields")} className={tab(view === "fields")}>
              Fields
            </button>
            <button type="button" role="tab" aria-selected={view === "json"} onClick={() => setView("json")} className={tab(view === "json")}>
              JSON
            </button>
          </div>
        </div>

        {state.status === "idle" ? (
          <p className="p-6 text-sm">Choose a document and press Extract. The fields and where each one was found will appear here.</p>
        ) : null}
        {state.status === "working" ? (
          <div className="p-6">
            <div className="h-1 overflow-hidden rounded bg-mist">
              {state.id && state.pages ? (
                <div className="h-full bg-accent transition-[width] duration-700" style={{ width: `${Math.round(((state.done ?? 0) / state.pages) * 100)}%` }} />
              ) : (
                <div className="fill-bar h-full bg-accent" />
              )}
            </div>
            <p className="mt-4 text-sm">{state.note}</p>
            {state.id ? (
              <p className="mt-2 text-sm tabular-nums">
                <span className="font-semibold text-ink">{state.done ?? 0} of {state.pages} pages read</span> · {state.id}
              </p>
            ) : null}
          </div>
        ) : null}
        {state.status === "error" ? (
          <p className="m-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{state.message}</p>
        ) : null}
        {state.status === "done" ? (
          <div className="panel-in">
            <p className="border-b border-line bg-mist px-4 py-2.5 text-xs">
              {state.result.preset ?? "custom schema"} · {state.result.pages} {state.result.pages === 1 ? "page" : "pages"} · {state.result.id}
            </p>
            {state.result.warnings.map((warning) => (
              <p key={warning.code + warning.message} className="border-b border-line bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <span className="font-semibold">{warning.code}:</span> {warning.message}
              </p>
            ))}
            {view === "json" ? (
              <pre className="max-h-[34rem] overflow-auto p-4 text-[13px] leading-6 text-ink" tabIndex={0}>
                {JSON.stringify(state.result, null, 2)}
              </pre>
            ) : (
              <div className="max-h-[34rem] overflow-auto">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-white text-xs uppercase tracking-wide text-body">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-semibold">Field</th>
                      <th scope="col" className="px-4 py-2.5 font-semibold">Value</th>
                      <th scope="col" className="px-4 py-2.5 font-semibold">Found in</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => {
                      const source = state.result.sources[row.path];
                      return (
                        <tr key={row.path} className="border-t border-line align-top">
                          <td className="px-4 py-2.5 font-mono text-[13px] text-ink">{row.path}</td>
                          <td className="px-4 py-2.5">{row.value ?? <span className="text-body/60">null</span>}</td>
                          <td className="px-4 py-2.5 text-xs">{source ? `Page ${source.page}: "${source.text}"` : ""}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
