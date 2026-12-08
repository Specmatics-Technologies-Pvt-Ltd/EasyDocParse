# Architecture

## The parts

```mermaid
flowchart LR
  caller[Your code] -->|API key| gateway[Gateway]
  browser[Browser] --> web[Website and dashboard]
  web -->|signed-in session| api
  gateway --> api[Extraction API]
  api --> engine[Extraction engine]
  engine --> model[(Model provider)]
  api --> db[(Postgres)]
  web --> platform[SpecCore platform service]
  platform --> db
  api -->|signed callback| hook[Your server]
```

- **Extraction API** (`api`): a Fastify service. It checks the key, the file, the schema and the
  plan, reads the document, stores the result and counts the pages.
- **Website** (`web`): a Next.js site with the public pages, docs, playground and dashboard.
- **SpecCore** (`speccore`, a git submodule): accounts, sign-in, API keys, plans and usage. The API
  uses its core package as a library and shares one database with its platform service.
- **Postgres**: accounts, usage, results, the queue of background work and the callbacks to send.

## How a document is read

```mermaid
flowchart TD
  start[File and schema] --> check[Check type, size, pages, schema and plan]
  check --> short{Three pages or fewer?}
  short -->|Yes| one[Read in one call]
  short -->|No| overview[Read the first and last pages together]
  overview --> parts[Read each page, several at once, with the overview as context]
  parts --> join[Join the parts in page order]
  one --> fit[Check the reply against the schema]
  join --> fit
  fit --> checks[Run the preset's own checks]
  checks --> done[Store the result and count the pages]
```

1. **Checks first.** The file type is taken from the file's own content. A password-protected or
   damaged PDF, an unknown preset, a bad schema or a used-up plan is refused before any model call.
2. **Short documents**, three pages or fewer, are read in one call.
3. **Long documents** are read in two steps. The first and last pages are read together for the
   values that describe the whole document, such as an account holder or a closing balance. Then
   each page is read on its own, several at a time, with those values as context. The parts are
   joined in page order.
4. **The reply is held to the schema.** The model is asked for structured output matching the
   schema, and the reply is checked again on arrival. A reply that does not fit is an error and is
   not counted against the plan.
5. **Preset checks** compare numbers that should agree and add warnings. They never alter data.
6. **Busy or unreachable model**: the call is tried again after 2, 5, 15 and 30 seconds.

A PDF whose pages hold no text of their own is treated as a scan. Scans and pictures can be sent to
a second model deployment when one is set.

## While you wait, or in the background

Up to 20 pages are read while the caller waits, for at most 165 seconds. Longer documents are sent
with `async=true`: the file is stored in Postgres, the caller gets an identifier at once, and a
worker inside the API process reads the document. The worker takes a job by placing a timed hold on
its row, so a job whose process stops is picked up again. Progress is written after each part, which
is what `pages_processed` shows.

When the reading finishes the uploaded file is deleted, and a callback is queued if one was asked
for. Callbacks have their own table and their own retry schedule; see [Callbacks](webhooks.md).

## The engine interface

Everything that touches a model sits behind one interface in `api/src/engine/types.ts`:

```ts
export interface ExtractionEngine {
  extract(request: EngineRequest): Promise<EngineResult>;
}
```

A request carries the file, its type, the strict schema, the preset's instructions and, for part of
a long document, which pages it is. To add a provider, write one class with this method, map the
provider's failures to the `EngineError` codes, and select it in `api/src/main.ts`.

| Engine | File |
|---|---|
| Azure OpenAI | `api/src/engine/azure-openai.ts` |
| Anthropic and Amazon Bedrock | `api/src/engine/claude.ts` |
| Fake, for development and tests | `api/src/engine/fake.ts` |

## Where the code lives

| File | What it does |
|---|---|
| `api/src/server.ts` | Routes, authentication and error replies |
| `api/src/extract.ts` | Checks, reading, joining parts, storing, the background path |
| `api/src/pages.ts` | Counting and cutting PDF pages, spotting scans |
| `api/src/schema.ts` | Turning the `schema` field into a strict JSON Schema |
| `api/src/presets/` | The eight presets: fields, instructions and checks |
| `api/src/engine/` | The engine interface, the providers and the prompt |
| `api/src/worker.ts` | The loop that reads background work and sends callbacks |
| `api/src/webhooks.ts` | Signing, sending and retrying callbacks; refused addresses |
| `api/src/config.ts` | Settings, limits and plans |
| `api/migrations/` | The database tables |
| `api/eval/` | The accuracy test |

## Safety decisions

- API keys are stored as hashes; a key is shown once.
- Callbacks go only to public `https` addresses. The address is checked when submitted and again at
  the moment of sending, so a name that later points inward is still refused.
- An extraction can be fetched only by the account that made it.
- The website never sees an API key for the playground. It passes the signed-in session to the API
  inside the private network, and the gateway keeps sessions out from the public side.
