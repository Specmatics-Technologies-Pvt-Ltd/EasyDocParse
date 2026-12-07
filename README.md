# EasyDocParse

An API that turns documents into structured data. Send a PDF or a picture and say which fields you
want, as a preset name or your own schema; get JSON back, with the place in the document each value
came from.

Hosted at [easydocparse.com](https://easydocparse.com). This repository is the whole product: you
can run it yourself.

```bash
curl https://api.easydocparse.com/v1/extract \
  -H "Authorization: Bearer edp_live_..." \
  -F file=@invoice.pdf \
  -F schema=invoice
```

Presets: invoice, receipt, bank_statement, resume, id_document, contract, payslip, bill_of_lading.

## What is in this repository

```
api        The extraction API (Fastify, Postgres)
web        The website, docs, playground and customer dashboard (Next.js)
postman    A Postman collection covering every endpoint
speccore   Git submodule: SpecCore, the shared platform this product is built on
```

Accounts, sign-in, API keys, plans and usage metering come from
[SpecCore](https://github.com/Specmatics-Technologies-Pvt-Ltd/SpecCore). The API uses its core
package as a library and shares a database with the SpecCore platform service.

## How a document is read

The API reads documents through one interface, `ExtractionEngine`, chosen with `ENGINE`:
`azure-openai` (what the hosted service runs), `anthropic`, `bedrock`, or `fake` (no model).

- **Short documents** (three pages or fewer) are read in one call.
- **Long documents** are read as an overview first (the first and last pages together, for the values
  that describe the whole document), then page by page, side by side, and joined in page order.
- **While the caller waits** up to 20 pages. Longer ones are sent with `async=true`: the file is
  stored, a worker in the same service reads it, and the caller polls `GET /v1/extractions/:id` or
  is called at their `webhook_url`. Work is taken from Postgres, so it survives a restart.
- **Callbacks** are signed with the account's secret (`GET /v1/webhook-secret`), retried six times
  over about nine hours, and never sent to private addresses.
- **Scans and pictures** can go to a second deployment (`AZURE_OPENAI_SCAN_DEPLOYMENT`) when another
  model reads those better.
- **The website's playground** sends documents as the signed-in customer: the site passes their
  session to the API, and the pages count against their plan. Put a gateway in front of the API that
  lets only API keys in from outside, as SpecCore's gateway configuration does.

## Run it locally

Requirements: Node 20.11 or later and Postgres.

```bash
git clone --recurse-submodules https://github.com/Specmatics-Technologies-Pvt-Ltd/EasyDocParse.git
cd EasyDocParse
npm install
cp .env.example .env        # then edit it; ENGINE=fake needs no model
createdb easydocparse
npm start                   # API on the PORT in .env
npm run create-key -w @easydocparse/api    # prints an API key for local use
```

The website needs the SpecCore platform service for sign-in; see `speccore/README.md`. Point both
at the same database.

```bash
cd web && npm install && cp .env.example .env.local && npm run dev
```

## Tests and accuracy

```bash
npm test          # needs a local Postgres; creates easydocparse_test
npm run typecheck
```

`npx tsx eval/run.ts` (in `api`) builds test documents with known answers, runs them through the
real engine and reports how many values came back right, the time and the token cost. Each run calls
the model and costs a little money. Run it before changing the prompt, the model or how documents
are split.

## Licence

GNU Affero General Public License v3.0. See `LICENSE`.
