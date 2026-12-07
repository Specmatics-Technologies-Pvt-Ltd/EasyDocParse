import { createDb, mailerFromEnv, migrate, registerProduct } from "@speccore/core";
import { loadConfig, productDefinition } from "./config";
import { AzureOpenAIEngine } from "./engine/azure-openai";
import { ClaudeEngine } from "./engine/claude";
import { FakeEngine } from "./engine/fake";
import { migrations } from "./migrations";
import { buildServer } from "./server";
import { startWorker } from "./worker";

const config = loadConfig();
const db = createDb(config.databaseUrl);
await migrate(db, migrations);
await registerProduct(db, productDefinition(config.plans));

const engine =
  config.engine === "fake"
    ? new FakeEngine()
    : config.engine === "azure-openai"
      ? new AzureOpenAIEngine(config.azureOpenAI!)
      : new ClaudeEngine({ provider: config.engine, model: config.model, awsRegion: config.awsRegion });

const mailer = mailerFromEnv(process.env, (line) => console.log(line));
const deps = { db, engine, config, mailer };
const app = await buildServer(deps, { logger: true });
await app.listen({ port: config.port, host: "0.0.0.0" });
const worker = startWorker(deps, (message, err) => app.log.error({ err }, message));
process.once("SIGTERM", () => {
  // Stop taking work; a document being read is released by its hold and picked up after a restart.
  void Promise.race([worker.stop(), new Promise((resolve) => setTimeout(resolve, 5_000))]).then(() => app.close()).then(() => process.exit(0));
});
if (config.engine === "fake") {
  app.log.warn("ENGINE=fake: no model is called and every field comes back null. Set ENGINE=azure-openai, anthropic or bedrock for real extraction.");
}
