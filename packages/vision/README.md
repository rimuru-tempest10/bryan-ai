# @bryan-ai/vision

Vision layer for Bryan AI.

**Phase 3 — not yet implemented.**

Bryan AI must work completely without this package. See `NFR-3` (Modularity).

## Planned stack (03-Technology Stack & Decisions.md)
- **OCR:** Tesseract OCR (provisional)
- **Screen capture:** Electron Desktop APIs
- **Image understanding:** Qwen-VL (future)

## Interface contract
`IVisionService` is defined here. `apps/desktop` injects the implementation
into `core-agent` — the Agent never imports this package directly.

## See also
`06-System-Architecture.md` §3 (Vision Engine), Phase 3 in `13-Roadmap.md`
