import { createHmac, randomBytes } from "node:crypto";
import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import { ApiError, newId, type Db } from "@speccore/core";

/**
 * Callbacks to the customer's server when a background extraction finishes.
 *
 * Each callback is a POST of JSON, signed so the receiver can check it came from us:
 *   EasyDocParse-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<body>" with the account's secret>
 */

/** Waits before each new try after a failed delivery, in seconds. The first try is immediate. */
const RETRY_AFTER_SECONDS = [60, 300, 1800, 7200, 21600];
const TIMEOUT_MS = 10_000;

// Addresses a callback may never reach: this machine, private networks and cloud metadata services.
const blocked = new net.BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3],
] as Array<[string, number]>) {
  blocked.addSubnet(address, prefix, "ipv4");
}
for (const [address, prefix] of [["::", 127], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]] as Array<[string, number]>) {
  blocked.addSubnet(address, prefix, "ipv6");
}

export function isBlockedAddress(address: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  const plain = mapped ? mapped[1]! : address;
  const family = net.isIP(plain);
  if (family === 0) return true;
  return blocked.check(plain, family === 4 ? "ipv4" : "ipv6");
}

/** Checks a webhook_url when it is submitted. Where its name points is checked again at delivery time. */
export function checkWebhookUrl(input: string, allowPrivate: boolean): string {
  const invalid = (message: string) => new ApiError(400, "invalid_webhook_url", message);
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw invalid("`webhook_url` must be a full address such as https://example.com/hooks/easydocparse.");
  }
  if (input.length > 2000) throw invalid("`webhook_url` is too long.");
  if (url.username || url.password) throw invalid("`webhook_url` must not contain a user name or password.");
  if (allowPrivate) {
    if (url.protocol !== "https:" && url.protocol !== "http:") throw invalid("`webhook_url` must start with https://.");
    return url.toString();
  }
  if (url.protocol !== "https:") throw invalid("`webhook_url` must start with https://.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal") || (net.isIP(host) !== 0 && isBlockedAddress(host))) {
    throw invalid("`webhook_url` must be a public address.");
  }
  return url.toString();
}

/** The account's signing secret, made the first time it is asked for. */
export async function webhookSecret(db: Db, accountId: string): Promise<string> {
  await db.query("insert into webhook_secrets (account_id, secret) values ($1, $2) on conflict (account_id) do nothing", [
    accountId,
    `whsec_${randomBytes(24).toString("base64url")}`,
  ]);
  const res = await db.query("select secret from webhook_secrets where account_id = $1", [accountId]);
  return res.rows[0].secret as string;
}

/** Replaces the account's signing secret. Callbacks sent from now on are signed with the new one. */
export async function rotateWebhookSecret(db: Db, accountId: string): Promise<string> {
  const secret = `whsec_${randomBytes(24).toString("base64url")}`;
  await db.query(
    "insert into webhook_secrets (account_id, secret) values ($1, $2) on conflict (account_id) do update set secret = excluded.secret, created_at = now()",
    [accountId, secret],
  );
  return secret;
}

export function sign(secret: string, timestamp: number, body: string): string {
  return `t=${timestamp},v1=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;
}

export async function queueWebhook(
  db: Db,
  hook: { extractionId: string; accountId: string; url: string; event: "extraction.completed" | "extraction.failed" },
): Promise<void> {
  await db.query("insert into webhook_deliveries (id, extraction_id, account_id, url, event) values ($1, $2, $3, $4, $5)", [
    newId("evt"),
    hook.extractionId,
    hook.accountId,
    hook.url,
    hook.event,
  ]);
}

/** POSTs the body and resolves with the status code. Refuses to connect to a blocked address, whatever the name resolves to. */
function post(url: URL, headers: Record<string, string>, body: string, allowPrivate: boolean): Promise<number> {
  return new Promise((resolve, reject) => {
    const host = url.hostname.replace(/^\[|\]$/g, "");
    if (!allowPrivate && net.isIP(host) !== 0 && isBlockedAddress(host)) return reject(new Error("The address is not public."));
    // The check sits inside the connection's own name lookup, so the address checked is the address used.
    const lookup: net.LookupFunction = (hostname, options, callback) => {
      dnsLookup(hostname, { ...(options as object), all: true }, (err, addresses) => {
        if (err) return callback(err, "", 4);
        const list = addresses as unknown as Array<{ address: string; family: number }>;
        if (!allowPrivate && list.some((entry) => isBlockedAddress(entry.address))) {
          return callback(new Error("The address is not public."), "", 4);
        }
        if ((options as { all?: boolean }).all) return (callback as unknown as (e: null, a: typeof list) => void)(null, list);
        callback(null, list[0]!.address, list[0]!.family);
      });
    };
    const request = (url.protocol === "https:" ? https : http).request(
      url,
      { method: "POST", headers: { ...headers, "content-length": Buffer.byteLength(body).toString() }, lookup, timeout: TIMEOUT_MS },
      (response) => {
        response.resume(); // the reply's content is not needed
        response.on("end", () => resolve(response.statusCode ?? 0));
      },
    );
    request.on("timeout", () => request.destroy(new Error(`No reply within ${TIMEOUT_MS / 1000} seconds.`)));
    request.on("error", reject);
    request.end(body);
  });
}

/**
 * Sends the callbacks that are due. A reply in the 200s counts as delivered; anything else is
 * tried again later, six times in all over about nine hours. Redirects are not followed.
 */
export async function deliverDueWebhooks(
  db: Db,
  load: (extractionId: string) => Promise<unknown>,
  options: { allowPrivate?: boolean; limit?: number } = {},
): Promise<number> {
  const due = await db.query(
    `update webhook_deliveries set next_attempt_at = now() + interval '5 minutes', attempts = attempts + 1
      where id in (
        select id from webhook_deliveries where next_attempt_at <= now()
         order by next_attempt_at limit $1 for update skip locked)
      returning id, extraction_id, account_id, url, event, attempts, created_at`,
    [options.limit ?? 10],
  );
  await Promise.all(
    due.rows.map(async (row) => {
      let status: number | null = null;
      let error: string | null = null;
      try {
        const body = JSON.stringify({ id: row.id, type: row.event, created_at: new Date(row.created_at).toISOString(), data: await load(row.extraction_id) });
        const secret = await webhookSecret(db, row.account_id);
        status = await post(
          new URL(row.url),
          {
            "content-type": "application/json",
            "user-agent": "EasyDocParse-Webhooks/1",
            "easydocparse-event": row.event,
            "easydocparse-delivery": row.id,
            "easydocparse-signature": sign(secret, Math.floor(Date.now() / 1000), body),
          },
          body,
          options.allowPrivate ?? false,
        );
        if (status < 200 || status >= 300) error = `The server replied ${status}.`;
      } catch (err) {
        error = err instanceof Error ? err.message : String(err);
      }
      const retryIn = RETRY_AFTER_SECONDS[row.attempts - 1];
      await db.query(
        `update webhook_deliveries set last_status = $2, last_error = $3,
                delivered_at = case when $3::text is null then now() end,
                next_attempt_at = case when $3::text is null or $4::int is null then null else now() + make_interval(secs => $4::int) end
          where id = $1`,
        [row.id, status, error, error ? (retryIn ?? null) : null],
      );
    }),
  );
  return due.rowCount ?? 0;
}
