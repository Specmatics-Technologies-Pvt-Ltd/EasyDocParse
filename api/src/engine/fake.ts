import type { JsonSchema } from "../schema";
import type { EngineRequest, EngineResult, ExtractionEngine } from "./types";

/** Fills a schema with nulls and empty lists. */
function blank(schema: JsonSchema): unknown {
  if (schema.type === "object") {
    return Object.fromEntries(
      Object.entries(schema.properties as Record<string, JsonSchema>).map(([k, v]) => [k, blank(v)]),
    );
  }
  if (schema.type === "array") return [];
  return null;
}

/**
 * Engine that calls no model. With no handler it returns an all-null result, which lets the
 * API run locally without credentials; tests pass a handler to script the model's answer.
 */
export class FakeEngine implements ExtractionEngine {
  calls: EngineRequest[] = [];

  constructor(private handler?: (request: EngineRequest) => unknown) {}

  async extract(request: EngineRequest): Promise<EngineResult> {
    this.calls.push(request);
    return { output: this.handler ? await this.handler(request) : blank(request.schema), usage: { inputTokens: 0, outputTokens: 0 } };
  }
}
