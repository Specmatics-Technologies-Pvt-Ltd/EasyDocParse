import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plan, ProductDefinition } from "@speccore/core";

export interface Config {
  port: number;
  databaseUrl: string;
  engine: "azure-openai" | "anthropic" | "bedrock" | "fake";
  model: string;
  awsRegion?: string;
  azureOpenAI?: { endpoint: string; apiKey: string; deployment: string; scanDeployment?: string };
  maxFileBytes: number;
  /** The longest document accepted at all. */
  maxPages: number;
  /** The longest document read while the caller waits. Longer ones must be sent with async=true. */
  maxSyncPages: number;
  /** A PDF of up to this many pages is read in one go. */
  wholePages: number;
  /** A longer PDF is cut into parts of this many pages, read side by side and joined. */
  chunkPages: number;
  /** How many pieces the model reads at once, across all extractions. */
  engineConcurrency: number;
  /** How long a waiting caller is kept before being told to use async, in milliseconds. */
  syncTimeoutMs: number;
  /** Waits between tries when the model is busy or unreachable, in milliseconds. */
  retryDelaysMs: number[];
  /** Lets callbacks go to http and private addresses. Only for tests and local development. */
  webhookAllowPrivate: boolean;
  /** What each plan includes, in pages. */
  plans: Record<string, Plan>;
}

export const PRODUCT = "easydocparse";

/** Monthly prices in US cents. Limits come from `defaults.plans`. */
const prices: Record<string, number> = { free: 0, pro: 2000, scale: 9000 };

/** How this product describes itself to the shared platform. */
export function productDefinition(plans: Record<string, Plan>): ProductDefinition {
  return {
    id: PRODUCT,
    name: "EasyDocParse",
    unit: "pages",
    url: "https://easydocparse.com",
    keyPrefix: "edp",
    plans: Object.values(plans).map((plan) => ({ ...plan, priceCents: prices[plan.name] ?? 0, currency: "USD" })),
  };
}

export const defaults = {
  maxFileBytes: 50 * 1024 * 1024,
  maxPages: 500,
  maxSyncPages: 20,
  wholePages: 3,
  chunkPages: 1,
  engineConcurrency: 8,
  syncTimeoutMs: 165_000,
  retryDelaysMs: [2_000, 5_000, 15_000, 30_000],
  webhookAllowPrivate: false,
  plans: {
    free: { name: "free", included: 100, daily: 25, overage: false },
    pro: { name: "pro", included: 1000, overage: true, overageCapMultiple: 5 },
    scale: { name: "scale", included: 6000, overage: true, overageCapMultiple: 5 },
  } as Record<string, Plan>,
};

/** Loads KEY=value lines from .env in the working directory without overriding real environment variables. */
function loadDotEnv(path = ".env"): void {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (match && process.env[match[1]!] === undefined) process.env[match[1]!] = match[2]!;
  }
}

export function loadConfig(): Config {
  // The working directory first, then the repository root, so `npm run -w` works without exporting anything.
  loadDotEnv();
  loadDotEnv(fileURLToPath(new URL("../../.env", import.meta.url)));
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is not set. Copy .env.example to .env to get started.");
  const engine = process.env.ENGINE ?? "fake";
  if (engine !== "azure-openai" && engine !== "anthropic" && engine !== "bedrock" && engine !== "fake") {
    throw new Error(`ENGINE must be azure-openai, anthropic, bedrock or fake (got "${engine}").`);
  }
  const azure = {
    endpoint: process.env.AZURE_OPENAI_ENDPOINT ?? "",
    apiKey: process.env.AZURE_OPENAI_API_KEY ?? "",
    deployment: process.env.AZURE_OPENAI_DEPLOYMENT ?? "",
    scanDeployment: process.env.AZURE_OPENAI_SCAN_DEPLOYMENT || undefined,
  };
  if (engine === "azure-openai" && !(azure.endpoint && azure.apiKey && azure.deployment)) {
    throw new Error("ENGINE=azure-openai needs AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY and AZURE_OPENAI_DEPLOYMENT.");
  }
  return {
    port: Number(process.env.PORT ?? 8080),
    databaseUrl,
    engine,
    model: process.env.EXTRACT_MODEL ?? "claude-opus-5-5",
    awsRegion: process.env.AWS_REGION,
    azureOpenAI: engine === "azure-openai" ? azure : undefined,
    ...defaults,
    engineConcurrency: Number(process.env.ENGINE_CONCURRENCY ?? defaults.engineConcurrency),
    chunkPages: Number(process.env.CHUNK_PAGES ?? defaults.chunkPages),
    wholePages: Number(process.env.WHOLE_PAGES ?? defaults.wholePages),
    webhookAllowPrivate: process.env.WEBHOOK_ALLOW_PRIVATE === "true" && process.env.NODE_ENV !== "production",
  };
}
