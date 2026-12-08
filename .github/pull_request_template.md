**What this changes and why**


**How it was checked**

- [ ] `npm test` passes
- [ ] `npm run typecheck` passes
- [ ] If reading changed (prompt, preset instructions, model call, page splitting): accuracy results before and after are below
- [ ] If a preset's fields changed: its version is raised when needed and `docs/presets.md` is updated
- [ ] No secrets, `.env` files or real documents are included
