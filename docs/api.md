# API reference

Base address of the hosted service: `https://api.easydocparse.com`. When you run it yourself, use
your own address.

## Authentication

Send your API key on every `/v1` request:

```
Authorization: Bearer edp_live_...
```

Keys are created in the dashboard, or with `npm run create-key -w @easydocparse/api -- you@example.com`
on your own installation; add a plan name after the email to set the plan. A missing, wrong or revoked key gets `401 unauthorized`.

## Endpoints

| Method and path | Purpose |
|---|---|
| `POST /v1/extract` | Read a document |
| `GET /v1/extractions/:id` | Fetch a result, or the progress of one still being read |
| `GET /v1/webhook-secret` | The secret your callbacks are signed with |
| `POST /v1/webhook-secret/rotate` | Replace that secret |
| `GET /health` | Service check; no key needed |
| `GET /` | A short description of the API; no key needed |

## POST /v1/extract

Send `multipart/form-data`.

| Field | Required | Meaning |
|---|---|---|
| `file` | Yes | The document: PDF, PNG, JPEG or WebP |
| `schema` | Yes | A preset name, a short form or a JSON Schema. See [Schemas](schemas.md) |
| `async` | No | `true` to read in the background. Needed over 20 pages |
| `webhook_url` | No | An `https` address to call when a background reading finishes. Only with `async=true` |

```bash
curl https://api.easydocparse.com/v1/extract \
  -H "Authorization: Bearer edp_live_..." \
  -F file=@statement.pdf \
  -F 'schema={"account_number": "string", "closing_balance": "number"}'
```

### The reply

Without `async`, the reply is `200` with the finished extraction. With `async=true`, the reply is
`202` with `status: "processing"` and a `Location` header pointing at `/v1/extractions/:id`.

| Field | Meaning |
|---|---|
| `id` | The extraction's identifier, starting `ext_` |
| `status` | `processing`, `completed` or `failed` |
| `preset` | The preset and its version, such as `invoice@1`; `null` for your own schema |
| `pages` | Pages in the document. This is what counts against your plan |
| `pages_processed` | Pages read so far. Equals `pages` once completed |
| `data` | The values, in the shape of your schema. A value not in the document is `null` |
| `sources` | For each field path, the `page` and the `text` it was read from |
| `warnings` | Doubts raised by a preset's checks: `code`, `message` and `fields` |
| `error` | Only when `status` is `failed`: `code` and `message` |

## GET /v1/extractions/:id

Returns the same shape as above. Poll it while `status` is `processing`; `pages_processed` shows how
far the reading has got. Results are kept for 7 days, after which the reply is `410 expired`. You
can only fetch extractions made with your own account.

## Limits

These are the defaults in `api/src/config.ts`.

| Limit | Value |
|---|---|
| File size | 50 MB |
| Pages in one document | 500 |
| Pages read while you wait | 20; longer documents need `async=true` |
| Time a waiting request is held | 165 seconds |
| How long results are kept | 7 days |

## Plans and usage

Usage is counted in pages. A failed extraction is not counted.

| Plan | Pages a month | Daily limit | Beyond the included pages |
|---|---|---|---|
| `free` | 100 | 25 | Refused |
| `pro` | 1,000 | None | Allowed, up to 5 times the included pages |
| `scale` | 6,000 | None | Allowed, up to 5 times the included pages |

Prices for the hosted service are on [easydocparse.com/pricing](https://easydocparse.com/pricing).

## Errors

Every error has the same shape:

```json
{ "error": { "code": "unknown_preset", "message": "Unknown preset \"invoce\". Available presets: ..." } }
```

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | Not `multipart/form-data`, or `webhook_url` sent without `async=true` |
| 400 | `missing_file` | No `file` field |
| 400 | `missing_schema` | No `schema` field |
| 400 | `empty_file` | The file has no content |
| 400 | `unsupported_file` | Not a PDF, PNG, JPEG or WebP |
| 400 | `password_protected` | The PDF needs a password |
| 400 | `unreadable_file` | The PDF is damaged |
| 400 | `unknown_preset` | No preset with that name |
| 400 | `invalid_schema` | The schema is not valid; the message says where |
| 400 | `invalid_webhook_url` | Not a public `https` address |
| 401 | `unauthorized` | Missing, wrong or revoked key |
| 404 | `not_found` | No such extraction or endpoint |
| 410 | `expired` | The result is older than 7 days |
| 413 | `file_too_large` | Over 50 MB |
| 413 | `too_many_pages` | Over 500 pages |
| 413 | `use_async` | Over 20 pages without `async=true` |
| 422 | `engine_refused` | The model declined to read this document |
| 422 | `output_too_long` | The extracted data is too long for one request |
| 422 | `engine_error` | The model rejected the request or returned unusable data |
| 429 | `quota_exceeded` | The month's pages are used up |
| 429 | `daily_quota_exceeded` | The day's pages are used up |
| 429 | `overage_cap_reached` | The ceiling on extra pages is reached |
| 502 | `extraction_failed` | The reply did not fit the schema. Not counted |
| 503 | `engine_busy` | The model is rate limited. Try again shortly |
| 503 | `engine_unavailable` | The model cannot be reached. Try again shortly |
| 504 | `timeout` | Reading took too long. Send it with `async=true`. Not counted |

A background extraction that fails has `status: "failed"` and carries one of these codes in `error`.
