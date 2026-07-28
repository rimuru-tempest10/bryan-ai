# Bryan AI

Modular, local-first AI Operating System Layer. Start with `docs/00-Project-Charter.md`.

## Structure

- `docs/` — Charter, Vision, Requirements, Tech Stack, Constitution, and per-module design docs, plus `adr/` (Decision Log) and `journal/` (Development Journal).
- `packages/` — independently buildable/removable modules: `core-agent`, `memory`, `voice`, `vision`, `automation`, `plugins/`.
- `apps/` — consumers of the packages above, starting with `desktop` (Electron).
