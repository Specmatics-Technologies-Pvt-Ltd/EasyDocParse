import type { JsonSchema } from "../schema";

export type MediaType = "application/pdf" | "image/png" | "image/jpeg" | "image/webp";

export interface EngineRequest {
  file: Buffer;
  mediaType: MediaType;
  /** Strict JSON Schema the output must match. */
  schema: JsonSchema;
  /** Document-type guidance from a preset; empty for custom schemas. */
  instructions: string;
  /** True for a picture, and for a PDF with pages that hold no text of their own (a scan). */
  scanned?: boolean;
  /** Set when `file` is only some pages of a longer document. */
  part?: { from: number; to: number; of: number };
  /** Set when `file` is the first and last pages of a longer document, read together for the values that describe all of it. */
  overview?: { pages: number[]; of: number };
  /** Values already read from the document's overview, to help make sense of a part. JSON text. */
  context?: string;
}

export interface EngineUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface EngineResult {
  /** The model's answer, parsed. The caller checks it against the schema. */
  output: unknown;
  usage?: EngineUsage;
}

/** The one step that reads a document. Swap implementations to change model or provider. */
export interface ExtractionEngine {
  extract(request: EngineRequest): Promise<EngineResult>;
}

export type EngineErrorCode = "engine_refused" | "output_too_long" | "engine_busy" | "engine_unavailable" | "engine_error";

export class EngineError extends Error {
  constructor(
    public code: EngineErrorCode,
    message: string,
  ) {
    super(message);
  }
}
