// Runs the test documents through the real engine and scores every field against the known answer.
//   npx tsx eval/run.ts [filter] [--scan] [--deployment name] [--save dir]
// Uses the engine settings in .env. Each run calls the model and costs a little money.
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { defaults, loadConfig } from "../src/config";
import { AzureOpenAIEngine } from "../src/engine/azure-openai";
import { readDocument } from "../src/extract";
import { getPreset } from "../src/presets/index";
import { withSources } from "../src/schema";
import { bankStatement, invoice, receipt, resume, scanned, type EvalDocument } from "./documents";

const args = process.argv.slice(2);
const flag = (name: string) => (args.includes(name) ? (args[args.indexOf(name) + 1] ?? "") : undefined);
const filter = args[0] && !args[0].startsWith("--") ? args[0] : "";
process.env.ENGINE = "azure-openai";
if (flag("--deployment")) process.env.AZURE_OPENAI_DEPLOYMENT = flag("--deployment");
if (flag("--scan-deployment")) process.env.AZURE_OPENAI_SCAN_DEPLOYMENT = flag("--scan-deployment");
const config = loadConfig();
const engine = new AzureOpenAIEngine(config.azureOpenAI!);
const work = `${tmpdir()}/edp-eval`;
mkdirSync(work, { recursive: true });

const normal = (value: unknown) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ").toLowerCase() : value);
const same = (a: unknown, b: unknown) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 0.005 : normal(a) === normal(b));

type Tally = { right: number; total: number };
const add = (a: Tally, b: Tally) => ({ right: a.right + b.right, total: a.total + b.total });
const count = (value: unknown): number => (Array.isArray(value) ? value.reduce((n: number, v) => n + count(v), 0) : value && typeof value === "object" ? Object.values(value).reduce((n: number, v) => n + count(v), 0) : 1);

/**
 * Compares every single value in the expected answer with what came back. Rows of a list are
 * matched in order, stepping over a row that was added or left out, so one such row is counted
 * as one mistake and not as a mistake in every row after it.
 */
function score(expected: unknown, actual: unknown, path: string, wrong: string[]): Tally {
  if (Array.isArray(expected)) {
    const rows = Array.isArray(actual) ? actual : [];
    const idOf = (row: unknown) => (row && typeof row === "object" ? normal(Object.values(row).find((v) => typeof v === "string")) : normal(row));
    let tally: Tally = { right: 0, total: 0 };
    let at = 0;
    expected.forEach((item, i) => {
      let found = [0, 1, 2, 3].map((skip) => at + skip).find((index) => index < rows.length && idOf(rows[index]) === idOf(item));
      if (found === undefined && at < rows.length && !expected.slice(i + 1, i + 4).some((later) => idOf(later) === idOf(rows[at]))) found = at; // same place, different text
      if (found === undefined) {
        wrong.push(`${path}[${i}]: row missing`);
        tally = add(tally, { right: 0, total: count(item) });
        return;
      }
      for (let extra = at; extra < found; extra++) wrong.push(`${path}: unexpected row ${JSON.stringify(rows[extra])}`);
      tally = add(tally, score(item, rows[found], `${path}[${i}]`, wrong));
      at = found + 1;
    });
    for (let extra = at; extra < rows.length; extra++) wrong.push(`${path}: unexpected row ${JSON.stringify(rows[extra])}`);
    return tally;
  }
  if (expected && typeof expected === "object") {
    return Object.entries(expected).map(([key, value]) => score(value, (actual as Record<string, unknown> | undefined)?.[key], path ? `${path}.${key}` : key, wrong)).reduce(add, { right: 0, total: 0 });
  }
  if (same(expected, actual)) return { right: 1, total: 1 };
  wrong.push(`${path}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
  return { right: 0, total: 1 };
}

const documents: EvalDocument[] = [];
const want = (name: string) => !filter || name.includes(filter);
if (want("invoice")) documents.push(await invoice());
if (want("receipt")) documents.push(await receipt());
if (want("resume")) documents.push(await resume());
for (const pages of [12, 40, 120]) if (want(`bank-statement-${pages}`)) documents.push(await bankStatement(pages));
if (args.includes("--scan")) for (const doc of [...documents]) if (doc.pages <= 12) documents.push(await scanned(doc, work));

console.log(`engine: ${config.azureOpenAI!.deployment} (scans: ${config.azureOpenAI!.scanDeployment ?? "the same"}), over ${config.wholePages} pages read ${config.chunkPages} at a time\n`);
for (const doc of documents) {
  if (flag("--save")) writeFileSync(`${flag("--save")}/${doc.name}.pdf`, doc.file);
  const preset = getPreset(doc.preset)!;
  const started = Date.now();
  try {
    const read = await readDocument(
      { db: undefined as never, engine, config: { ...defaults, engineConcurrency: config.engineConcurrency, chunkPages: config.chunkPages, wholePages: config.wholePages } },
      { file: doc.file, mediaType: "application/pdf", outputSchema: withSources(preset.schema), instructions: preset.instructions, pages: doc.pages },
    );
    const wrong: string[] = [];
    const { right, total } = score(doc.expected, read.data, "", wrong);
    const seconds = (Date.now() - started) / 1000;
    // Azure list prices per million tokens (input, output), December 2026. A scan is read by the scan deployment when one is set.
    const prices: Record<string, [number, number]> = { "gpt-4.1-mini": [0.4, 1.6], "gpt-5.4-mini": [0.825, 4.95] };
    const model = (doc.name.endsWith("-scanned") && config.azureOpenAI!.scanDeployment) || config.azureOpenAI!.deployment;
    const [inPrice, outPrice] = prices[model] ?? [0, 0];
    const cost = (read.usage.inputTokens * inPrice + read.usage.outputTokens * outPrice) / 1e6;
    console.log(
      `${doc.name}: ${right}/${total} values right (${((right / total) * 100).toFixed(2)}%) | ${doc.pages} pages in ${seconds.toFixed(0)}s | ` +
        `${read.usage.inputTokens} in + ${read.usage.outputTokens} out tokens = $${cost.toFixed(4)} ($${(cost / doc.pages).toFixed(4)} a page) | ` +
        `warnings: ${JSON.stringify((preset.check?.(read.data) ?? []).map((w) => w.code))} | sources: ${read.sources.length}`,
    );
    for (const line of wrong.slice(0, 6)) console.log(`   ${line}`);
    if (wrong.length > 6) console.log(`   ... and ${wrong.length - 6} more`);
  } catch (err) {
    console.log(`${doc.name}: FAILED after ${((Date.now() - started) / 1000).toFixed(0)}s: ${err instanceof Error ? err.message : err}`);
  }
}
