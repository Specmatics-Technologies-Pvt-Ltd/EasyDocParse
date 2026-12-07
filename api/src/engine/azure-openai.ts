import { askFor, systemFor } from "./prompt";
import { EngineError, type EngineRequest, type EngineResult, type ExtractionEngine } from "./types";

export interface AzureOpenAIEngineOptions {
  /** The resource's address, e.g. https://my-resource.openai.azure.com */
  endpoint: string;
  apiKey: string;
  /** The name of the model deployment in that resource. */
  deployment: string;
  /** A second deployment for pictures and scans, when another model reads those better. Defaults to `deployment`. */
  scanDeployment?: string;
  /** Longest a single extraction may take, in milliseconds. */
  timeoutMs?: number;
}

interface ResponsesResult {
  status?: string;
  incomplete_details?: { reason?: string };
  error?: { code?: string; message?: string };
  output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }>;
  usage?: { input_tokens: number; output_tokens: number };
}

/** Reads documents with a model deployed in Azure OpenAI, through its Responses API. */
export class AzureOpenAIEngine implements ExtractionEngine {
  private url: string;

  constructor(private options: AzureOpenAIEngineOptions) {
    this.url = `${options.endpoint.replace(/\/+$/, "")}/openai/v1/responses`;
  }

  async extract(request: EngineRequest): Promise<EngineResult> {
    const data = request.file.toString("base64");
    const document =
      request.mediaType === "application/pdf"
        ? { type: "input_file", filename: "document.pdf", file_data: `data:application/pdf;base64,${data}` }
        : { type: "input_image", image_url: `data:${request.mediaType};base64,${data}`, detail: "high" };

    const started = Date.now();
    let res: Response;
    try {
      res = await fetch(this.url, {
        method: "POST",
        headers: { "api-key": this.options.apiKey, "content-type": "application/json" },
        signal: AbortSignal.timeout(this.options.timeoutMs ?? 170_000),
        body: JSON.stringify({
          model: (request.scanned && this.options.scanDeployment) || this.options.deployment,
          instructions: systemFor(request.instructions),
          input: [{ role: "user", content: [document, { type: "input_text", text: askFor(request) }] }],
          text: { format: { type: "json_schema", name: "extraction", schema: request.schema, strict: true } },
          max_output_tokens: 32000,
          store: false,
        }),
      });
    } catch (err) {
      if (process.env.EDP_DEBUG) console.error(`[engine] pages ${request.part?.from ?? 1}-${request.part?.to ?? "?"} threw ${err instanceof Error ? `${err.name} ${String((err as { cause?: unknown }).cause ?? err.message)}` : err} after ${((Date.now() - started) / 1000).toFixed(0)}s`);
      throw new EngineError("engine_unavailable", "Could not reach the extraction engine.");
    }

    const body = (await res.json().catch(() => ({}))) as ResponsesResult;
    if (process.env.EDP_DEBUG) {
      console.error(`[engine] pages ${request.part?.from ?? 1}-${request.part?.to ?? "?"} http ${res.status} status ${body.status} ${body.incomplete_details?.reason ?? ""} ${body.error?.code ?? ""} in ${body.usage?.input_tokens} out ${body.usage?.output_tokens} ${((Date.now() - started) / 1000).toFixed(0)}s`);
    }
    if (!res.ok) {
      const code = body.error?.code ?? "";
      if (res.status === 429) throw new EngineError("engine_busy", "The extraction engine is rate limited. Try again shortly.");
      if (res.status >= 500) throw new EngineError("engine_unavailable", "The extraction engine is temporarily unavailable.");
      if (code === "content_filter") throw new EngineError("engine_refused", "The extraction engine declined to process this document.");
      throw new EngineError("engine_error", `The extraction engine rejected the request: ${body.error?.message ?? `HTTP ${res.status}`}`);
    }

    if (body.status === "incomplete") {
      if (body.incomplete_details?.reason === "content_filter") {
        throw new EngineError("engine_refused", "The extraction engine declined to process this document.");
      }
      throw new EngineError("output_too_long", "The extracted data is too long for a single request.");
    }
    const parts = (body.output ?? []).filter((item) => item.type === "message").flatMap((item) => item.content ?? []);
    if (parts.some((part) => part.type === "refusal")) {
      throw new EngineError("engine_refused", "The extraction engine declined to process this document.");
    }
    const text = parts.find((part) => part.type === "output_text")?.text;
    if (!text) throw new EngineError("engine_error", "The extraction engine returned no data.");
    try {
      const usage = body.usage ? { inputTokens: body.usage.input_tokens, outputTokens: body.usage.output_tokens } : undefined;
      return { output: JSON.parse(text), usage };
    } catch {
      throw new EngineError("engine_error", "The extraction engine returned invalid JSON.");
    }
  }
}
