> **Document:** Architecture Decision Records (ADR)
> **Version:** 1.0
> **Status:** Living Document
> **Owner:** Panther (Maintainer), Bryan (Architect)
> **Last Updated:** 2026-06-30
> **Phase:** Living Document

# Architecture Decision Records (ADR)

## Purpose

This document records every architecturally significant decision made during the development of Bryan AI.

An Architecture Decision Record (ADR) captures not only **what** was decided, but **why** it was decided.

Future contributors should consult this document before introducing architectural changes.

If an architectural decision changes, a new ADR supersedes the previous one rather than editing history.

Architecture should evolve.

History should not.

---

# ADR Lifecycle

Every ADR follows one of the following states:

- Proposed
- Accepted
- Deprecated
- Superseded
- Rejected

Accepted ADRs represent the current architecture.

---

# ADR-001 — Desktop Application Framework

## Decision

Bryan AI shall use **Electron** as its desktop application framework.

---

## Why

- Cross-platform support.
- Mature ecosystem.
- Excellent React integration.
- Strong native API ecosystem.
- Faster development for a solo project.
- Lower implementation risk.

---

## Alternatives Considered

### Tauri

Advantages:

- Smaller binaries
- Lower memory usage

Rejected because:

- Rust backend introduces another language.
- Smaller ecosystem.
- Less mature desktop integrations.

---

### Neutralino

Advantages:

- Extremely lightweight

Rejected because:

- Limited native APIs.
- Small ecosystem.
- Higher long-term risk.

---

## Consequences

- Desktop application lives inside `apps/desktop`.
- Core packages remain platform independent.
- Electron may be replaced in the future without affecting architecture.

---

## Status

**Accepted**

---

# ADR-002 — Modular Monorepo Architecture

## Decision

Bryan AI shall be developed as a modular monorepo.

---

## Why

Supports:

- Replaceability
- Independent packages
- Shared types
- Cleaner architecture
- Easier testing
- Plugin development

---

## Alternatives Considered

### Single Application

Rejected because:

- High coupling
- Difficult reuse
- Poor scalability

---

## Consequences

Repository organized into:

```
apps/
packages/
docs/
scripts/
```

Every major subsystem becomes an independent package.

---

## Status

**Accepted**

---

# ADR-003 — Local-First Architecture

## Decision

Bryan AI shall operate fully offline by default.

Internet connectivity shall be optional.

---

## Why

Supports:

- Privacy
- Reliability
- Performance
- User ownership
- Constitutional principles

---

## Alternatives Considered

### Cloud-first AI

Rejected because:

- Privacy concerns
- Internet dependency
- Ongoing operational costs
- Reduced user control

---

## Consequences

- Local LLMs
- Local memory
- Local speech recognition
- Local text-to-speech

Cloud services become optional enhancements.

---

## Status

**Accepted**

---

# ADR-004 — Event-Driven Architecture

## Decision

Subsystem communication shall occur through the Event Bus.

---

## Why

Provides:

- Loose coupling
- Scalability
- Easier testing
- Easier maintenance
- Better extensibility

---

## Alternatives Considered

### Direct Service Calls

Rejected because:

- Tight coupling
- Harder maintenance
- Reduced modularity

---

## Consequences

Subsystems communicate through events instead of direct dependencies whenever practical.

---

## Status

**Accepted**

---

# ADR-005 — Interface-First Design

## Decision

Subsystems shall depend on interfaces rather than concrete implementations.

---

## Why

Supports:

- Replaceability
- Testing
- Dependency inversion
- Long-term maintainability

---

## Alternatives Considered

### Direct Dependencies

Rejected because:

- Tight coupling
- Difficult testing
- Harder refactoring

---

## Consequences

Every subsystem exposes interfaces.

Implementations remain replaceable.

---

## Status

**Accepted**

---

# ADR-006 — Plugin-Based Extensibility

## Decision

Bryan AI shall be extended through plugins rather than expanding the core.

---

## Why

Supports:

- Modularity
- Community development
- Easier maintenance
- Cleaner architecture

---

## Alternatives Considered

### Built-in Features Only

Rejected because:

- Large core
- Harder maintenance
- Less extensibility

---

## Consequences

New capabilities should be implemented as plugins whenever practical.

---

## Status

**Accepted**

---

# ADR-007 — Documentation-First Development

## Decision

Documentation precedes implementation.

---

## Why

Supports:

- Shared understanding
- Better architecture
- Reduced technical debt
- Better onboarding
- Intentional design

---

## Alternatives Considered

### Code First

Rejected because:

- Architecture drift
- Poor documentation
- Unclear intent

---

## Consequences

Major implementations require documentation approval before development.

---

## Status

**Accepted**

---

# ADR-008 — Security as a Cross-Cutting Concern

## Decision

Security shall be treated as a system-wide architectural concern rather than an isolated subsystem.

---

## Why

Every subsystem interacts with sensitive information.

Security must remain consistent across:

- Memory
- Plugins
- Automation
- Voice
- AI Agent

---

## Alternatives Considered

### Independent Security per Module

Rejected because:

- Inconsistent policies
- Increased complexity
- Harder auditing

---

## Consequences

All subsystems comply with the Security System.

---

## Status

**Accepted**

---

# ADR-009 — Modes Configure Behavior, Not Intelligence

## Decision

Modes shall configure Bryan AI rather than changing the AI Agent.

---

## Why

Provides:

- Predictability
- Simpler architecture
- Consistent behavior
- Easier maintenance

---

## Alternatives Considered

### Separate AI Agents per Mode

Rejected because:

- Code duplication
- Inconsistent behavior
- Increased maintenance

---

## Consequences

Modes configure existing systems rather than replacing them.

---

## Status

**Accepted**

---

# ADR-010 — Plugin SDK as a Public API

## Decision

Third-party plugins shall communicate through the Plugin SDK instead of internal packages.

---

## Why

Supports:

- Stable APIs
- Safer refactoring
- Cleaner ecosystem
- Better developer experience

---

## Alternatives Considered

### Direct Internal Access

Rejected because:

- Tight coupling
- Breaking changes
- Difficult maintenance

---

## Consequences

Future plugin developers depend only on the Plugin SDK.

Internal architecture remains free to evolve.

---

## Status

**Accepted**

---


---

# ADR-011 — Vector Store for Semantic Memory

## Decision

Bryan AI shall use **LanceDB** as the vector store for semantic memory.

## Why

- **Embedded — no server process required.** LanceDB runs in-process, exactly like SQLite. A desktop app should not require the user to run a Docker container or a background server just to get vector search.
- **Local-first by design.** LanceDB stores data as files on disk — consistent with the local-first architecture (ADR-003) and the privacy principle that user data never leaves the machine.
- **TypeScript/JavaScript native SDK.** The entire Bryan AI stack is TypeScript (ADR from Tech Stack). LanceDB has a first-class JS SDK; no language boundary.
- **Operationally simple.** No service to manage, no port to configure, no daemon to crash. This directly reduces solo-developer operational risk (identified in the Phase 0 Panther Review).

## Conflict Resolved

The Memory System document (07-Memory-System.md) referenced **Qdrant**. The Technology Stack document (03-Technology Stack & Decisions.md) listed **LanceDB**. These documents were inconsistent. This ADR resolves the conflict in favour of LanceDB and supersedes the Qdrant reference in the Memory System document.

## Alternatives Considered

### Qdrant

Advantages:
- More powerful filtering and payload indexing
- Battle-tested in production at scale

Rejected because:
- Requires a running server process (typically via Docker)
- Adds operational complexity incompatible with a local-first desktop application
- Introduces a service dependency that violates the offline-first requirement

### ChromaDB

Advantages:
- Popular, good Python ecosystem

Rejected because:
- Python-native; JS SDK is a secondary citizen
- Also requires a server in its production mode

## Consequences

- 07-Memory-System.md storage table updated: Qdrant → LanceDB
- The  package will import LanceDB directly (embedded)
- No Docker dependency is introduced for memory functionality
- Model is consistent with SQLite: both are embedded, file-based, local-first

## Status

**Accepted**

---

# ADR Template
# ADR Template

```
# ADR-XXX — Title

## Decision

...

## Why

...

## Alternatives Considered

...

## Consequences

...

## Status

Proposed | Accepted | Deprecated | Superseded | Rejected
```

---

# Governance

An ADR should be created whenever a decision significantly affects:

- Architecture
- Security
- Modularity
- Performance
- Scalability
- Public APIs
- Repository Structure
- Technology Stack

Minor implementation decisions do not require ADRs.

---

# Guiding Principle

> Code changes frequently.
>
> Architectural decisions should have a written history.

---

## Document Status

| Item | Value |
|------|-------|
| Version | 1.0 |
| Status | **Living Document** |
| Owner | Panther (Maintainer), Bryan (Architect) |
| Last Updated | 2026-07-06 |
| Phase | Living Document |
| Next Review | Whenever a new architectural decision is accepted. |