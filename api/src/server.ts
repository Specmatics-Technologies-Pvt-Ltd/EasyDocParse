import { presetNames } from "./presets";
import multipart from "@fastify/multipart";
import Fastify, { type FastifyInstance, type FastifyRequest } from "fastify";
import { getSubscription, verifyApiKey, verifySession, type ProductAccount } from "@speccore/core";
import { PRODUCT } from "./config";
import { ApiError, extractDocument, getExtraction, submitExtraction, type ExtractDeps } from "./extract";
import { rotateWebhookSecret, webhookSecret } from "./webhooks";

declare module "fastify" {
  interface FastifyRequest {
    account?: ProductAccount;
  }
}

function accountOf(request: FastifyRequest): ProductAccount {
  if (!request.account) throw new ApiError(401, "unauthorized", "Missing API key.");
  return request.account;
}

export async function buildServer(deps: ExtractDeps, options: { logger?: boolean } = {}): Promise<FastifyInstance> {
  const app = Fastify({ logger: options.logger ?? false });
  await app.register(multipart, { limits: { fileSize: deps.config.maxFileBytes, files: 1 } });

  app.setErrorHandler((err: Error & { statusCode?: number; code?: string }, request, reply) => {
    if (err instanceof ApiError) {
      return reply.status(err.status).send({ error: { code: err.code, message: err.message } });
    }
    if (err.code === "FST_REQ_FILE_TOO_LARGE") {
      const mb = Math.floor(deps.config.maxFileBytes / 1024 / 1024);
      return reply.status(413).send({ error: { code: "file_too_large", message: `Files can be at most ${mb} MB.` } });
    }
    if (typeof err.statusCode === "number" && err.statusCode < 500) {
      return reply.status(err.statusCode).send({ error: { code: "bad_request", message: err.message } });
    }
    request.log.error(err);
    return reply.status(500).send({ error: { code: "internal_error", message: "Something went wrong on our side." } });
  });

  app.setNotFoundHandler((_request, reply) =>
    reply.status(404).send({ error: { code: "not_found", message: "No such endpoint." } }),
  );

  app.get("/health", async () => ({ status: "ok" }));

  // Opening the base address in a browser shows what the API offers instead of a bare 404.
  app.get("/", async () => ({
    name: "EasyDocParse API",
    status: "ok",
    endpoints: {
      "POST /v1/extract": "Send a file and a schema (a preset name or your own fields); get structured data back. Add async=true for long documents, and webhook_url to be called when it is done.",
      "GET /v1/extractions/:id": "Fetch a result, or the progress of one still being read.",
      "GET /v1/webhook-secret": "The secret your callbacks are signed with.",
      "GET /health": "Service check.",
    },
    presets: presetNames,
    auth: "Authorization: Bearer edp_live_...",
  }));

  app.register(async (v1) => {
    v1.addHook("onRequest", async (request) => {
      const header = request.headers.authorization ?? "";
      const key = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
      if (!key) {
        throw new ApiError(401, "unauthorized", "Missing API key. Send it as: Authorization: Bearer edp_live_...");
      }
      // The website's playground calls on behalf of a signed-in customer with their session, so
      // pages count against that customer. The gateway only lets API keys in from outside.
      if (key.startsWith("sess_")) {
        const person = await verifySession(deps.db, key);
        if (!person) throw new ApiError(401, "unauthorized", "Your session has ended. Sign in again.");
        const subscription = await getSubscription(deps.db, person.id, PRODUCT);
        request.account = { ...person, plan: subscription?.plan ?? "free" };
        return;
      }
      const account = await verifyApiKey(deps.db, key, PRODUCT);
      if (!account) throw new ApiError(401, "unauthorized", "Invalid or revoked API key.");
      request.account = account;
    });

    v1.post("/v1/extract", async (request, reply) => {
      if (!request.isMultipart()) {
        throw new ApiError(400, "bad_request", "Send multipart/form-data with a `file` and a `schema` field.");
      }
      let file: Buffer | undefined;
      const fields: Record<string, string> = {};
      for await (const part of request.parts()) {
        if (part.type === "file" && part.fieldname === "file") file = await part.toBuffer();
        else if (part.type === "field") fields[part.fieldname] = String(part.value);
      }
      if (!file) throw new ApiError(400, "missing_file", "Attach the document as the `file` field.");
      const schema = fields.schema;
      if (!schema) {
        throw new ApiError(400, "missing_schema", 'Add a `schema` field: a preset name such as invoice, or JSON such as {"total": "number"}.');
      }
      const webhookUrl = fields.webhook_url?.trim() || undefined;
      const background = ["true", "1", "yes"].includes((fields.async ?? "").trim().toLowerCase());
      if (webhookUrl && !background) {
        throw new ApiError(400, "bad_request", "`webhook_url` is only used with async=true.");
      }
      if (!background) return extractDocument(deps, accountOf(request), { file, schema });
      // Accepted, not finished: the result is fetched from /v1/extractions/:id or sent to the webhook_url.
      const queued = await submitExtraction(deps, accountOf(request), { file, schema, webhookUrl });
      return reply.status(202).header("location", `/v1/extractions/${queued.id}`).send(queued);
    });

    // The secret that callbacks to this account are signed with.
    v1.get("/v1/webhook-secret", async (request) => ({ secret: await webhookSecret(deps.db, accountOf(request).id) }));
    v1.post("/v1/webhook-secret/rotate", async (request) => ({ secret: await rotateWebhookSecret(deps.db, accountOf(request).id) }));

    v1.get<{ Params: { id: string } }>("/v1/extractions/:id", async (request) =>
      getExtraction(deps.db, accountOf(request), request.params.id),
    );
  });

  return app;
}
