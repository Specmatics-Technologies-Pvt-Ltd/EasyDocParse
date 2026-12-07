import { afterEach, describe, expect, it, vi } from "vitest";
import { AzureOpenAIEngine } from "../src/engine/azure-openai";
import type { EngineRequest } from "../src/engine/types";

const engine = new AzureOpenAIEngine({ endpoint: "https://example.openai.azure.com/", apiKey: "test-key", deployment: "reader" });
const schema = { type: "object", properties: { total: { type: "number" } }, required: ["total"], additionalProperties: false };
const pdf: EngineRequest = { file: Buffer.from("%PDF-1.7"), mediaType: "application/pdf", schema, instructions: "Invoices only." };

function reply(status: number, body: unknown) {
  const fetchMock = vi.fn(async (_url: unknown, _init?: RequestInit) => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
const answer = (text: string) => ({ status: "completed", output: [{ type: "message", content: [{ type: "output_text", text }] }] });

afterEach(() => vi.unstubAllGlobals());

describe("AzureOpenAIEngine", () => {
  it("sends a PDF as a file, holds the model to the schema and returns the parsed answer", async () => {
    const fetchMock = reply(200, answer('{"total": 590}'));
    await expect(engine.extract(pdf)).resolves.toMatchObject({ output: { total: 590 } });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://example.openai.azure.com/openai/v1/responses");
    expect((init!.headers as Record<string, string>)["api-key"]).toBe("test-key");
    const sent = JSON.parse(init!.body as string);
    expect(sent.model).toBe("reader");
    expect(sent.instructions).toContain("Invoices only.");
    expect(sent.input[0].content[0]).toMatchObject({ type: "input_file", file_data: expect.stringMatching(/^data:application\/pdf;base64,/) });
    expect(sent.text.format).toMatchObject({ type: "json_schema", strict: true, schema });
    expect(sent.store).toBe(false);
  });

  it("sends a picture as an image", async () => {
    const fetchMock = reply(200, answer('{"total": 1}'));
    await engine.extract({ ...pdf, file: Buffer.from([0xff, 0xd8, 0xff]), mediaType: "image/jpeg" });
    const sent = JSON.parse(fetchMock.mock.calls[0]![1]!.body as string);
    expect(sent.input[0].content[0]).toMatchObject({ type: "input_image", image_url: expect.stringMatching(/^data:image\/jpeg;base64,/) });
  });

  it("uses the scan deployment for pictures and scans when one is set", async () => {
    const two = new AzureOpenAIEngine({ endpoint: "https://example.openai.azure.com", apiKey: "k", deployment: "reader", scanDeployment: "viewer" });
    const fetchMock = reply(200, answer('{"total": 1}'));
    await two.extract({ ...pdf, scanned: true });
    await two.extract({ ...pdf, scanned: false });
    await engine.extract({ ...pdf, scanned: true });
    expect(fetchMock.mock.calls.map((call) => JSON.parse(call[1]!.body as string).model)).toEqual(["viewer", "reader", "reader"]);
  });

  it("tells the model which pages it is looking at when the document was split", async () => {
    const fetchMock = reply(200, answer('{"total": 1}'));
    await engine.extract({ ...pdf, part: { from: 7, to: 7, of: 40 }, context: '{"currency":"INR"}' });
    await engine.extract({ ...pdf, overview: { pages: [1, 2, 39, 40], of: 40 } });
    const texts = fetchMock.mock.calls.map((call) => JSON.parse(call[1]!.body as string).input[0].content[1].text as string);
    expect(texts[0]).toContain("This is page 7 of a 40-page document");
    expect(texts[0]).toContain('{"currency":"INR"}');
    expect(texts[1]).toContain("pages 1, 2, 39, 40 of a 40-page document");
    expect(texts[1]).toContain("Leave every list empty");
  });

  it.each([
    [429, { error: { code: "rate_limit_exceeded" } }, "engine_busy"],
    [503, {}, "engine_unavailable"],
    [400, { error: { code: "content_filter", message: "filtered" } }, "engine_refused"],
    [400, { error: { code: "invalid_json_schema", message: "bad schema" } }, "engine_error"],
    [200, { status: "incomplete", incomplete_details: { reason: "max_output_tokens" }, output: [] }, "output_too_long"],
    [200, { status: "completed", output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }] }, "engine_refused"],
    [200, answer("not json"), "engine_error"],
    [200, { status: "completed", output: [] }, "engine_error"],
  ])("turns HTTP %i %j into %s", async (status, body, code) => {
    reply(status, body);
    await expect(engine.extract(pdf)).rejects.toMatchObject({ code });
  });

  it("reports an unreachable service", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("fetch failed"))));
    await expect(engine.extract(pdf)).rejects.toMatchObject({ code: "engine_unavailable" });
  });
});
