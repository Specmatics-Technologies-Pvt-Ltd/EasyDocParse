# Contributing

Thank you for taking the time. This page says what helps most and how to get a change merged.

## What is most useful

- **A document that reads badly.** Open an issue with the preset or schema you used, what came back
  and what you expected. Do not attach documents holding real personal or financial data; blank out
  the private parts or rebuild a look-alike.
- **Preset improvements**: a missing field, a reading rule, a new check.
- **A new model provider** behind the engine interface. See [Architecture](docs/architecture.md).
- **Fixes to the docs**, in `docs` here or on the website in `web`.

For anything larger than a small fix, open an issue first so we can agree on the approach before you
spend time on it.

## Set up

Follow [Run it yourself](docs/self-hosting.md). `ENGINE=fake` is enough for most work; no model or
key is needed, and the tests use it.

```bash
npm test          # needs a local Postgres; creates easydocparse_test
npm run typecheck
```

Both must pass before a pull request is reviewed.

## Changes that touch reading

A change to the prompt, a preset's instructions, the model call or how documents are split can move
accuracy in either direction. Run the accuracy test before and after, and put both results in the
pull request. See [Accuracy](docs/accuracy.md). Each run calls a model and costs money; if you
cannot run it, say so and a maintainer will.

## Changing a preset

Presets are in `api/src/presets/index.ts`. Adding a field is safe. Renaming or removing a field, or
changing its type, breaks people who rely on it: raise the preset's `version` and say so in the pull
request. Then regenerate the reference:

```bash
cd api && npx tsx scripts/export-presets.ts /tmp/presets.json
```

and update `docs/presets.md` to match.

## Changes to SpecCore

Accounts, keys, plans and usage live in [SpecCore](https://github.com/Specmatics-Technologies-Pvt-Ltd/SpecCore),
which is a submodule here. Send those changes to that repository; this one then moves its submodule
pointer.

## Pull requests

- Keep one purpose per pull request.
- Add or update a test for behaviour you change.
- Write error messages the way the existing ones are written: say what is wrong and what to do.
- Do not commit secrets, `.env` files or real documents.

## Licence of contributions

This project is under the GNU Affero General Public License v3.0. By sending a contribution you
agree that it is offered under that licence.

## Security problems

Do not open a public issue. See [SECURITY.md](SECURITY.md).
