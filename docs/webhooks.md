# Background reading and callbacks

Documents over 20 pages are read in the background. You can also ask for this on any document.

## Send the document

```bash
curl https://api.easydocparse.com/v1/extract \
  -H "Authorization: Bearer edp_live_..." \
  -F file=@statement.pdf \
  -F schema=bank_statement \
  -F async=true \
  -F webhook_url=https://example.com/hooks/easydocparse
```

The reply is `202` with `status: "processing"` and the extraction's `id`. Then either poll or wait
for the callback. `webhook_url` is optional.

## Poll

```bash
curl https://api.easydocparse.com/v1/extractions/ext_... \
  -H "Authorization: Bearer edp_live_..."
```

`pages_processed` shows progress. Stop when `status` is `completed` or `failed`.

## The callback

When the reading finishes, a `POST` with a JSON body is sent to your `webhook_url`.

```jsonc
{
  "id": "...",                       // this delivery; the same across retries
  "type": "extraction.completed",    // or "extraction.failed"
  "created_at": "2026-12-08T05:00:00.000Z",
  "data": { /* the extraction, as GET /v1/extractions/:id returns it */ }
}
```

| Header | Value |
|---|---|
| `EasyDocParse-Event` | `extraction.completed` or `extraction.failed` |
| `EasyDocParse-Delivery` | The delivery's identifier. Use it to ignore repeats |
| `EasyDocParse-Signature` | `t=<unix seconds>,v1=<signature>` |

Reply with any `2xx` status within 10 seconds. Anything else counts as a failure.

## Check the signature

The signature is the HMAC-SHA256, in hex, of `<t>.<body>` using your account's secret, where `body`
is the raw request body exactly as received. Fetch the secret once and store it:

```bash
curl https://api.easydocparse.com/v1/webhook-secret -H "Authorization: Bearer edp_live_..."
```

```js
import { createHmac, timingSafeEqual } from "node:crypto";

export function isFromEasyDocParse(rawBody, header, secret, maxAgeSeconds = 300) {
  const parts = Object.fromEntries(header.split(",").map((part) => part.split("=")));
  if (!parts.t || !parts.v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(parts.t)) > maxAgeSeconds) return false;
  const expected = createHmac("sha256", secret).update(`${parts.t}.${rawBody}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
```

Check against the raw body, before any JSON parsing. `POST /v1/webhook-secret/rotate` replaces the
secret; callbacks sent after that are signed with the new one.

## Retries

A failed delivery is tried again after 1 minute, 5 minutes, 30 minutes, 2 hours and 6 hours: six
tries in all, over about nine hours. After that it is given up. The result stays available from
`GET /v1/extractions/:id` for 7 days either way.

## Addresses that are refused

`webhook_url` must start with `https://`, must not contain a user name or password, and must point
at a public address. Private networks, this machine and cloud metadata addresses are refused, both
when you submit the address and again when the callback is sent.
