# @bryan-ai/llm-runtime

Model-agnostic LLM inference boundary for Bryan AI.

**Guiding Principle (ADR from Tech Stack, Constitution §4):**
> The architecture must never become dependent on a specific AI model.

Swapping Qwen3 for another local model = write a new class that implements
`ILLMRuntime`. Nothing in `core-agent`, `intent`, or `planner` changes.

## Phase 1 implementation
- **OllamaRuntime** → calls local Ollama HTTP API (default: `qwen3:8b`)

## Future backends (implement ILLMRuntime)
- `LlamaRuntime` — llama.cpp direct
- `LMStudioRuntime` — LM Studio API
- `CloudRuntime` — optional cloud fallback (opt-in only, never default)

## See also
`06-System-Architecture.md` §3b, `03-Technology Stack & Decisions.md`
