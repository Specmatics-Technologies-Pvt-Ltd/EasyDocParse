# Run it yourself

## The API alone

This is enough to read documents with your own API keys.

Requirements: Node 20.11 or later and Postgres.

```bash
git clone --recurse-submodules https://github.com/Specmatics-Technologies-Pvt-Ltd/EasyDocParse.git
cd EasyDocParse
npm install
cp .env.example .env
createdb easydocparse
npm start
npm run create-key -w @easydocparse/api -- you@example.com
```

If you cloned without `--recurse-submodules`, run `git submodule update --init`.

The database tables are created when the API starts. `ENGINE=fake` needs no model and returns empty
fields, which is enough to check that requests, keys and usage counting work.

## Settings

Set these in `.env` or in the environment. Real environment variables win over `.env`.

| Setting | Default | Meaning |
|---|---|---|
| `DATABASE_URL` | None; required | Postgres connection address |
| `PORT` | `8080` | Port the API listens on |
| `ENGINE` | `fake` | `azure-openai`, `anthropic`, `bedrock` or `fake` |
| `ENGINE_CONCURRENCY` | `8` | Pieces the model reads at once, across all requests |
| `WHOLE_PAGES` | `3` | A PDF of up to this many pages is read in one call |
| `CHUNK_PAGES` | `1` | A longer PDF is cut into parts of this many pages |
| `WEBHOOK_ALLOW_PRIVATE` | `false` | Lets callbacks reach `http` and private addresses. Ignored when `NODE_ENV=production` |

### Azure OpenAI

This is what the hosted service runs, and what the accuracy figures were measured with.

| Setting | Meaning |
|---|---|
| `AZURE_OPENAI_ENDPOINT` | `https://<resource>.openai.azure.com` |
| `AZURE_OPENAI_API_KEY` | The resource's key |
| `AZURE_OPENAI_DEPLOYMENT` | The name of your model deployment |
| `AZURE_OPENAI_SCAN_DEPLOYMENT` | Optional: another deployment for pictures and scanned PDFs |

### Anthropic and Amazon Bedrock

| Setting | Meaning |
|---|---|
| `EXTRACT_MODEL` | The model name |
| `ANTHROPIC_API_KEY` | Needed when `ENGINE=anthropic` |
| `AWS_REGION` | Needed when `ENGINE=bedrock`; uses the standard AWS credential chain |

These two engines are in the code but were not part of the published accuracy run.

To try an Azure OpenAI deployment on one file, run `npx tsx scripts/try-engine.ts <file> <preset> [deployment]` in `api`.

## The website, playground and dashboard

The website in `web` signs people in through the SpecCore platform service, which is in the
`speccore` submodule. Run that service as its README describes, pointed at the same database as the
API, then:

```bash
cd web
npm install
cp .env.example .env.local
npm run dev
```

| Setting | Meaning |
|---|---|
| `EASYDOCPARSE_API_URL` | Where the playground sends documents |
| `PLATFORM_API_URL` | The SpecCore platform service |
| `SITE_URL` | This site's own address |
| `PUBLIC_API_URL` | The API address shown in the dashboard's quickstart |
| `RESEND_API_KEY`, `CONTACT_FROM`, `CONTACT_TO` | Optional: sends the contact form. Without them the form asks people to email |

## In production

- **Put a gateway in front of the API.** The playground passes the signed-in person's session to
  the API inside your network. From outside, only API keys should get through. SpecCore's Kong
  configuration in `speccore/gateway` does this.
- **Containers.** `api/Dockerfile` builds from the repository root (`docker build -f api/Dockerfile .`); `web/Dockerfile` builds from `web`.
- **Background work** is read by a worker inside the API process. It is taken from Postgres with a
  hold, so it survives a restart.
- **Uploaded files** of background extractions are stored in Postgres until the reading finishes,
  then deleted. Results are kept for 7 days.
- **Use `https`** in front of everything, and keep `WEBHOOK_ALLOW_PRIVATE` off.

## Tests

```bash
npm test          # needs a local Postgres; creates easydocparse_test
npm run typecheck
```
