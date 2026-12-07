import Link from "next/link";
import type { ReactNode } from "react";
import { CodeBlock, CodeTabs } from "@/components/Code";
import { accessHref, asyncSamples, codeSamples, customSchemaSample, docPages, errors, limits, presets, product, sampleResponse, schemaTypes } from "@/lib/content";

const code = "rounded bg-mist px-1.5 py-0.5 font-mono text-[13px] text-ink";
const link = "font-medium text-accent underline-offset-4 hover:underline";
const C = ({ children }: { children: ReactNode }) => <span className={code}>{children}</span>;
const H = ({ children }: { children: ReactNode }) => <h2 className="pt-4 text-xl font-semibold">{children}</h2>;

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full text-left text-sm">
        <thead className="bg-mist text-xs uppercase tracking-wide">
          <tr>{head.map((cell) => <th key={cell} scope="col" className="px-4 py-2.5 font-semibold">{cell}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-line align-top">
              {row.map((cell, i) => <td key={i} className="px-4 py-3">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const mono = (text: string) => <span className="font-mono text-[13px] text-ink">{text}</span>;

const bodies: Record<string, ReactNode> = {
  "": (
    <>
      <p>
        EasyDocParse has one job: you send a document and a schema, it returns structured data. This page takes you from
        nothing to a first result.
      </p>
      <H>1. Get an API key</H>
      <p>
        Sign in with GitHub, Google or your email, then{" "}
        <a href={accessHref} className={link}>create a key in your dashboard</a> and set it as an environment variable:
      </p>
      <CodeBlock title="Terminal" code={'export EASYDOCPARSE_API_KEY="edp_live_..."'} />
      <H>2. Send a document</H>
      <p>Post a file and a schema. Here the schema is the <C>invoice</C> preset.</p>
      <CodeTabs
        samples={[
          { label: "curl", code: codeSamples.curl },
          { label: "Node.js", code: codeSamples.node },
          { label: "Python", code: codeSamples.python },
        ]}
      />
      <H>3. Read the result</H>
      <p>The response holds the data, where each value was found, and any warnings.</p>
      <CodeBlock title="Response" code={sampleResponse} />
      <H>Next</H>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/docs/schemas" className={link}>Schemas</Link>: presets, your own fields and JSON Schema.</li>
        <li><Link href="/docs/response" className={link}>The response</Link>: sources and warnings in detail.</li>
        <li><Link href="/playground" className={link}>Playground</Link>: try a document without writing code.</li>
      </ul>
    </>
  ),
  authentication: (
    <>
      <p>Every request to an endpoint under <C>/v1</C> needs an API key, sent as a bearer token.</p>
      <CodeBlock title="Header" code="Authorization: Bearer edp_live_..." />
      <H>Keeping keys safe</H>
      <ul className="list-disc space-y-2 pl-6">
        <li>Keys start with <C>edp_live_</C>. Treat them like passwords.</li>
        <li>Call the API from your server. Do not put a key in browser or mobile app code.</li>
        <li>A key is shown once, when it is created. We store only a hash of it, so it cannot be shown again.</li>
        <li>If a key leaks, revoke it in your <a href={accessHref} className={link}>dashboard</a> and create a new one. A revoked key stops working immediately.</li>
      </ul>
      <H>When authentication fails</H>
      <p>A missing, invalid or revoked key returns status 401:</p>
      <CodeBlock title="401" code={`{\n  "error": {\n    "code": "unauthorized",\n    "message": "Invalid or revoked API key."\n  }\n}`} />
    </>
  ),
  extract: (
    <>
      <p><C>POST {product.apiBase}/v1/extract</C></p>
      <p>
        Reads one document and returns the extracted data in the same response. For a long document, add{" "}
        <C>async=true</C> and the same endpoint accepts it for{" "}
        <Link href="/docs/long-documents" className={link}>background reading</Link>.
      </p>
      <H>Request</H>
      <p>Send <C>multipart/form-data</C> with these fields:</p>
      <Table
        head={["Field", "Required", "What to send"]}
        rows={[
          [mono("file"), "Yes", "The document: a PDF, PNG, JPEG or WebP, up to 50 MB. Up to 20 pages are read while you wait, and up to 500 in the background."],
          [mono("schema"), "Yes", <>A preset name, your own fields as JSON, or a JSON Schema. See <Link href="/docs/schemas" className={link}>Schemas</Link>.</>],
          [mono("async"), "No", <>Send <C>true</C> to have the document read in the background. Required above 20 pages. See <Link href="/docs/long-documents" className={link}>Long documents</Link>.</>],
          [mono("webhook_url"), "No", <>With <C>async=true</C>, an https address to call when the extraction finishes. See <Link href="/docs/webhooks" className={link}>Webhooks</Link>.</>],
        ]}
      />
      <CodeTabs
        samples={[
          { label: "curl", code: codeSamples.curl },
          { label: "Node.js", code: codeSamples.node },
          { label: "Python", code: codeSamples.python },
        ]}
      />
      <H>Response</H>
      <p>Status 200 with the extraction. See <Link href="/docs/response" className={link}>The response</Link> for each field.</p>
      <CodeBlock title="200" code={sampleResponse} />
      <H>What counts as usage</H>
      <p>
        Each page of a PDF counts as one page, and an image counts as one page. Pages are counted only when the
        extraction completes. A request that fails is not counted.
      </p>
    </>
  ),
  "long-documents": (
    <>
      <p>
        Documents of up to 20 pages are answered in the same request. Longer ones, up to 500 pages and 50 MB, are read
        in the background: the request returns at once, and you fetch the result when it is ready or have it sent to
        your <Link href="/docs/webhooks" className={link}>webhook</Link>. Any document can be sent this way, whatever
        its length.
      </p>
      <H>1. Send the document with async=true</H>
      <CodeBlock title="Request" code={asyncSamples.submit} />
      <p>
        The file, schema and quota are checked first, so a request that cannot succeed is refused straight away with
        the usual <Link href="/docs/errors" className={link}>error</Link>. Otherwise the answer is status 202 with the
        extraction in the <C>processing</C> state, and a <C>Location</C> header pointing at it.
      </p>
      <CodeBlock title="202" code={asyncSamples.accepted} />
      <H>2. Fetch the result</H>
      <p>
        Ask for the extraction by its id. While it is being read, <C>status</C> is <C>processing</C> and{" "}
        <C>pages_processed</C> shows how far it has got. Asking every few seconds is fine.
      </p>
      <CodeBlock title="Request" code={asyncSamples.poll} />
      <Table
        head={["status", "Meaning"]}
        rows={[
          [mono("processing"), <>Still being read. <C>data</C> is null.</>],
          [mono("completed"), <>Done. <C>data</C>, <C>sources</C> and <C>warnings</C> are filled in, exactly as in a normal <Link href="/docs/response" className={link}>response</Link>.</>],
          [mono("failed"), <>The document could not be read. <C>error</C> holds a code and a message, and nothing is charged.</>],
        ]}
      />
      <CodeBlock title="A failed extraction" code={asyncSamples.failed} />
      <H>How a long document is read</H>
      <ul className="list-disc space-y-2 pl-6">
        <li>The document is read a few pages at a time, with several groups of pages read side by side.</li>
        <li>The results are joined in page order. Lists such as line items or transactions are appended, so rows keep the order they have in the document.</li>
        <li>For a single value such as a total, the first page it is found on is the one used.</li>
        <li>Page numbers in <C>sources</C> are those of the whole document, counted from 1.</li>
        <li>If the service is briefly busy, the document waits and is tried again. You are charged once, when it completes.</li>
      </ul>
      <H>How long it takes</H>
      <p>
        It depends on how much there is to read on each page. A dense document takes longer than a sparse one, and a
        document of several hundred pages can take many minutes. Use <C>pages_processed</C> to show progress, or a
        webhook so that you do not have to ask.
      </p>
      <H>What happens to the file</H>
      <p>The uploaded file is held only until the document has been read, then deleted. The result is kept for 7 days.</p>
    </>
  ),
  webhooks: (
    <>
      <p>
        Add a <C>webhook_url</C> to a request sent with <C>async=true</C>, and we call that address when the extraction
        finishes, whether it completed or failed.
      </p>
      <CodeBlock title="Request" code={asyncSamples.submit} />
      <H>The call</H>
      <p>A <C>POST</C> with a JSON body. <C>data</C> is the extraction, in the same shape the API returns it.</p>
      <CodeBlock title="Body" code={asyncSamples.event} />
      <Table
        head={["type", "Sent when"]}
        rows={[
          [mono("extraction.completed"), "The document was read. The result is in data."],
          [mono("extraction.failed"), "The document could not be read. data.error says why."],
        ]}
      />
      <Table
        head={["Header", "Value"]}
        rows={[
          [mono("EasyDocParse-Signature"), <>Proof the call is from us. See below.</>],
          [mono("EasyDocParse-Event"), "The event type."],
          [mono("EasyDocParse-Delivery"), <>The event id, the same as <C>id</C> in the body. The same on every retry of one event.</>],
        ]}
      />
      <H>Replying</H>
      <ul className="list-disc space-y-2 pl-6">
        <li>Reply with any status in the 200s within 10 seconds. Do slow work after replying.</li>
        <li>Any other reply, or none, counts as a failure. We try again after 1 minute, 5 minutes, 30 minutes, 2 hours and 6 hours, then stop.</li>
        <li>A retry can arrive after a call you already handled, so use the event <C>id</C> to ignore repeats.</li>
        <li>Redirects are not followed.</li>
        <li>The result stays available from <Link href="/docs/retrieve" className={link}>the API</Link> for 7 days whether or not the call arrives.</li>
      </ul>
      <H>Checking the signature</H>
      <p>
        Anyone can post to your address, so check that a call is ours before trusting it. Each account has a signing
        secret, which starts with <C>whsec_</C>:
      </p>
      <CodeBlock title="Get your signing secret" code={asyncSamples.secret} />
      <p>
        The <C>EasyDocParse-Signature</C> header looks like <C>t=1796647391,v1=5f2b...</C>. <C>t</C> is the time of the
        call in seconds, and <C>v1</C> is the HMAC-SHA256, in hex, of <C>t</C>, a full stop and the raw request body,
        using your secret as the key.
      </p>
      <CodeTabs
        samples={[
          { label: "Node.js", code: asyncSamples.verifyNode },
          { label: "Python", code: asyncSamples.verifyPython },
        ]}
      />
      <p>
        To replace the secret, send a <C>POST</C> to <C>/v1/webhook-secret/rotate</C>. Calls sent from then on are
        signed with the new one.
      </p>
      <H>Which addresses are accepted</H>
      <p>
        The address must start with <C>https://</C> and be reachable from the public internet. Addresses on private
        networks are refused with the code <C>invalid_webhook_url</C>.
      </p>
    </>
  ),
  schemas: (
    <>
      <p>The schema says which fields you want back. There are three ways to write it.</p>
      <H>1. A preset</H>
      <p>Pass the name of a preset as the schema.</p>
      <Table
        head={["Preset", "Document"]}
        rows={presets.map((preset) => [
          <Link key={preset.name} href={`/presets/${preset.name}`} className="font-mono text-[13px] text-accent hover:underline">{preset.name}</Link>,
          preset.summary,
        ])}
      />
      <p>
        Presets are versioned. The response reports the version used, such as <C>invoice@1</C>, so the shape your code
        depends on does not change underneath you.
      </p>
      <H>2. Your own fields</H>
      <p>
        Write a JSON object where each key is a field name and each value is its type:{" "}
        {schemaTypes.map((type, index) => (
          <span key={type}><C>{type}</C>{index < schemaTypes.length - 1 ? ", " : ". "}</span>
        ))}
      </p>
      <ul className="list-disc space-y-2 pl-6">
        <li>Nest an object to group related fields.</li>
        <li>Wrap an object or a type in square brackets to get a list.</li>
        <li>Dates are returned as <C>YYYY-MM-DD</C>.</li>
      </ul>
      <CodeBlock title="Custom fields" code={customSchemaSample} />
      <H>3. JSON Schema</H>
      <p>
        If you already have a JSON Schema with <C>&quot;type&quot;: &quot;object&quot;</C> and <C>properties</C>, send
        it as it is. Constraints such as minimum, maximum and pattern are ignored, not rejected.
      </p>
      <H>Missing values</H>
      <p>
        Whichever form you use, every field is returned every time. A value the document does not contain comes back
        as <C>null</C>, and an empty list as <C>[]</C>.
      </p>
    </>
  ),
  response: (
    <>
      <p>A successful extraction returns one JSON object.</p>
      <Table
        head={["Field", "Meaning"]}
        rows={[
          [mono("id"), "Identifier of this extraction. Use it to fetch the result again."],
          [mono("status"), "completed when the data is ready."],
          [mono("preset"), "The preset and version used, such as invoice@1, or null for your own schema."],
          [mono("pages"), "Pages read. This is what the extraction counts against your plan."],
          [mono("data"), "The fields you asked for."],
          [mono("sources"), "Where each value was found."],
          [mono("warnings"), "Problems noticed by a preset's consistency checks."],
        ]}
      />
      <H>Sources</H>
      <p>
        <C>sources</C> is keyed by field path, such as <C>total</C> or <C>vendor.name</C>. Each entry gives the page
        number and the text the value was read from. A field that was not found has no entry.
      </p>
      <CodeBlock title="sources" code={`"sources": {\n  "invoice_number": { "page": 1, "text": "INVOICE INV-1042" },\n  "total": { "page": 1, "text": "Total: INR 590.00" }\n}`} />
      <H>Warnings</H>
      <p>
        A warning never changes the data. It tells you which values deserve a second look. Each has a stable{" "}
        <C>code</C>, a readable <C>message</C> and the <C>fields</C> involved.
      </p>
      <CodeBlock title="warnings" code={`"warnings": [\n  {\n    "code": "totals_mismatch",\n    "message": "Subtotal plus tax minus discount is 590, but total is 950.",\n    "fields": ["subtotal", "tax", "discount", "total"]\n  }\n]`} />
      <p>See <Link href="/product/checks" className={link}>consistency checks</Link> for the full list of codes by document type.</p>
    </>
  ),
  retrieve: (
    <>
      <p><C>GET {product.apiBase}/v1/extractions/:id</C></p>
      <p>
        Returns a stored extraction, exactly as the original request returned it. For a document sent with{" "}
        <C>async=true</C> it returns the progress while the document is being read, then the result. See{" "}
        <Link href="/docs/long-documents" className={link}>Long documents</Link>.
      </p>
      <CodeBlock title="Request" code={`curl ${product.apiBase}/v1/extractions/ext_3266cf7c1dcd1a320b8b \\\n  -H "Authorization: Bearer $EASYDOCPARSE_API_KEY"`} />
      <H>Retention</H>
      <p>
        Results can be fetched for 7 days. After that the endpoint returns status 410 with the code <C>expired</C>.
        Store the data on your side if you need it for longer.
      </p>
      <H>Access</H>
      <p>
        An extraction can be fetched only with a key from the account that created it. Any other key gets status 404
        with the code <C>not_found</C>.
      </p>
    </>
  ),
  errors: (
    <>
      <p>Errors use standard HTTP status codes and always have the same shape: a stable code and a message that says what to fix.</p>
      <CodeBlock title="Error" code={`{\n  "error": {\n    "code": "unknown_preset",\n    "message": "Unknown preset \\"invoices\\". Available presets: invoice, receipt, ..."\n  }\n}`} />
      <H>All error codes</H>
      <Table head={["Status", "Code", "Meaning"]} rows={errors.map((error) => [String(error.status), mono(error.code), error.meaning])} />
      <H>Handling errors</H>
      <ul className="list-disc space-y-2 pl-6">
        <li>Branch on <C>code</C>, not on the message. Messages may be reworded.</li>
        <li>Status 4xx means the request needs changing. Retrying the same request will fail the same way.</li>
        <li>Status 502 with <C>extraction_failed</C> can be retried. It is not counted against your pages.</li>
      </ul>
    </>
  ),
  limits: (
    <>
      <p>The limits that apply to every request today.</p>
      <dl className="grid gap-4 sm:grid-cols-2">
        {limits.map((limit) => (
          <div key={limit.label} className="rounded-lg border border-line p-5">
            <dt className="text-sm">{limit.label}</dt>
            <dd className="mt-1 text-lg font-semibold text-ink">{limit.value}</dd>
          </div>
        ))}
      </dl>
      <H>Monthly pages</H>
      <p>
        Each plan includes a number of pages per calendar month. A request that would take you past it returns status
        429 with the code <C>quota_exceeded</C> and a message saying how many pages remain. See{" "}
        <Link href="/pricing" className={link}>pricing</Link>.
      </p>
      <H>Longer documents</H>
      <p>
        A document of more than 20 pages is not read while you wait. Send it with <C>async=true</C> and it is read in
        the background, up to 500 pages. See <Link href="/docs/long-documents" className={link}>Long documents</Link>.
      </p>
      <H>Pages being read count towards your plan</H>
      <p>
        Pages of documents still being read in the background are counted when a new request is checked against your
        plan, so a queue of documents cannot take you past it. They are charged only when the extraction completes.
      </p>
    </>
  ),
};

/** One documentation page: title, body, and links to the previous and next page. */
export function DocBody({ slug }: { slug: string }) {
  const index = docPages.findIndex((page) => page.slug === slug);
  const page = docPages[index]!;
  const previous = docPages[index - 1];
  const next = docPages[index + 1];
  const href = (s: string) => (s ? `/docs/${s}` : "/docs");
  return (
    <article>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Documentation</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight">{page.title}</h1>
      <p className="mt-3 text-lg">{page.summary}</p>
      <div className="mt-8 space-y-5 leading-relaxed">{bodies[slug]}</div>
      <nav aria-label="Documentation pages" className="mt-14 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
        {previous ? (
          <Link href={href(previous.slug)} className="lift rounded-lg border border-line p-5">
            <span className="text-xs">Previous</span>
            <span className="mt-1 block font-semibold text-ink">{previous.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={href(next.slug)} className="lift rounded-lg border border-line p-5 sm:text-right">
            <span className="text-xs">Next</span>
            <span className="mt-1 block font-semibold text-ink">{next.title}</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
