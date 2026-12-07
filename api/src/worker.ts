import { processNext, toExtraction, type ExtractDeps } from "./extract";
import { deliverDueWebhooks } from "./webhooks";

/** How many queued documents are read at the same time. Their pieces share the engine's concurrency limit. */
const JOBS_AT_ONCE = 3;
const IDLE_MS = 2_000;

/**
 * Reads queued documents and sends callbacks, for as long as the service runs. Work is taken from
 * the database, so it survives a restart and several copies of the service can share it.
 */
export function startWorker(deps: ExtractDeps, log: (message: string, err?: unknown) => void = () => undefined) {
  let stopped = false;
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const loadForWebhook = async (extractionId: string) => {
    const res = await deps.db.query(
      "select id, status, preset, pages, pages_processed, data, sources, warnings, error from extractions where id = $1",
      [extractionId],
    );
    return res.rows[0] ? toExtraction(res.rows[0]) : null;
  };

  async function jobs() {
    while (!stopped) {
      try {
        if (await processNext(deps)) continue; // something was read; look for more right away
      } catch (err) {
        log("A queued extraction failed unexpectedly", err);
      }
      await sleep(IDLE_MS);
    }
  }

  async function webhooks() {
    while (!stopped) {
      try {
        if ((await deliverDueWebhooks(deps.db, loadForWebhook, { allowPrivate: deps.config.webhookAllowPrivate })) > 0) continue;
      } catch (err) {
        log("Sending callbacks failed unexpectedly", err);
      }
      await sleep(IDLE_MS);
    }
  }

  const running = [...Array.from({ length: JOBS_AT_ONCE }, jobs), webhooks()];
  return {
    async stop() {
      stopped = true;
      await Promise.all(running);
    },
  };
}
