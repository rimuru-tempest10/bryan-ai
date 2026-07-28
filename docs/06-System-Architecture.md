> **Document:** System Architecture
> **Version:** 1.0
> **Status:** Approved
> **Owner:** Bryan & Panther
> **Last Updated:** 2026-06-30
> **Phase:** Phase 0 – Foundation
> **Note on numbering:** This document is inserted immediately after AI Agent in reading order. Filed here as `06-System-Architecture.md`; `Memory`, `Voice`, `Automation`, `Plugins`, `Modes`, `Security`, `Roadmap` shift down one slot accordingly (07–13) once renumbering is finalized.

# System Architecture

Every document in this repository that touches a subsystem should reference back to this one. This is the blueprint; the per-module docs (Memory, Voice, Automation, Plugins, Vision, Modes) describe the plumbing, electrical, and HVAC that fill in this blueprint — they don't define the house's shape on their own.

---

## Architecture Philosophy

Architecture is the contract between today's decisions and tomorrow's implementation.

Every subsystem within Bryan AI exists to fulfill a clearly defined responsibility within this architecture.

No implementation should introduce responsibilities that are not represented here.

Likewise, no architectural decision should violate the Bryan AI Constitution.

---

## 1. High-Level Architecture

```
                                User
                                  │
                         ┌────────▼────────┐
                         │   Desktop UI    │   (apps/desktop)
                         └────────┬────────┘
                                  │
                         ┌────────▼────────┐
                         │ Voice Interface │   (packages/voice — optional)
                         └────────┬────────┘
                                  │
                         ┌────────▼────────┐
                         │    AI Agent     │   (packages/core-agent)
                         │  (LLM Runtime   │
                         │   embedded)     │
                         └────────┬────────┘
                                  │
        ┌──────────────┬─────────┼─────────┬──────────────┐
        ▼              ▼         ▼         ▼              ▼
  Memory Engine   Mode Manager  Tool    Vision Engine  Scheduler
  (packages/      (packages/   Manager  (packages/     (packages/
   memory)         modes)     (executor  vision —       scheduler)
        │              │      + plugins) optional)         │
        ▼              ▼         │         │              ▼
 SQLite/VectorDB   Mode Configs  ▼         ▼         Triggers / Cron /
                              Automation  OCR /        Reminders
                              (packages/  Screen
                               automation) Capture
                                  │
                                  ▼
                         Windows / Apps / OS

   ─── Cross-cutting (available to every box above) ───
   Event Bus  │  Configuration Service  │  Logging/Audit  │  Security/Permissions
```

Voice and Vision are explicitly optional input/perception layers — the Agent must function correctly with neither attached (see `07-Voice.md`, Modularity NFR-3). The **Event Bus**, **Configuration Service**, and other cross-cutting services (§3a) are not a layer in the request path — they're infrastructure every component can reach horizontally, which is why they're drawn as a band underneath rather than a node in the vertical flow.

---

## Architectural Invariants

The following rules are considered permanent architectural truths.

- The AI Agent never interacts directly with the operating system.
- Tools execute actions; the Agent only reasons and orchestrates.
- Memory never depends on the AI Agent.
- Plugins never depend on one another.
- The Scheduler never performs execution.
- The Event Bus transports events but contains no business logic.
- The LLM Runtime never owns application state.
- Every subsystem communicates through well-defined interfaces.

---

## 2. Layered Architecture

```
┌─────────────────────────────────────────────┐
│ Presentation        — Desktop UI, voice I/O  │
├─────────────────────────────────────────────┤
│ Interfaces          — Contracts the AI Core  │
│                       depends on, not concrete│
│                       implementations         │
├─────────────────────────────────────────────┤
│ AI Core             — core-agent: intent,    │
│                       planner, executor,      │
│                       explainer, LLM Runtime, │
│                       Mode Manager            │
├─────────────────────────────────────────────┤
│ Services            — Memory, Automation,     │
│                       Plugins, Vision,        │
│                       Scheduler                │
├─────────────────────────────────────────────┤
│ Infrastructure      — Storage (SQLite/Vector  │
│                       DB), model weights/     │
│                       runtime backend,         │
│                       OS adapters              │
├─────────────────────────────────────────────┤
│ Operating System    — Windows / macOS / Linux │
└─────────────────────────────────────────────┘

      ◄── Cross-cutting Services span all layers ──►
        Event Bus · Configuration Service · Logging/Audit · Security
```

**Rule:** each layer may only depend on the layer directly below it, never skip downward, and never depend upward. AI Core never imports Presentation. Services never import AI Core directly — they expose interfaces that AI Core consumes (see Dependency Rules, §4). Cross-cutting services are the one explicit exception to "no skipping layers" — they're designed to be reachable from any layer by contract (see §6).

---

## Agent State Machine

During execution, the AI Agent transitions through the following states:

```
Idle
  │
  ▼
Listening
  │
  ▼
Thinking
  │
  ▼
Planning
  │
  ▼
Waiting for Confirmation
  │
  ▼
Executing
  │
  ▼
Observing
  │
  ▼
Responding
  │
  ▼
Idle
```

Not every request passes through every state, but all requests follow this lifecycle.

---

## 3. Package Diagram

```
apps/
└── desktop ──────────────┐
                           │ depends on
                           ▼
packages/
├── core-agent  ◄──────────────┐
│   ├── intent                 │ implements interfaces from
│   ├── planner                │ core-agent/interfaces
│   ├── executor ───────┐      │
│   ├── explainer       │      │
│   ├── llm-runtime     │      │  (model-agnostic inference interface;
│   └── mode-manager    │      │   see §3b)
│                       │      │
│                       │ calls (via interfaces only)
│                       ▼      │
├── memory      ────────┘      │
├── voice       ────────┘      │
├── vision      ────────┘      │
├── automation  ────────┘      │
├── scheduler   ────────┘      │
└── plugins/                   │
    └── <plugin-name> ─────────┘ (registers tools through
                                   core-agent/interfaces)

packages/cross-cutting/  (referenced by, not owned by, any single layer)
├── event-bus
├── config-service
├── logging
└── security
```

`core-agent` is the only package every other package and app ultimately serves. It depends on **interfaces**, never on concrete implementations of memory/voice/vision/automation/scheduler — those are injected by the host app (`apps/desktop` today, potentially `apps/cli` or others later). This is what keeps the "drop core-agent into another app with no rewrite" goal real instead of aspirational.

### 3a. Cross-cutting Services

These don't sit in the request path — they're horizontal infrastructure any package can depend on directly, by design exception to the layering rule:

- **Event Bus** — publish/subscribe channel for cross-package notifications (e.g., "automation completed," "mode changed," "memory updated"). Decouples senders from receivers across package boundaries; see Design Patterns §8.
- **Configuration Service** — single source of truth for user settings, mode configs, plugin manifests, and feature flags. Packages read config through this service rather than parsing files independently, so a setting only has one place it can be wrong.
- **Logging / Audit** — structured, privacy-respecting logging of actions taken (especially anything that passed through the confirmation flow), per `11-Security.md`'s audit trail requirement.
- **Security / Permissions** — the runtime check behind the Security Boundaries in §9; every Tool invocation passes through this before reaching the OS.

### 3b. LLM Runtime

`core-agent/llm-runtime` is the model-agnostic inference boundary: intent parsing and planning call into this interface, never into a specific model SDK directly. This is the concrete mechanism behind Guiding Principle #4 ("everything should be replaceable") as applied to the model layer — swapping Qwen for another local model means implementing this interface again, not touching `intent/`, `planner/`, or anything downstream of it.

### 3c. Mode Manager

`core-agent/mode-manager` reads the active mode from the Configuration Service and adjusts what the Planner and Tool Manager consider relevant — which plugins are prioritized, which automations are pre-approved, what memory is surfaced first (see `10-Modes.md`). It does not introduce a separate code path per mode; it's a configuration lens applied on top of the same planner/executor (Design Constraint already established in `10-Modes.md`, now formalized architecturally here).

### 3d. Scheduler

`packages/scheduler` owns time- and event-based triggers — reminders, recurring automations, "do X every morning at 8am" style requests (FR-10 in `02-Requirements.md`). It raises events on the Event Bus when a trigger fires; it does not execute actions itself. The Agent (or a pre-approved automation, depending on classification) is what actually acts on a fired trigger — keeping the Scheduler a pure trigger source, not a second executor.

---

## 4. Dependency Rules

| From → To | Allowed? |
|---|---|
| `apps/desktop` → `packages/*` | ✅ Yes |
| `packages/core-agent` → `packages/core-agent/interfaces` | ✅ Yes |
| `packages/core-agent` → `packages/memory` (concrete) | ❌ No — must go through an interface |
| `packages/memory` → `packages/core-agent` | ❌ No — services never depend on the core |
| `packages/plugins/*` → `packages/core-agent/interfaces` | ✅ Yes (to register tools) |
| `packages/plugins/*` → `packages/plugins/*` (another plugin) | ❌ No — plugins must not depend on each other |
| `packages/automation` → Operating System | ✅ Yes, but only through an approved Tool (see §9 Security Boundaries) |
| `packages/core-agent` → Operating System (directly) | ❌ Never |
| `packages/scheduler` → Operating System / Tools (directly) | ❌ No — Scheduler only raises Event Bus events; execution still goes through the Tool Manager |
| any package → `packages/cross-cutting/*` (Event Bus, Config, Logging, Security) | ✅ Yes — explicit exception to strict layering, since these are horizontal by design |
| `packages/core-agent/llm-runtime` → a specific model SDK (concrete) | ✅ Yes, internally — but nothing outside `llm-runtime` may depend on that SDK directly |

If a change requires breaking one of these rules, that's an architecture discussion (Guiding Principle #1: no feature too small to discuss if it affects architecture) — not a quiet exception.

---

## 5. Request Lifecycle

The lifecycle discovered while writing the AI Agent doc, now formalized as a first-class architectural concept:

```
1. INPUT           User speaks or types
2. PERCEPTION      Voice/Vision (if used) → normalized text/context
3. MODE CONTEXT     Mode Manager applies active mode's lens
                    (priority tools, surfaced memory)
4. INTENT          core-agent/intent (via LLM Runtime) parses
                    normalized input → structured intent
5. PLANNING        core-agent/planner breaks intent into steps,
                    decides which tool(s)/plugin(s) are needed
6. CLASSIFICATION  executor classifies each step: safe (auto-run)
                   vs. requires-confirmation (destructive/irreversible)
7. CONFIRMATION    [conditional] host app prompts user; agent waits
8. EXECUTION       executor invokes Tool Manager → Security/Permissions
                    check → approved Tool/Plugin → Automation → OS
9. MEMORY WRITE     relevant context/results persisted via Memory Engine
10. EVENT EMIT       relevant lifecycle events published to Event Bus
                     (e.g., for Scheduler, UI, logging/audit)
11. EXPLANATION      explainer can produce rationale for what happened, on request
12. RESPONSE         result returned to user via Presentation layer
```

A second entry point exists alongside step 1: **scheduled/triggered requests**, where the Scheduler fires an event on the Event Bus instead of a user providing input directly — from step 4 onward, the lifecycle is identical.

Every subsystem document (Memory, Voice, Automation, Plugins, Vision, Modes, Scheduler) should describe where it plugs into this lifecycle rather than inventing its own.

---

## 6. Data Flow

```
Voice / Text Input   ──or──   Scheduler Trigger (via Event Bus)
        │
        ▼
     AI Agent  ──────► Memory Engine (read: relevant context)
        │
        ├──────────────► Configuration Service (read: active mode, settings)
        │
        ▼
   Tool Manager ──────► Security/Permissions check ──► Plugins / Automation
        │
        ▼
     Response  ◄──────  Memory Engine (write: session/episodic update)
        │
        ▼
   Event Bus  (publish: lifecycle events → Logging/Audit, Scheduler, UI)
```

Data flows in a single direction per step — the Agent reads memory and config before planning, and writes memory after execution. Plugins and Automation never write directly to Memory; results flow back through the Agent/Executor so the confirmation and explanation layers stay authoritative over what gets remembered. Cross-cutting services (Configuration, Event Bus, Logging) are read/published-to horizontally at the points shown, not inserted into the main vertical chain.

---

## 7. Sequence Diagram — Example: "Open work mode"

```
Bryan
  │  "Open work mode"
  ▼
Voice Interface
  │  normalized text
  ▼
Mode Manager
  │  reads "work" mode config from Configuration Service
  ▼
AI Agent (intent, via LLM Runtime)
  │  structured intent: activate_mode(work)
  ▼
AI Agent (planner)
  │  plan: load mode config, restore environment, recall recent context
  ▼
Memory Engine
  │  return: last work-session context
  ▼
Planner
  │  finalized step list
  ▼
Tool Manager
  │  Security/Permissions check → dispatch approved tools
  ├──► VS Code   (open last project)
  ├──► Chrome    (restore tabs)
  └──► Docker    (start dev containers)
  ▼
Executor
  │  collect results, confirm no destructive steps were needed
  ▼
Memory Engine
  │  write: new session started, environment restored
  ▼
Event Bus
  │  publish: "work_mode_activated" (Scheduler/Logging/UI can subscribe)
  ▼
Response
  │  "Work mode is up — VS Code, Chrome, and Docker are ready."
  ▼
Bryan
```

This is the template format for sequence diagrams going forward — every non-trivial cross-package flow (e.g., a plugin invoking automation, a destructive action requiring confirmation, a Scheduler-fired trigger) should get one of these before implementation, not after.

---

## 8. Design Patterns

Patterns we intend to apply, and where:

| Pattern | Where | Why |
|---|---|---|
| **Dependency Injection** | `core-agent` consuming Memory/Voice/Vision/Automation/Scheduler | Keeps core-agent decoupled from concrete implementations (§3, §4) |
| **Strategy** | Planner choosing how to handle a given intent type; LLM Runtime choosing a model backend | Swappable strategies without changing the consumer's interface |
| **Factory** | Plugin loading | Constructs plugin instances from manifests without core-agent knowing concrete plugin classes |
| **Observer** | Memory updates, mode changes, scheduled triggers | Lets UI/other subsystems react to state changes without tight coupling |
| **Event Bus** | Cross-package notifications (e.g., "automation completed," "mode changed," trigger fired) | Decouples senders from receivers across package boundaries — now a first-class architectural component (§3a), not just a pattern |
| **Repository** | Memory Engine's storage access | Isolates SQLite/VectorDB specifics behind a clean data-access interface |
| **Adapter** | OS-specific automation calls; LLM Runtime's model-specific backends | Lets `automation` and `llm-runtime` expose one interface across multiple concrete implementations |
| **Command** | Executor's queued/confirmable actions | Makes actions inspectable, confirmable, and (where possible) undoable as discrete objects |
| **Plugin** | `packages/plugins/*` | The whole extensibility model — see `09-Plugins.md` |
| **Singleton (scoped)** | Configuration Service | One source of truth per running instance; avoids divergent config reads across packages |

---

## 9. Security Boundaries

The single most important diagram in this document — it's the architectural enforcement of the Constitution's "confirm before destruction" and "least privilege" principles.

```
   AI Agent
      │
      ▼
  Tool Manager
      │
      ▼
  Security / Permissions Service   (cross-cutting check: declared
      │                             capabilities vs. requested action)
      ▼
 Approved Tool   (declared capabilities, per plugin manifest)
      │
      ▼
 Operating System


   NEVER:

   AI Agent ──────────────────► Operating System
              (no direct path — does not exist in this architecture)

   Scheduler ─────────────────► Operating System
              (Scheduler may only raise events; it cannot execute)
```

- The AI Agent has **no direct API surface** to the OS. Every OS-level effect must pass through the Tool Manager, a Security/Permissions check, and a declared, approved Tool (first-party automation capability or a plugin).
- The Scheduler is likewise barred from direct execution — it can only publish a trigger event to the Event Bus; whatever consumes that event still goes through the same Tool Manager path.
- This boundary is what makes least-privilege (`11-Security.md`) and the confirmation flow (`05-AI-Agent.md`) actually enforceable in code, not just in policy — a bug in the planner or a misfired scheduled trigger cannot, by construction, reach the filesystem without going through an approved Tool.

---

## 10. Future Expansion Points

The architecture leaves explicit extension points so these can be added without restructuring the core:

- **MCP (Model Context Protocol)** — additional tool sources pluggable through the same Tool Manager interface used by first-party plugins.
- **Cloud Sync** — an optional Infrastructure-layer adapter for Memory, strictly opt-in, never replacing local storage as the default.
- **Multi-Agent** — multiple `core-agent` instances coordinating via the Event Bus, without changing how any single agent talks to Memory/Tools.
- **React Native / other host apps** — new entries under `apps/`, consuming the same `packages/*` with no changes required to `core-agent` itself.
- **Remote Workers** — automation execution delegated to a remote/background process, still passing through the same Tool Manager → Approved Tool boundary.
- **Alternative LLM Runtimes** — new backends implementing the `llm-runtime` interface (§3b) without touching intent/planner code.

None of these require touching the layered architecture (§2) or the dependency rules (§4) — they're new implementations of existing interfaces, or new packages that plug into the same Tool Manager and Event Bus.

---

## 11. Architecture Evolution

This architecture is versioned, not frozen. Changes to it follow a higher bar than changes to other documents, given how many other docs reference it directly.

**When this document changes:**
- Any change to §2 (Layered Architecture) or §4 (Dependency Rules) requires an explicit Panther Review before merging, regardless of how small it looks.
- Any new cross-cutting service (joining Event Bus, Configuration, Logging, Security) must be justified against "why can't this be a normal Service-layer package instead?" — the cross-cutting exception in §4 is meant to stay small.
- New packages are added to §3 as they're built; this document should be updated in the same work session a new package is scaffolded, not after the fact (Guiding Principle #2: documentation first).

**Versioning convention for this document:**
- **Patch (e.g., 1.0 → 1.1):** new diagram, clarified wording, added sequence diagram example — no structural change.
- **Major (e.g., 1.0 → 2.0):** any structural change (new layer, new dependency rule, new security boundary). Given how central this document is, structural changes always bump the major version and trigger a Panther Review, even if the change feels small in isolation.
- Every version bump gets an entry in `Decision_Log.md` if it reflects an actual architectural decision (most will).

**Known likely evolution points** (not commitments, just anticipated pressure points):
- LLM Runtime may need a "multi-model" mode (routing different intent types to different local models) — would extend §3b without breaking it.
- If Multi-Agent (§10) becomes real, the Event Bus likely needs to evolve from in-process to something addressable across processes — flagged here so it isn't a surprise later.
- Scheduler's relationship to Automation may need its own dedicated document if it grows beyond simple triggers (e.g., conditional/recurring workflows) — currently scoped minimally in §3d on purpose.

Every approved architectural change shall receive an Architecture Decision Record (ADR) when it changes responsibilities, dependencies, or subsystem boundaries.

---

## 12. Diagram Index

ASCII versions above are the working draft for v1.0. Once engineering work begins, these should be redrawn as proper diagrams:

- 📦 Package Diagram (§3)
- 🏛 Layer Diagram (§2)
- 🔄 Sequence Diagrams (§7, and one per major cross-package flow)
- 🧠 Agent Lifecycle Diagram (§5)
- 🔌 Plugin Architecture (extends §3 + `09-Plugins.md`)
- 🗄 Memory Flow (§6, extends `06-Memory.md`)
- ⚙ Automation Flow (extends `08-Automation.md`)
- 🛡 Security Boundaries (§9)
- 🔁 Event Bus / Cross-cutting Services Map (§3a, new for v1.0)
- ⏰ Scheduler Trigger Flow (§3d, new for v1.0)

---

## Terminology Reference

The following architectural terms are formally defined in `17-Glossary.md`.

- AI Agent
- Tool
- Plugin
- Mode
- Memory
- Event Bus
- Scheduler
- Orchestrator
- LLM Runtime

Subsystem documents should use these terms consistently.


## Architecture Quality Goals

These targets guide optimization efforts but are not strict guarantees.

| Metric | Target |
|---------|---------|
| Cold Startup | < 5 seconds |
| Intent Recognition | < 500 ms |
| Memory Retrieval | < 50 ms |
| Tool Dispatch | < 200 ms |
| Plugin Loading | < 100 ms |
| UI Responsiveness | Immediate for user interactions |

These values may evolve as Bryan AI matures.

---

## Open Questions

- **[NEEDS BRYAN INPUT]** Confirm final document numbering/renumbering now that this is Approved (System Architecture inserted after AI Agent shifts Memory/Voice/Automation/Plugins/Modes/Security/Roadmap down one slot each).
- Event Bus implementation choice (in-process vs. something heavier) — likely in-process for v1, revisit per §11 if multi-agent/remote workers become real.
- Should plugin-declared Tools go through an additional approval step (e.g., a one-time user review) before being added to the "Approved Tool" set in §9, or is the manifest declaration plus first-use confirmation sufficient?
- Configuration Service storage format/location — likely same local storage as Memory, but worth confirming it's not bundled into the Memory package itself (keeping config and memory as conceptually distinct, even if physically co-located).

---
## Document Status

## Architecture Approval

| Item | Value |
|------|-------|
| Architecture Status | Approved |
| Architecture Version | 1.1 |
| Architecture Review | Passed |
| Constitution Compliance | Verified |
| Requirements Coverage | Verified |
| Dependency Rules | Verified |
| Security Boundaries | Verified |
| Future Expansion | Supported |

Approved By

- Bryan
- Panther

Date

2026-06-30