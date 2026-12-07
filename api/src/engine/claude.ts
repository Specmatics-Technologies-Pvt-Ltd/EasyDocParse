import Anthropic from "@anthropic-ai/sdk";
import { AnthropicBedrockMantle } from "@anthropic-ai/bedrock-sdk";
import { askFor, systemFor } from "./prompt";
import { EngineError, type EngineRequest, type EngineResult, type ExtractionEngine } from "./types";

export interface ClaudeEngineOptions {
  /** "anthropic" calls the Claude API directly; "bedrock" calls Claude through Amazon Bedrock. */
  provider: "anthropic" | "bedrock";
  model: string;
  awsRegion?: string;
}

export class ClaudeEngine implements ExtractionEngine {
  private direct?: Anthropic;
  private bedrock?: AnthropicBedrockMantle;
  private model: string;

  constructor(options: ClaudeEngineOptions) {
    if (options.provider === "bedrock") {
      if (!options.awsRegion) throw new Error("AWS_REGION is required when ENGINE=bedrock");
      this.bedrock = new AnthropicBedrockMantle({ awsRegion: options.awsRegion });
      this.model = `anthropic.${options.model}`;
    } else {
      this.direct = new Anthropic();
      this.model = options.model;
    }
  }

  async extract(request: EngineRequest): Promise<EngineResult> {
    const data = request.file.toString("base64");
    const document: Anthropic.ContentBlockParam =
      request.mediaType === "application/pdf"
        ? { type: "document", source: { type: "base64", media_type: "application/pdf", data } }
        : { type: "image", source: { type: "base64", media_type: request.mediaType, data } };

    const params = {
      model: this.model,
      max_tokens: 64000,
      system: systemFor(request.instructions),
      messages: [
        {
          role: "user" as const,
          content: [document, { type: "text" as const, text: askFor(request) }],
        },
      ],
      output_config: { format: { type: "json_schema" as const, schema: request.schema } },
    };

    let message: {
      stop_reason: string | null;
      content: Array<{ type: string; text?: string }>;
      usage?: { input_tokens: number; output_tokens: number };
    };
    try {
      // Streamed so long outputs do not hit HTTP timeouts. On the direct API a declined
      // request is re-run server-side on a fallback model; Bedrock does not offer that.
      message = this.direct
        ? await this.direct.beta.messages
            .stream({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
            .finalMessage()
        : await this.bedrock!.messages.stream(params).finalMessage();
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) {
        throw new EngineError("engine_busy", "The extraction engine is rate limited. Try again shortly.");
      }
      if (err instanceof Anthropic.APIConnectionError) {
        throw new EngineError("engine_unavailable", "Could not reach the extraction engine.");
      }
      if (err instanceof Anthropic.APIError) {
        if (typeof err.status === "number" && err.status >= 500) {
          throw new EngineError("engine_unavailable", "The extraction engine is temporarily unavailable.");
        }
        throw new EngineError("engine_error", `The extraction engine rejected the request: ${err.message}`);
      }
      throw err;
    }

    if (message.stop_reason === "refusal") {
      throw new EngineError("engine_refused", "The extraction engine declined to process this document.");
    }
    if (message.stop_reason === "max_tokens") {
      throw new EngineError("output_too_long", "The extracted data is too long for a single request.");
    }
    const text = message.content.find((block) => block.type === "text")?.text;
    if (!text) throw new EngineError("engine_error", "The extraction engine returned no data.");
    try {
      const usage = message.usage ? { inputTokens: message.usage.input_tokens, outputTokens: message.usage.output_tokens } : undefined;
      return { output: JSON.parse(text), usage };
    } catch {
      throw new EngineError("engine_error", "The extraction engine returned invalid JSON.");
    }
  }
}
