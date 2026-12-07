import { Ajv } from "ajv";
import { PDFDocument } from "pdf-lib";
import { ApiError, checkQuota, newId, recordUsage, sendUsageNotice, usageThisMonth, usageToday, type Db, type Mailer, type Plan, type ProductAccount } from "@speccore/core";
import { PRODUCT, type Config } from "./config";
import { EngineError, type EngineRequest, type EngineUsage, type ExtractionEngine, type MediaType } from "./engine/types";
import { hasPagesWithoutText, Limiter, mergeParts, pickPages, singleValues, splitPdf, withOverview, type Part, type PartOutput, type Source } from "./pages";
import { getPreset, presetNames, type Preset, type Warning } from "./presets/index";
import { parseCustomSchema, SchemaError, withSources, type JsonSchema } from "./schema";
import { checkWebhookUrl, queueWebhook } from "./webhooks";

export { ApiError };

export interface Extraction {
  id: string;
  status: "processing" | "completed" | "failed";
  preset: string | null;
  pages: number;
  /** How many pages have been read so far. Equals `pages` once completed. */
  pages_processed: number;
  data: unknown;
  sources: Record<string, { page: number; text: string }>;
  warnings: Warning[];
  /** Why the extraction failed. Only present when status is "failed". */
  error?: { code: string; message: string };
}

export interface ExtractDeps {
  db: Db;
  engine: ExtractionEngine;
  config: Pick<
    Config,
    "maxFileBytes" | "maxPages" | "maxSyncPages" | "wholePages" | "chunkPages" | "engineConcurrency" | "syncTimeoutMs" | "retryDelaysMs" | "webhookAllowPrivate" | "plans"
  >;
  /** Sends usage warnings. Leave out to send none. */
  mailer?: Mailer | null;
  /** Caps how many pieces the model reads at once. Made from `config.engineConcurrency` when left out. */
  limiter?: Limiter;
}

const ajv = new Ajv({ strict: false, validateFormats: false });
const limiters = new WeakMap<object, Limiter>();

function limiterOf(deps: ExtractDeps): Limiter {
  if (deps.limiter) return deps.limiter;
  let limiter = limiters.get(deps.config);
  if (!limiter) limiters.set(deps.config, (limiter = new Limiter(deps.config.engineConcurrency)));
  return limiter;
}

/** Identifies the file by its leading bytes; the upload's declared type is not trusted. */
export function detectMediaType(file: Buffer): MediaType | null {
  if (file.subarray(0, 1024).includes("%PDF-")) return "application/pdf";
  if (file.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (file[0] === 0xff && file[1] === 0xd8 && file[2] === 0xff) return "image/jpeg";
  if (file.subarray(0, 4).toString("latin1") === "RIFF" && file.subarray(8, 12).toString("latin1") === "WEBP") {
    return "image/webp";
  }
  return null;
}

async function countPages(file: Buffer, mediaType: MediaType): Promise<number> {
  if (mediaType !== "application/pdf") return 1;
  let pdf: PDFDocument;
  try {
    pdf = await PDFDocument.load(file, { updateMetadata: false });
  } catch (err) {
    if (err instanceof Error && /encrypted/i.test(err.message)) {
      throw new ApiError(400, "password_protected", "This PDF is password protected. Remove the password and try again.");
    }
    throw new ApiError(400, "unreadable_file", "This PDF could not be read. It may be damaged.");
  }
  return pdf.getPageCount();
}

function resolveSchema(input: string): { schema: JsonSchema; preset?: Preset } {
  const trimmed = input.trim();
  if (!trimmed.startsWith("{")) {
    const preset = getPreset(trimmed);
    if (!preset) {
      throw new ApiError(400, "unknown_preset", `Unknown preset "${trimmed}". Available presets: ${presetNames.join(", ")}.`);
    }
    return { schema: preset.schema, preset };
  }
  try {
    return { schema: parseCustomSchema(trimmed) };
  } catch (err) {
    if (err instanceof SchemaError) throw new ApiError(400, "invalid_schema", err.message);
    throw err;
  }
}

function sourcesByField(sources: Source[]): Extraction["sources"] {
  const out: Extraction["sources"] = {};
  for (const source of sources) out[source.field] = { page: source.page, text: source.text };
  return out;
}

interface Checked {
  mediaType: MediaType;
  preset?: Preset;
  outputSchema: JsonSchema;
  pages: number;
  plan: Plan;
  /** Pages already used this month, before this document. */
  month: number;
}

/** Everything that can be refused before the model is called: the file, the schema, the size and the quota. */
async function check(deps: ExtractDeps, account: ProductAccount, input: { file: Buffer; schema: string }): Promise<Checked> {
  const { db, config } = deps;
  if (input.file.length === 0) throw new ApiError(400, "empty_file", "The uploaded file is empty.");
  if (input.file.length > config.maxFileBytes) {
    throw new ApiError(413, "file_too_large", `Files can be at most ${Math.floor(config.maxFileBytes / 1024 / 1024)} MB.`);
  }
  const mediaType = detectMediaType(input.file);
  if (!mediaType) {
    throw new ApiError(400, "unsupported_file", "Unsupported file type. Send a PDF, PNG, JPEG or WebP.");
  }
  const { schema, preset } = resolveSchema(input.schema);

  const pages = await countPages(input.file, mediaType);
  if (pages > config.maxPages) {
    throw new ApiError(413, "too_many_pages", `This document has ${pages} pages. The limit is ${config.maxPages}.`);
  }

  const plan = config.plans[account.plan] ?? config.plans.free!;
  const [month, day, queued] = await Promise.all([
    usageThisMonth(db, account.id, PRODUCT),
    plan.daily === undefined ? 0 : usageToday(db, account.id, PRODUCT),
    // Pages still being read count too, so a queue of documents cannot go past the plan.
    db
      .query("select coalesce(sum(pages), 0)::int as pages from extractions where account_id = $1 and status = 'processing'", [account.id])
      .then((res) => res.rows[0].pages as number),
  ]);
  const quota = checkQuota(plan, { month: month + queued, day: day + queued }, pages);
  if (!quota.allowed) throw new ApiError(429, quota.code, quota.message);

  return { mediaType, preset, outputSchema: withSources(schema), pages, plan, month };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function toApiError(err: EngineError): ApiError {
  const status = err.code === "engine_busy" || err.code === "engine_unavailable" ? 503 : 422;
  return new ApiError(status, err.code, err.message);
}

interface ReadResult {
  data: unknown;
  sources: Source[];
  usage: EngineUsage;
}

/**
 * Has the model read the document. A long PDF is cut into pieces that are read side by side and
 * joined; a piece whose answer is too long is cut in half and read again.
 */
export async function readDocument(
  deps: ExtractDeps,
  doc: { file: Buffer; mediaType: MediaType; outputSchema: JsonSchema; instructions: string; pages: number },
  onProgress?: (pagesRead: number) => void | Promise<void>,
): Promise<ReadResult> {
  const { engine, config } = deps;
  const limiter = limiterOf(deps);
  const validate = ajv.compile(doc.outputSchema);
  const usage: EngineUsage = { inputTokens: 0, outputTokens: 0 };
  const whole = doc.mediaType !== "application/pdf" || doc.pages <= config.wholePages;
  let pagesRead = 0;

  const isScanned = async (file: Buffer) => doc.mediaType !== "application/pdf" || (await hasPagesWithoutText(file).catch(() => false));

  /** One call to the model, tried again while it is busy or unreachable. */
  async function ask(request: EngineRequest): Promise<unknown> {
    for (let attempt = 0; ; attempt++) {
      try {
        const result = await limiter.run(() => engine.extract(request));
        usage.inputTokens += result.usage?.inputTokens ?? 0;
        usage.outputTokens += result.usage?.outputTokens ?? 0;
        return result.output;
      } catch (err) {
        const retryable = err instanceof EngineError && (err.code === "engine_busy" || err.code === "engine_unavailable");
        const delay = config.retryDelaysMs[attempt];
        if (!retryable || delay === undefined) throw err;
        await sleep(delay);
      }
    }
  }

  async function readPart(part: Part, context?: string): Promise<PartOutput[]> {
    const request: EngineRequest = {
      file: part.file,
      mediaType: doc.mediaType,
      scanned: await isScanned(part.file),
      schema: doc.outputSchema,
      instructions: doc.instructions,
      part: whole ? undefined : { from: part.from, to: part.to, of: doc.pages },
      context,
    };
    let output: unknown;
    try {
      output = await ask(request);
      if (!validate(output)) output = await ask(request); // one more try on a malformed answer
    } catch (err) {
      if (err instanceof EngineError && err.code === "output_too_long" && part.to > part.from) {
        const half = Math.ceil((part.to - part.from + 1) / 2);
        const halves = await splitPdf(part.file, half, part.from);
        return (await Promise.all(halves.map((half) => readPart(half, context)))).flat();
      }
      throw err;
    }
    if (!validate(output)) {
      throw new ApiError(502, "extraction_failed", "The document could not be extracted into the requested schema. You were not charged.");
    }
    const { data, sources } = output as { data: unknown; sources: Source[] };
    pagesRead += part.to - part.from + 1;
    await onProgress?.(pagesRead);
    return [{ from: part.from, data, sources }];
  }

  /** The values that describe the whole document, read from its first and last pages together. */
  async function readOverview(): Promise<{ data: unknown; sources: Source[]; pages: number[] }> {
    const pages = [1, 2, doc.pages - 1, doc.pages].filter((n, i, all) => n >= 1 && n <= doc.pages && all.indexOf(n) === i);
    const file = await pickPages(doc.file, pages);
    const request: EngineRequest = {
      file,
      mediaType: doc.mediaType,
      scanned: await isScanned(file),
      schema: doc.outputSchema,
      instructions: doc.instructions,
      overview: { pages, of: doc.pages },
    };
    let output = await ask(request);
    if (!validate(output)) output = await ask(request);
    if (!validate(output)) {
      throw new ApiError(502, "extraction_failed", "The document could not be extracted into the requested schema. You were not charged.");
    }
    return { ...(output as { data: unknown; sources: Source[] }), pages };
  }

  try {
    if (whole) {
      const [only] = await readPart({ file: doc.file, from: 1, to: doc.pages });
      return { data: only!.data, sources: only!.sources, usage };
    }
    // A long document: first its overview, then every part side by side, each told what the overview found.
    const overview = await readOverview();
    const known = JSON.stringify(singleValues(overview.data) ?? {});
    const parts = await splitPdf(doc.file, config.chunkPages);
    const outputs = (await Promise.all(parts.map((part) => readPart(part, known)))).flat();
    return { ...withOverview(overview, mergeParts(outputs)), usage };
  } catch (err) {
    if (err instanceof EngineError) throw toApiError(err);
    throw err;
  }
}

/** Counts the pages against the account's plan and warns the customer when they near its limit. */
async function meter(deps: ExtractDeps, account: Pick<ProductAccount, "id" | "email">, plan: Plan, usedBefore: number, extraction: Extraction) {
  await recordUsage(deps.db, { accountId: account.id, product: PRODUCT, units: extraction.pages, ref: extraction.id });
  await sendUsageNotice(deps.db, deps.mailer ?? null, {
    accountId: account.id,
    email: account.email,
    product: PRODUCT,
    unit: "pages",
    plan,
    usedBefore,
    usedAfter: usedBefore + extraction.pages,
  });
}

function finished(id: string, preset: Preset | undefined, pages: number, read: ReadResult): Extraction {
  return {
    id,
    status: "completed",
    preset: preset ? `${preset.name}@${preset.version}` : null,
    pages,
    pages_processed: pages,
    data: read.data,
    sources: sourcesByField(read.sources),
    warnings: preset?.check?.(read.data) ?? [],
  };
}

/** Reads one document while the caller waits, and returns the stored, completed extraction. */
export async function extractDocument(
  deps: ExtractDeps,
  account: ProductAccount,
  input: { file: Buffer; schema: string },
): Promise<Extraction> {
  const { db, config } = deps;
  const checked = await check(deps, account, input);
  if (checked.pages > config.maxSyncPages) {
    throw new ApiError(
      413,
      "use_async",
      `This document has ${checked.pages} pages. Documents over ${config.maxSyncPages} pages are read in the background: send the same request with async=true, then fetch the result or receive it at your webhook_url.`,
    );
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooSlow = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new ApiError(504, "timeout", "Reading this document took too long. Send it with async=true to have it read in the background. You were not charged.")),
      config.syncTimeoutMs,
    );
  });
  const reading = readDocument(deps, { ...checked, file: input.file, instructions: checked.preset?.instructions ?? "" });
  reading.catch(() => undefined); // if the wait ends first, a late failure has nowhere to go
  let read: ReadResult;
  try {
    read = await Promise.race([reading, tooSlow]);
  } finally {
    clearTimeout(timer);
  }

  const extraction = finished(newId("ext"), checked.preset, checked.pages, read);
  await db.query(
    `insert into extractions (id, account_id, status, preset, pages, pages_processed, data, sources, warnings, input_tokens, output_tokens, completed_at)
     values ($1, $2, 'completed', $3, $4, $4, $5, $6, $7, $8, $9, now())`,
    [
      extraction.id,
      account.id,
      extraction.preset,
      checked.pages,
      JSON.stringify(extraction.data),
      JSON.stringify(extraction.sources),
      JSON.stringify(extraction.warnings),
      read.usage.inputTokens,
      read.usage.outputTokens,
    ],
  );
  await meter(deps, account, checked.plan, checked.month, extraction);
  return extraction;
}

/** Accepts a document to be read in the background and returns it in the "processing" state. */
export async function submitExtraction(
  deps: ExtractDeps,
  account: ProductAccount,
  input: { file: Buffer; schema: string; webhookUrl?: string },
): Promise<Extraction> {
  const webhookUrl = input.webhookUrl ? checkWebhookUrl(input.webhookUrl, deps.config.webhookAllowPrivate) : null;
  const checked = await check(deps, account, input);
  const extraction: Extraction = {
    id: newId("ext"),
    status: "processing",
    preset: checked.preset ? `${checked.preset.name}@${checked.preset.version}` : null,
    pages: checked.pages,
    pages_processed: 0,
    data: null,
    sources: {},
    warnings: [],
  };
  const client = await deps.db.connect();
  try {
    await client.query("begin");
    await client.query(
      "insert into extractions (id, account_id, status, preset, pages, schema, webhook_url) values ($1, $2, 'processing', $3, $4, $5, $6)",
      [extraction.id, account.id, extraction.preset, checked.pages, input.schema, webhookUrl],
    );
    await client.query("insert into extraction_files (extraction_id, content) values ($1, $2)", [extraction.id, input.file]);
    await client.query("commit");
  } catch (err) {
    await client.query("rollback").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
  return extraction;
}

/** How many times a queued document is tried before it is marked failed. */
const MAX_ATTEMPTS = 3;

/**
 * Takes the oldest waiting document, reads it and stores the outcome. Returns false when nothing is waiting.
 * Safe to run from several workers: each document is held by one of them at a time.
 */
export async function processNext(deps: ExtractDeps): Promise<boolean> {
  const { db } = deps;
  const claimed = await db.query(
    `update extractions set locked_until = now() + interval '10 minutes', attempts = attempts + 1
      where id = (
        select id from extractions
         where status = 'processing' and (locked_until is null or locked_until < now())
         order by created_at limit 1 for update skip locked)
      returning id, account_id, schema, pages, attempts, webhook_url`,
  );
  const job = claimed.rows[0] as { id: string; account_id: string; schema: string; pages: number; attempts: number; webhook_url: string | null } | undefined;
  if (!job) return false;

  const fail = async (code: string, message: string) => {
    await db.query("update extractions set status = 'failed', error = $2, locked_until = null, completed_at = now() where id = $1", [
      job.id,
      JSON.stringify({ code, message }),
    ]);
    await db.query("delete from extraction_files where extraction_id = $1", [job.id]);
    if (job.webhook_url) await queueWebhook(db, { extractionId: job.id, accountId: job.account_id, url: job.webhook_url, event: "extraction.failed" });
  };

  try {
    const [file, owner] = await Promise.all([
      db.query("select content from extraction_files where extraction_id = $1", [job.id]),
      db.query(
        `select a.id, a.email, coalesce(s.plan, 'free') as plan from accounts a
           left join subscriptions s on s.account_id = a.id and s.product = $2 where a.id = $1`,
        [job.account_id, PRODUCT],
      ),
    ]);
    const content = file.rows[0]?.content as Buffer | undefined;
    const account = owner.rows[0] as { id: string; email: string; plan: string } | undefined;
    if (!content || !account) {
      await fail("processing_failed", "The document could not be read. You were not charged.");
      return true;
    }
    const mediaType = detectMediaType(content)!;
    const { schema, preset } = resolveSchema(job.schema);

    let lastSaved = 0;
    const read = await readDocument(
      deps,
      { file: content, mediaType, outputSchema: withSources(schema), instructions: preset?.instructions ?? "", pages: job.pages },
      async (pagesRead) => {
        if (pagesRead <= lastSaved) return;
        lastSaved = pagesRead;
        // Progress for the caller, and more time on the hold so a long document is not picked up twice.
        await db.query(
          "update extractions set pages_processed = greatest(pages_processed, $2), locked_until = now() + interval '10 minutes' where id = $1 and status = 'processing'",
          [job.id, pagesRead],
        );
      },
    );

    const extraction = finished(job.id, preset, job.pages, read);
    const plan = deps.config.plans[account.plan] ?? deps.config.plans.free!;
    const usedBefore = await usageThisMonth(db, account.id, PRODUCT);
    const done = await db.query(
      `update extractions set status = 'completed', pages_processed = pages, data = $2, sources = $3, warnings = $4,
              input_tokens = $5, output_tokens = $6, locked_until = null, completed_at = now()
        where id = $1 and status = 'processing'`,
      [job.id, JSON.stringify(extraction.data), JSON.stringify(extraction.sources), JSON.stringify(extraction.warnings), read.usage.inputTokens, read.usage.outputTokens],
    );
    if (!done.rowCount) return true; // another worker finished it first
    await db.query("delete from extraction_files where extraction_id = $1", [job.id]);
    await meter(deps, account, plan, usedBefore, extraction);
    if (job.webhook_url) await queueWebhook(db, { extractionId: job.id, accountId: job.account_id, url: job.webhook_url, event: "extraction.completed" });
  } catch (err) {
    const temporary = !(err instanceof ApiError) || err.status === 503;
    if (temporary && job.attempts < MAX_ATTEMPTS) {
      // Left in the queue; picked up again after a short wait.
      await db.query("update extractions set locked_until = now() + interval '30 seconds', pages_processed = 0 where id = $1", [job.id]);
    } else if (err instanceof ApiError) {
      await fail(err.code, err.message);
    } else {
      await fail("processing_failed", "Something went wrong while reading this document. You were not charged.");
    }
    if (!(err instanceof ApiError)) throw err;
  }
  return true;
}

/** Fetches a stored extraction owned by the account. Results are kept for 7 days. */
export async function getExtraction(db: Db, account: Pick<ProductAccount, "id">, id: string): Promise<Extraction> {
  const res = await db.query(
    `select id, status, preset, pages, pages_processed, data, sources, warnings, error, expires_at < now() as expired
       from extractions where id = $1 and account_id = $2`,
    [id, account.id],
  );
  const row = res.rows[0];
  if (!row) throw new ApiError(404, "not_found", `No extraction with id "${id}".`);
  if (row.expired) throw new ApiError(410, "expired", "This extraction has expired. Results are kept for 7 days.");
  return toExtraction(row);
}

export function toExtraction(row: Record<string, any>): Extraction {
  return {
    id: row.id,
    status: row.status,
    preset: row.preset,
    pages: row.pages,
    pages_processed: row.pages_processed ?? 0,
    data: row.data ?? null,
    sources: row.sources ?? {},
    warnings: row.warnings ?? [],
    ...(row.status === "failed" ? { error: row.error ?? { code: "processing_failed", message: "The document could not be read." } } : {}),
  };
}
