# @bryan-ai/core-agent

The reasoning core of Bryan AI.

> The Agent thinks. Tools act. Memory remembers. The user decides.

## Internal structure

| Folder | Responsibility |
|--------|----------------|
| `interfaces/` | All contracts the Agent depends on (DI boundary — see ADR-005) |
| `intent/` | Raw input → ResolvedIntent via LLM |
| `planner/` | ResolvedIntent → ExecutionPlan |
| `executor/` | Confirmation flow + tool dispatch |
| `explainer/` | Plan/result → plain language |
| `llm-runtime/` | Model-agnostic Ollama adapter |
| `mode-manager/` | Active mode configuration lens |

See: `05-AI-Agent.md`, `06-System-Architecture.md` §3
