// Runs one document through the Azure OpenAI engine and prints a summary. For trying models by hand.
//   npx tsx scripts/try-engine.ts <file> <preset> [deployment]
import { readFileSync } from "node:fs";
import { loadConfig } from "../src/config";
import { AzureOpenAIEngine } from "../src/engine/azure-openai";
import { detectMediaType } from "../src/extract";
import { getPreset } from "../src/presets/index";
import { withSources } from "../src/schema";

const [file, presetName, deployment] = process.argv.slice(2);
process.env.ENGINE = "azure-openai";
if (deployment) process.env.AZURE_OPENAI_DEPLOYMENT = deployment;
const config = loadConfig();
const preset = getPreset(presetName!)!;
const buf = readFileSync(file!);
const engine = new AzureOpenAIEngine(config.azureOpenAI!);
const started = Date.now();
const { output, usage } = await engine.extract({ file: buf, mediaType: detectMediaType(buf)!, schema: withSources(preset.schema), instructions: preset.instructions });
const out = output as any;
const { line_items: lines, ...rest } = out.data;
console.log(JSON.stringify(rest));
if (lines) console.log("line_items:", lines.length, "first:", JSON.stringify(lines[0]), "last:", JSON.stringify(lines.at(-1)), "sum:", lines.reduce((s: number, l: any) => s + (l.amount ?? 0), 0).toFixed(2));
console.log("sources:", out.sources.length, "pages cited:", [...new Set(out.sources.map((s: any) => s.page))].join(","), "| warnings:", JSON.stringify(preset.check?.(out.data) ?? []), "| seconds:", ((Date.now() - started) / 1000).toFixed(1), "| usage:", JSON.stringify(usage ?? null));
