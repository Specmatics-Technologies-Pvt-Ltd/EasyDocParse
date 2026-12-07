import type { FastifyInstance } from "fastify";
import pg from "pg";
import { PDFDocument } from "pdf-lib";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createAccount, createApiKey, createDb, createSession, endSession, LogMailer, migrate, recordUsage, registerProduct, revokeApiKey, setPlan, usageThisMonth, type Db } from "@speccore/core";
import { defaults, PRODUCT, productDefinition } from "../src/config";
import { FakeEngine } from "../src/engine/fake";
import { EngineError, type EngineRequest } from "../src/engine/types";
import { migrations } from "../src/migrations";
import { processNext } from "../src/extract";
import { mergeParts, withOverview } from "../src/pages";
import { buildServer } from "../src/server";
import { checkWebhookUrl, deliverDueWebhooks, isBlockedAddress, sign } from "../src/webhooks";
import { toExtraction } from "../src/extract";

// Uses a throwaway database on the local Postgres server; override with TEST_DATABASE_URL.
const ADMIN_URL = process.env.TEST_ADMIN_DATABASE_URL ?? "postgres:///postgres?host=/tmp";
const TEST_URL = process.env.TEST_DATABASE_URL ?? "postgres:///easydocparse_test?host=/tmp";

const invoiceData = {
  invoice_number: "INV-1042",
  invoice_date: "2026-11-02",
  due_date: null,
  purchase_order_number: null,
  currency: "USD",
  vendor: { name: "Acme Ltd", address: null, tax_id: null, email: null, phone: null },
  customer: { name: "Globex", address: null, tax_id: null },
  line_items: [
    { description: "Widgets", quantity: 10, unit_price: 100, amount: 1000 },
    { description: "Setup", quantity: 1, unit_price: 250, amount: 250 },
  ],
  subtotal: 1250,
  tax: 200,
  discount: null,
  total: 1450,
  amount_due: 1450,
  payment_terms: null,
};
const invoiceAnswer = () => ({
  data: structuredClone(invoiceData),
  sources: [{ field: "total", page: 2, text: "Total due: $1,450.00" }],
});

async function pdf(pages: number): Promise<Buffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage();
  return Buffer.from(await doc.save());
}

function form(file: Buffer | null, schema: string | null, extra: Record<string, string> = {}) {
  const boundary = "----easydocparsetest";
  const parts: Buffer[] = [];
  if (schema !== null) {
    parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="schema"\r\n\r\n${schema}\r\n`));
  }
  for (const [name, value] of Object.entries(extra)) {
    parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`));
  }
  if (file) {
    parts.push(
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="doc.pdf"\r\nContent-Type: application/octet-stream\r\n\r\n`),
      file,
      Buffer.from("\r\n"),
    );
  }
  parts.push(Buffer.from(`--${boundary}--\r\n`));
  return { payload: Buffer.concat(parts), contentType: `multipart/form-data; boundary=${boundary}` };
}

let db: Db;
let app: FastifyInstance;
let engine: FakeEngine;
const mailer = new LogMailer();
let handler: (request: EngineRequest) => unknown;
let key: string;
let keyId: string;
let accountId: string;

// No waiting between tries, and callbacks may reach the test's own server.
const config = { ...defaults, wholePages: 5, chunkPages: 5, retryDelaysMs: [0], webhookAllowPrivate: true };
const deps = () => ({ db, engine, config, mailer });

async function extract(file: Buffer | null, schema: string | null, apiKey: string | null = key, extra: Record<string, string> = {}) {
  const { payload, contentType } = form(file, schema, extra);
  return app.inject({
    method: "POST",
    url: "/v1/extract",
    payload,
    headers: { "content-type": contentType, ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}) },
  });
}

beforeAll(async () => {
  const admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect();
  const name = new URL(TEST_URL).pathname.slice(1);
  const exists = await admin.query("select 1 from pg_database where datname = $1", [name]);
  if (!exists.rowCount) await admin.query(`create database "${name}"`);
  await admin.end();

  db = createDb(TEST_URL);
  await db.query("drop schema public cascade; create schema public;");
  await migrate(db, migrations);
  await registerProduct(db, productDefinition(defaults.plans));
  engine = new FakeEngine((request) => handler(request));
  app = await buildServer(deps());
});

afterAll(async () => {
  await app?.close();
  await db?.end();
});

beforeEach(async () => {
  await db.query("truncate accounts cascade");
  const account = await createAccount(db, "dev@example.com");
  accountId = account.id;
  ({ key, id: keyId } = await createApiKey(db, account.id, PRODUCT, "test"));
  engine.calls = [];
  mailer.sent = [];
  handler = invoiceAnswer;
});

describe("authentication", () => {
  it("accepts a signed-in customer's session and counts the pages against them", async () => {
    const { token } = await createSession(db, accountId);
    const res = await extract(await pdf(2), "invoice", token);
    expect(res.statusCode).toBe(200);
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(2);
    await endSession(db, token);
    expect((await extract(await pdf(1), "invoice", token)).statusCode).toBe(401);
    expect((await extract(await pdf(1), "invoice", "sess_unknown")).statusCode).toBe(401);
  });

  it("rejects a missing, unknown or revoked key", async () => {
    const file = await pdf(1);
    expect((await extract(file, "invoice", null)).statusCode).toBe(401);
    expect((await extract(file, "invoice", "sk_live_wrong")).statusCode).toBe(401);
    await revokeApiKey(db, accountId, keyId);
    const res = await extract(file, "invoice");
    expect(res.statusCode).toBe(401);
    expect(res.json().error.code).toBe("unauthorized");
    expect(engine.calls).toHaveLength(0);
  });
});

describe("POST /v1/extract", () => {
  it("extracts with a preset, meters the pages and stores the result", async () => {
    const res = await extract(await pdf(2), "invoice");
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).toMatchObject({ status: "completed", preset: "invoice@1", pages: 2, warnings: [] });
    expect(body.id).toMatch(/^ext_/);
    expect(body.data).toEqual(invoiceData);
    expect(body.sources).toEqual({ total: { page: 2, text: "Total due: $1,450.00" } });

    // The engine got the PDF, the invoice instructions and a schema wrapping data + sources.
    const call = engine.calls[0]!;
    expect(call.mediaType).toBe("application/pdf");
    expect(call.instructions).toContain("This is an invoice.");
    expect(Object.keys(call.schema.properties)).toEqual(["data", "sources"]);

    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(2);

    const fetched = await app.inject({ url: `/v1/extractions/${body.id}`, headers: { authorization: `Bearer ${key}` } });
    expect(fetched.statusCode).toBe(200);
    expect(fetched.json()).toEqual(body);
  });

  it("accepts a shorthand schema", async () => {
    handler = () => ({ data: { vendor: "Acme Ltd", total: 1450 }, sources: [] });
    const res = await extract(await pdf(1), '{"vendor":"string","total":"number"}');
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ preset: null, data: { vendor: "Acme Ltd", total: 1450 } });
    expect(engine.calls[0]!.instructions).toBe("");
  });

  it("returns the data with a warning when invoice totals do not add up", async () => {
    handler = () => ({ data: { ...structuredClone(invoiceData), total: 1500 }, sources: [] });
    const body = (await extract(await pdf(1), "invoice")).json();
    expect(body.data.total).toBe(1500);
    expect(body.warnings.map((w: { code: string }) => w.code)).toEqual(["totals_mismatch"]);
  });

  it("retries once on a malformed answer, then fails without charging", async () => {
    let calls = 0;
    handler = () => (++calls === 1 ? { data: { nope: true }, sources: [] } : invoiceAnswer());
    expect((await extract(await pdf(1), "invoice")).statusCode).toBe(200);
    expect(calls).toBe(2);

    handler = () => ({ wrong: "shape" });
    const res = await extract(await pdf(3), "invoice");
    expect(res.statusCode).toBe(502);
    expect(res.json().error.code).toBe("extraction_failed");
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(1);
  });

  it("does not charge when the engine fails", async () => {
    handler = () => {
      throw new EngineError("engine_busy", "The extraction engine is rate limited. Try again shortly.");
    };
    const res = await extract(await pdf(1), "invoice");
    expect(res.statusCode).toBe(503);
    expect(res.json().error.code).toBe("engine_busy");
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(0);
  });

  it("explains bad input before calling the engine", async () => {
    const file = await pdf(1);
    const cases: Array<[Buffer | null, string | null, number, string]> = [
      [null, "invoice", 400, "missing_file"],
      [file, null, 400, "missing_schema"],
      [file, "invoce", 400, "unknown_preset"],
      [file, '{"total":"money"}', 400, "invalid_schema"],
      [Buffer.from("just some text, not a document"), "invoice", 400, "unsupported_file"],
      [await pdf(defaults.maxPages + 1), "invoice", 413, "too_many_pages"],
    ];
    for (const [f, schema, status, code] of cases) {
      const res = await extract(f, schema);
      expect([res.statusCode, res.json().error.code]).toEqual([status, code]);
    }
    expect(engine.calls).toHaveLength(0);
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(0);
  });

  it("enforces the monthly page quota of the free plan", async () => {
    await db.query("insert into usage_events (account_id, product, units) values ($1, $2, 99)", [accountId, PRODUCT]);
    const over = await extract(await pdf(2), "invoice");
    expect(over.statusCode).toBe(429);
    expect(over.json().error.code).toBe("quota_exceeded");
    expect(engine.calls).toHaveLength(0);
  });

  it("enforces the daily page limit of the free plan", async () => {
    expect((await extract(await pdf(20), "invoice")).statusCode).toBe(200);
    const over = await extract(await pdf(6), "invoice");
    expect([over.statusCode, over.json().error.code]).toEqual([429, "daily_quota_exceeded"]);
    expect((await extract(await pdf(5), "invoice")).statusCode).toBe(200);
  });

  it("emails once at 80% and once at 100% of the included pages", async () => {
    await setPlan(db, accountId, PRODUCT, "pro"); // 1,000 pages, no daily limit to get in the way
    await recordUsage(db, { accountId, product: PRODUCT, units: 798 });
    await extract(await pdf(1), "invoice"); // 799
    expect(mailer.sent).toHaveLength(0);
    await extract(await pdf(2), "invoice"); // 801
    expect(mailer.sent.map((e) => e.subject)).toEqual(["EasyDocParse: you have used 80% of this month's pages"]);
    await extract(await pdf(2), "invoice"); // 803, no repeat
    expect(mailer.sent).toHaveLength(1);
    await recordUsage(db, { accountId, product: PRODUCT, units: 195 }); // 998
    await extract(await pdf(2), "invoice"); // 1,000
    expect(mailer.sent.at(-1)).toMatchObject({ to: "dev@example.com", subject: "EasyDocParse: you have used all of this month's included pages" });
    expect(mailer.sent).toHaveLength(2);
  });

  it("lets a paid plan go past its included pages", async () => {
    await setPlan(db, accountId, PRODUCT, "pro");
    await db.query("insert into usage_events (account_id, product, units) values ($1, $2, 999)", [accountId, PRODUCT]);
    expect((await extract(await pdf(3), "invoice")).statusCode).toBe(200);
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(1002);
  });
});

describe("GET /v1/extractions/:id", () => {
  it("hides other accounts' extractions and reports expiry", async () => {
    const { id } = (await extract(await pdf(1), "invoice")).json();

    const other = await createAccount(db, "other@example.com");
    const otherKey = (await createApiKey(db, other.id, PRODUCT, "test")).key;
    const hidden = await app.inject({ url: `/v1/extractions/${id}`, headers: { authorization: `Bearer ${otherKey}` } });
    expect(hidden.statusCode).toBe(404);

    await db.query("update extractions set expires_at = now() - interval '1 minute' where id = $1", [id]);
    const expired = await app.inject({ url: `/v1/extractions/${id}`, headers: { authorization: `Bearer ${key}` } });
    expect(expired.statusCode).toBe(410);
    expect(expired.json().error.code).toBe("expired");
  });
});

describe("long documents", () => {
  // Each piece reports one row per page it was given, and the invoice number only on the piece holding page 1.
  const perPage = (request: EngineRequest) => {
    if (request.overview) {
      // The overview finds the values of the whole document and leaves lists empty.
      return { data: { ...invoiceData, invoice_number: "INV-7", line_items: [], total: 12 }, sources: [{ field: "total", page: 4, text: "Total 12" }] };
    }
    const part = request.part!;
    const rows = Array.from({ length: part.to - part.from + 1 }, (_, i) => ({ description: `page ${part.from + i}`, quantity: 1, unit_price: 1, amount: 1 }));
    return {
      data: { ...invoiceData, invoice_number: part.from === 1 ? "INV-7" : null, line_items: rows, subtotal: null, tax: null, total: null, amount_due: null },
      sources: [
        ...(part.from === 1 ? [{ field: "invoice_number", page: 1, text: "INV-7" }] : []),
        { field: "line_items[0].description", page: 1, text: `page ${part.from}` },
      ],
    };
  };

  it("reads a long PDF in pieces and joins them in page order", async () => {
    handler = perPage;
    const res = await extract(await pdf(12), "invoice");
    expect(res.statusCode).toBe(200);
    const body = res.json();
    // First the overview, from the first and last pages together; then the parts, each told what it found.
    expect(engine.calls[0]!.overview).toEqual({ pages: [1, 2, 11, 12], of: 12 });
    expect(engine.calls.slice(1).map((c) => c.part)).toEqual(expect.arrayContaining([{ from: 1, to: 5, of: 12 }, { from: 6, to: 10, of: 12 }, { from: 11, to: 12, of: 12 }]));
    expect(JSON.parse(engine.calls[1]!.context!)).toMatchObject({ invoice_number: "INV-7", currency: "USD", total: 12, vendor: { name: "Acme Ltd" } });
    // The overview's total wins over what the parts said, and its page number is that of the real page.
    expect(body.data.total).toBe(12);
    expect(body.sources.total).toEqual({ page: 12, text: "Total 12" });
    expect(body.pages).toBe(12);
    expect(body.data.invoice_number).toBe("INV-7");
    expect(body.data.line_items.map((row: { description: string }) => row.description)).toEqual(Array.from({ length: 12 }, (_, i) => `page ${i + 1}`));
    // Positions and page numbers are those of the whole document.
    expect(body.sources["line_items[5].description"]).toEqual({ page: 6, text: "page 6" });
    expect(body.sources["line_items[10].description"]).toEqual({ page: 11, text: "page 11" });
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(12);
  });

  it("marks pictures and PDFs without text as scans, so a better-sighted model can be used", async () => {
    await extract(await pdf(1), "invoice"); // blank pages hold no text
    expect(engine.calls[0]!.scanned).toBe(true);
    const doc = await PDFDocument.create();
    doc.addPage().drawText("Invoice INV-1042", { font: await doc.embedFont("Helvetica") });
    await extract(Buffer.from(await doc.save()), "invoice");
    expect(engine.calls[1]!.scanned).toBe(false);
  });

  it("cuts a piece in half when its answer is too long", async () => {
    handler = (request) => {
      const part = request.part;
      if (part && part.to - part.from + 1 > 2) throw new EngineError("output_too_long", "too long");
      return perPage(request);
    };
    const res = await extract(await pdf(7), "invoice");
    expect(res.statusCode).toBe(200);
    expect(res.json().data.line_items).toHaveLength(7);
  });

  it("tries again when the engine is busy", async () => {
    let calls = 0;
    handler = () => {
      if (++calls === 1) throw new EngineError("engine_busy", "busy");
      return invoiceAnswer();
    };
    expect((await extract(await pdf(1), "invoice")).statusCode).toBe(200);
    expect(calls).toBe(2);
  });

  it("asks for async above the waiting limit, and refuses documents over the page limit", async () => {
    await setPlan(db, accountId, PRODUCT, "scale");
    const res = await extract(await pdf(21), "invoice");
    expect(res.statusCode).toBe(413);
    expect(res.json().error.code).toBe("use_async");
    expect(engine.calls).toHaveLength(0);
    expect((await extract(await pdf(501), "invoice", key, { async: "true" })).json().error.code).toBe("too_many_pages");
  });

  it("keeps the first value found and appends lists when joining", () => {
    const merged = mergeParts([
      { from: 3, data: { a: null, rows: [{ n: 3 }], inner: { list: ["c"] } }, sources: [{ field: "rows[0].n", page: 1, text: "3" }, { field: "inner.list[0]", page: 2, text: "c" }] },
      { from: 1, data: { a: "first", rows: [{ n: 1 }, { n: 2 }], inner: { list: ["a", "b"] } }, sources: [{ field: "a", page: 2, text: "first" }] },
    ]);
    expect(merged.data).toEqual({ a: "first", rows: [{ n: 1 }, { n: 2 }, { n: 3 }], inner: { list: ["a", "b", "c"] } });
    expect(merged.sources).toEqual([
      { field: "a", page: 2, text: "first" },
      { field: "rows[2].n", page: 3, text: "3" },
      { field: "inner.list[2]", page: 4, text: "c" },
    ]);

    // The overview decides the single values it found; the parts keep the lists and fill what it left blank.
    expect(
      withOverview(
        { data: { a: null, b: "top", rows: [], inner: { list: [] } }, sources: [{ field: "b", page: 2, text: "top" }, { field: "a", page: 1, text: "x" }], pages: [1, 9] },
        { data: { a: "kept", b: "under", rows: [{ n: 1 }], inner: { list: ["a"] } }, sources: [{ field: "a", page: 3, text: "kept" }, { field: "b", page: 4, text: "under" }, { field: "rows[0].n", page: 1, text: "1" }] },
      ),
    ).toEqual({
      data: { a: "kept", b: "top", rows: [{ n: 1 }], inner: { list: ["a"] } },
      sources: [{ field: "a", page: 3, text: "kept" }, { field: "rows[0].n", page: 1, text: "1" }, { field: "b", page: 9, text: "top" }],
    });
  });
});

describe("async extraction", () => {
  const fetchResult = async (id: string) => (await app.inject({ url: `/v1/extractions/${id}`, headers: { authorization: `Bearer ${key}` } })).json();

  it("accepts the document, reads it in the background and meters it once done", async () => {
    await setPlan(db, accountId, PRODUCT, "scale");
    handler = (request) => ({ ...invoiceAnswer(), data: { ...invoiceData, line_items: request.part?.from === 1 ? invoiceData.line_items : [] }, sources: [] });
    const res = await extract(await pdf(30), "invoice", key, { async: "true" });
    expect(res.statusCode).toBe(202);
    expect(res.headers.location).toBe(`/v1/extractions/${res.json().id}`);
    expect(res.json()).toMatchObject({ status: "processing", pages: 30, pages_processed: 0, data: null });
    expect(engine.calls).toHaveLength(0);
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(0);
    expect(await fetchResult(res.json().id)).toMatchObject({ status: "processing" });

    expect(await processNext(deps())).toBe(true);
    expect(await processNext(deps())).toBe(false);
    const done = await fetchResult(res.json().id);
    expect(done).toMatchObject({ status: "completed", pages: 30, pages_processed: 30, preset: "invoice@1" });
    expect(done.data.line_items).toHaveLength(2);
    expect(engine.calls).toHaveLength(7); // the overview, then six parts of five pages
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(30);
    // The uploaded file is not kept once the document has been read.
    expect((await db.query("select count(*)::int as n from extraction_files")).rows[0].n).toBe(0);
  });

  it("counts queued pages against the plan", async () => {
    // Free plan: 25 pages a day.
    expect((await extract(await pdf(20), "invoice", key, { async: "true" })).statusCode).toBe(202);
    const second = await extract(await pdf(10), "invoice", key, { async: "true" });
    expect(second.statusCode).toBe(429);
  });

  it("marks the extraction failed, without charging, when the document cannot be read", async () => {
    handler = () => ({ wrong: "shape" });
    const res = await extract(await pdf(2), "invoice", key, { async: "true" });
    await processNext(deps());
    const failed = await fetchResult(res.json().id);
    expect(failed).toMatchObject({ status: "failed", error: { code: "extraction_failed" } });
    expect(await usageThisMonth(db, accountId, PRODUCT)).toBe(0);
  });

  it("tries a queued document again after a temporary failure, then gives up", async () => {
    handler = () => {
      throw new EngineError("engine_unavailable", "down");
    };
    const res = await extract(await pdf(1), "invoice", key, { async: "true" });
    for (let i = 0; i < 3; i++) {
      await db.query("update extractions set locked_until = null");
      await processNext(deps());
    }
    expect(await fetchResult(res.json().id)).toMatchObject({ status: "failed", error: { code: "engine_unavailable" } });
    expect((await db.query("select attempts from extractions where id = $1", [res.json().id])).rows[0].attempts).toBe(3);
  });
});

describe("webhooks", () => {
  let receiver: Server;
  let received: Array<{ headers: Record<string, string | string[] | undefined>; body: string }>;
  let reply = 200;
  const url = () => `http://127.0.0.1:${(receiver.address() as AddressInfo).port}/hook`;
  const load = async (id: string) => toExtraction((await db.query("select * from extractions where id = $1", [id])).rows[0]);

  beforeAll(async () => {
    receiver = createServer((req, res) => {
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () => {
        received.push({ headers: req.headers, body });
        res.statusCode = reply;
        res.end();
      });
    });
    await new Promise<void>((resolve) => receiver.listen(0, "127.0.0.1", resolve));
  });
  afterAll(() => new Promise((resolve) => receiver.close(resolve)));
  beforeEach(() => {
    received = [];
    reply = 200;
  });

  it("calls the webhook_url with a signed result when the document is done", async () => {
    const res = await extract(await pdf(1), "invoice", key, { async: "true", webhook_url: url() });
    expect(res.statusCode).toBe(202);
    await processNext(deps());
    expect(await deliverDueWebhooks(db, load, { allowPrivate: true })).toBe(1);

    expect(received).toHaveLength(1);
    const event = JSON.parse(received[0]!.body);
    expect(event).toMatchObject({ type: "extraction.completed", data: { id: res.json().id, status: "completed", data: invoiceData } });

    const secret = (await app.inject({ url: "/v1/webhook-secret", headers: { authorization: `Bearer ${key}` } })).json().secret;
    expect(secret).toMatch(/^whsec_/);
    const header = String(received[0]!.headers["easydocparse-signature"]);
    const timestamp = Number(/t=(\d+)/.exec(header)![1]);
    expect(header).toBe(sign(secret, timestamp, received[0]!.body));
    expect(await deliverDueWebhooks(db, load, { allowPrivate: true })).toBe(0);
  });

  it("tries again later when the receiver fails, and reports a failed extraction too", async () => {
    reply = 500;
    handler = () => ({ wrong: "shape" });
    await extract(await pdf(1), "invoice", key, { async: "true", webhook_url: url() });
    await processNext(deps());
    await deliverDueWebhooks(db, load, { allowPrivate: true });
    expect(JSON.parse(received[0]!.body)).toMatchObject({ type: "extraction.failed", data: { status: "failed", error: { code: "extraction_failed" } } });
    const row = (await db.query("select attempts, last_status, delivered_at, next_attempt_at > now() as later from webhook_deliveries")).rows[0];
    expect(row).toMatchObject({ attempts: 1, last_status: 500, delivered_at: null, later: true });

    reply = 204;
    await db.query("update webhook_deliveries set next_attempt_at = now()");
    await deliverDueWebhooks(db, load, { allowPrivate: true });
    const after = (await db.query("select attempts, delivered_at, next_attempt_at from webhook_deliveries")).rows[0];
    expect(after.attempts).toBe(2);
    expect(after.delivered_at).not.toBeNull();
    expect(after.next_attempt_at).toBeNull();
  });

  it("gives a new secret on rotation", async () => {
    const headers = { authorization: `Bearer ${key}` };
    const first = (await app.inject({ url: "/v1/webhook-secret", headers })).json().secret;
    const rotated = (await app.inject({ method: "POST", url: "/v1/webhook-secret/rotate", headers })).json().secret;
    expect(rotated).not.toBe(first);
    expect((await app.inject({ url: "/v1/webhook-secret", headers })).json().secret).toBe(rotated);
  });

  it("refuses private and non-https addresses, and never connects to one", async () => {
    for (const bad of ["http://example.com/hook", "https://localhost/hook", "https://10.0.0.5/hook", "https://169.254.169.254/latest", "https://[::1]/hook", "https://user:pw@example.com/", "not a url"]) {
      expect(() => checkWebhookUrl(bad, false), bad).toThrowError(/webhook_url/);
    }
    expect(checkWebhookUrl("https://example.com/hooks/edp", false)).toBe("https://example.com/hooks/edp");
    expect(["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "::1", "fd00::1", "::ffff:10.0.0.1"].every(isBlockedAddress)).toBe(true);
    expect(["8.8.8.8", "2606:4700:4700::1111"].some(isBlockedAddress)).toBe(false);

    // A public-looking request for a webhook without async is a mistake worth pointing out.
    expect((await extract(await pdf(1), "invoice", key, { webhook_url: "https://example.com/h" })).json().error.code).toBe("bad_request");

    // With private addresses not allowed, the delivery to the local receiver is refused before connecting.
    await extract(await pdf(1), "invoice", key, { async: "true", webhook_url: url() });
    await processNext(deps());
    await deliverDueWebhooks(db, load, { allowPrivate: false });
    expect(received).toHaveLength(0);
    expect((await db.query("select last_error from webhook_deliveries")).rows[0].last_error).toMatch(/not public/);
  });
});
