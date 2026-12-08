<p align="center">
  <img src="docs/logo.svg" width="72" height="72" alt="EasyDocParse">
</p>

<h1 align="center">EasyDocParse</h1>

<p align="center">
  An open-source API that turns documents into structured data.<br>
  Send a PDF or a picture and the fields you want. Get JSON back, with the place each value came from.
</p>

<p align="center">
  <a href="https://easydocparse.com">Website</a> ·
  <a href="https://easydocparse.com/docs">Hosted docs</a> ·
  <a href="docs/api.md">API reference</a> ·
  <a href="docs/self-hosting.md">Run it yourself</a> ·
  <a href="https://easydocparse.com/accuracy">Accuracy</a>
</p>

---

```bash
curl https://api.easydocparse.com/v1/extract \
  -H "Authorization: Bearer edp_live_..." \
  -F file=@invoice.pdf \
  -F schema=invoice
```

```jsonc
// The shape of a reply. The values here are made up for illustration.
{
  "id": "ext_...",
  "status": "completed",
  "preset": "invoice@1",
  "pages": 1,
  "pages_processed": 1,
  "data": {
    "invoice_number": "INV-1042",
    "invoice_date": "2026-11-03",
    "vendor": { "name": "Northwind Supplies", "tax_id": null },
    "line_items": [{ "description": "Paper, A4", "quantity": 10, "unit_price": 4.5, "amount": 45 }],
    "subtotal": 45,
    "tax": 8.1,
    "total": 53.1
  },
  "sources": {
    "invoice_number": { "page": 1, "text": "Invoice No. INV-1042" },
    "total": { "page": 1, "text": "Total due 53.10" }
  },
  "warnings": []
}
```

## What it does

- **Your fields or ours.** Send a preset name, a short description of the fields you want
  (`{"total": "number"}`), or a full JSON Schema. See [Schemas](docs/schemas.md).
- **Eight presets** with reading rules for each kind of document: invoice, receipt, bank statement,
  resume, ID document, contract, payslip and bill of lading. See [Presets](docs/presets.md).
- **Nothing invented.** A value the document does not show comes back as `null`.
- **Sources.** Each value comes with the page and the text it was read from, so a person can check it.
- **Warnings.** Presets check their own sums, for example line items against the subtotal, and say
  so when they disagree. A warning never changes the data.
- **Long documents.** Up to 500 pages. Over 20 pages the document is read in the background, and you
  poll for the result or receive a signed callback. See [Callbacks](docs/webhooks.md).
- **PDFs, scans and pictures.** PDF, PNG, JPEG and WebP, up to 50 MB.
- **Any model provider.** Reading sits behind one interface. Azure OpenAI, Anthropic and Amazon
  Bedrock are included. See [Architecture](docs/architecture.md).

## Documentation

| Page | What it covers |
|---|---|
| [API reference](docs/api.md) | Every endpoint, field, limit and error code |
| [Schemas](docs/schemas.md) | Presets, the short form and JSON Schema |
| [Presets](docs/presets.md) | The fields of each preset, generated from the code |
| [Callbacks](docs/webhooks.md) | Background reading, signatures and retries |
| [Run it yourself](docs/self-hosting.md) | Set-up, settings and model providers |
| [Architecture](docs/architecture.md) | How a document is read, and where the code lives |
| [Accuracy](docs/accuracy.md) | What was measured, how, and what was not |

There is also a [Postman collection](postman/EasyDocParse.postman_collection.json) covering every
endpoint.

## Use the hosted service

Sign up at [easydocparse.com](https://easydocparse.com), create an API key in the dashboard and send
a document. The free plan includes 100 pages a month. You can also try a document in the browser
from the playground, without writing code.

## Run it yourself

Requirements: Node 20.11 or later and Postgres.

```bash
git clone --recurse-submodules https://github.com/Specmatics-Technologies-Pvt-Ltd/EasyDocParse.git
cd EasyDocParse
npm install
cp .env.example .env        # ENGINE=fake needs no model and returns empty fields
createdb easydocparse
npm start                   # the API, on the PORT in .env
npm run create-key -w @easydocparse/api -- you@example.com    # prints an API key
```

```bash
curl http://localhost:8080/v1/extract \
  -H "Authorization: Bearer <the key printed above>" \
  -F file=@api/samples/sample-invoice.pdf \
  -F schema=invoice
```

To read real documents, set a model provider in `.env`. [Run it yourself](docs/self-hosting.md)
lists every setting, and explains how to run the website and dashboard as well.

## What is in this repository

```
api        The extraction API (Fastify, Postgres)
web        The website, docs, playground and customer dashboard (Next.js)
postman    A Postman collection covering every endpoint
docs       The pages linked above
speccore   Git submodule: SpecCore, the shared platform this product is built on
```

Accounts, sign-in, API keys, plans and usage metering come from
[SpecCore](https://github.com/Specmatics-Technologies-Pvt-Ltd/SpecCore), which is open source under
Apache 2.0.

## Accuracy

We measure accuracy on documents built with known answers, and publish the misses as well as the
hits. In the run of 7 December 2026, 28,428 values were checked. [Accuracy](docs/accuracy.md) has
the full table, the method and the limits of the test.

## Tests

```bash
npm test          # needs a local Postgres; creates easydocparse_test
npm run typecheck
```

## Contributing

Bug reports, preset improvements and new model providers are welcome. Read
[CONTRIBUTING.md](CONTRIBUTING.md) first. To report a security problem, follow
[SECURITY.md](SECURITY.md) and do not open a public issue.

## Licence

GNU Affero General Public License v3.0. See [LICENSE](LICENSE). In short: you may use, change and
run this code, and if you offer a changed version to others over a network you must publish your
changes under the same licence. This summary is not legal advice.

Built by [Specmatics Technologies](https://specmatics.ai).
