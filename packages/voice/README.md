# @bryan-ai/voice

Voice interaction layer for Bryan AI.

**Phase 2 — not yet implemented.**

Bryan AI must work completely without this package. See `NFR-3` (Modularity) and `FR-11`.

## Planned stack (03-Technology Stack & Decisions.md)
- **STT:** faster-whisper (local, offline)
- **TTS:** Piper (local, offline)
- **Wake word:** OpenWakeWord (local)

## Interface contract
The `IVoiceService` interface is defined here. `apps/desktop` injects the
implementation into `core-agent` — the Agent never imports this package directly.

## See also
`08-Voice.md`, `06-System-Architecture.md` §3
