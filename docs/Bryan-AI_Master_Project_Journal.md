> **Document:** Master Project Journal
> **Version:** 0.2
> **Status:** Living Document
> **Owner:** Bryan & Panther
> **Last Updated:** 2026-06-30
> **Phase:** Phase 0 – Foundation → Phase 1 Ready

---

## Purpose of This Document

This is the single source of truth for Bryan AI. If chat history is ever lost or truncated, this file (plus the Decision Log and Development Journal) should be enough to resume the project from scratch — no context lost.

---

## Table of Contents

1. Project Summary
2. Core Vision & Mission
3. Project Roles
4. Core Values
5. Guiding Principles (Working Rules)
6. Scope & Out of Scope
7. Documentation System
8. Phase 0 Documentation Status
9. Architecture Decisions (Summary)
10. Phase Roadmap
11. Current State & Next Actions
12. Open Questions
13. Repository Structure

---

## 1. Project Summary

**Bryan AI** is a modular, local-first AI Operating System Layer — designed to function as an intelligent work partner rather than a simple app or chatbot. It understands intent, remembers context, reasons through tasks, and safely executes actions through a modular tool system.

Architecturally, Bryan AI is the *first application* built on top of a broader modular AI platform. Long-term goal: components (AI Agent, Memory, Voice, Vision, Automation, Plugins) are reusable across other apps — desktop, web, CLI, React Native — without rewrites.

---

## 2. Core Vision & Mission

**Mission Statement:**
> Bryan AI exists to augment human productivity by becoming a trusted AI work partner that understands intent, remembers context, and safely transforms goals into actions.

**Defining Design Filter (applied to every feature):**
> "Bryan AI should feel less like software and more like a trusted teammate."

**Decision Hierarchy (from 04-Constitution.md):**
1. Bryan AI Constitution
2. Project Charter
3. Requirements
4. System Architecture
5. Technology Stack & Decisions
6. Implementation

---

## 3. Project Roles

### Bryan — Product Owner & Lead Developer
Owns: vision, UX, features, workflow, priorities, real-world use cases.

### Panther — Software Architect
Owns: architecture, scalability, design patterns, code organization, documentation quality, future-proofing, engineering trade-offs, Panther Reviews.

### Panther Review Ritual
At the end of every major phase: architecture score, strengths, weaknesses, recommendations.

---

## 4. Core Values

- **Trust** — The user is always in control.
- **Transparency** — Bryan AI explains important actions.
- **Privacy** — Your data belongs to you.
- **Reliability** — Consistent behavior matters more than flashy demos.
- **Extensibility** — Bryan AI grows with the user.

---

## 5. Guiding Principles (Working Rules)

1. No feature is too small to discuss if it affects architecture.
2. Documentation first — code implements documentation, not the reverse.
3. We don't chase trends; adopt tools only when they genuinely improve the project.
4. Everything should be replaceable — no component is permanently load-bearing.
5. Clarity before cleverness — readable code beats clever code.

**Guiding Motto (from Constitution):**
> Technology serves the architecture.
> The architecture serves the mission.
> The mission serves the user.

---

## 6. Scope & Out of Scope

### In Scope
Desktop application, local AI inference, voice interaction, memory system, automation engine, tool system, plugin architecture, workflow modes, local API, CLI, documentation-first development.

### Out of Scope (Initial Releases)
Social media integrations, multi-user collaboration, enterprise administration, cloud-first architecture, mandatory online accounts, user telemetry, mobile apps before desktop maturity, destructive actions without confirmation.

---

## 7. Documentation System

Three permanent living documents guarantee continuity regardless of chat history:

1. **Bryan-AI_Master_Project_Journal.md** *(this file)*
2. **docs/journal/Development_Journal.md** — chronological session log
3. **docs/adr/Decision_Log.md** — every architectural decision (ADR format)

**Documentation Workflow:**
1. Choose a document → 2. Panther drafts → 3. Bryan critiques → 4. Panther refines → 5. Agree → 6. Mark Approved → 7. Don't revisit unless architecture requires it.

---

## 8. Phase 0 Documentation Status

| # | Document | Version | Status |
|---|----------|---------|--------|
| 00 | Project Charter | 0.2 | ✅ Approved |
| 01 | Vision | 0.1 | 🔄 Draft |
| 02 | Requirements | 1.0 | ✅ Approved |
| 03 | Technology Stack & Decisions | 1.0 | ✅ Approved |
| 04 | Constitution | 1.0 | ✅ Approved |
| 05 | AI Agent | 1.0 | ✅ Approved |
| 06 | System Architecture | 1.0 | ✅ Approved |
| 07 | Memory System | 1.0 | ✅ Approved |
| 08 | Voice System | 1.0 | ✅ Approved |
| 09 | Automation System | 1.0 | ✅ Approved |
| 10 | Plugin System | 1.0 | ✅ Approved |
| 11 | Mode System | 1.0 | ✅ Approved |
| 12 | Security System | 1.0 | ✅ Approved |
| 13 | Roadmap | 1.0 | ✅ Approved |
| — | Decision Log | 1.0 | 🔄 Living |
| — | Development Journal | 1.0 | 🔄 Living |

**One remaining item:** `01-Vision.md` is still Draft v0.1. All other Phase 0 documents are Approved.

---

## 9. Architecture Decisions (Summary)

Full records in `docs/adr/Decision_Log.md`. Summary:

| ADR | Decision | Status |
|-----|----------|--------|
| 001 | Desktop framework: Electron | Accepted |
| 002 | Modular monorepo architecture | Accepted |
| 003 | Local-first architecture | Accepted |
| 004 | Event-driven architecture (Event Bus) | Accepted |
| 005 | Interface-first design | Accepted |
| 006 | Plugin-based extensibility | Accepted |
| 007 | Documentation-first development | Accepted |
| 008 | Security as a cross-cutting concern | Accepted |
| 009 | Modes configure behavior, not intelligence | Accepted |
| 010 | Plugin SDK as public API | Accepted |

---

## 10. Phase Roadmap

| Phase | Name | Status |
|-------|------|--------|
| 0 | Foundation (Documentation) | ✅ Nearly Complete (01-Vision pending) |
| 1 | Core Platform | 🔜 Next |
| 2 | Voice & Intelligence | — |
| 3 | Vision | — |
| 4 | Ecosystem | — |
| 5 | Personal Operating System | — |

**Phase 1 implementation priority order (from 02-Requirements.md):**
1. Core Agent → 2. Memory → 3. Automation → 4. Desktop UI → 5. Voice → 6. Vision → 7. Plugin SDK → 8. Modes

**Phase 1 first-party plugins (from 13-Roadmap.md):**
Browser Plugin, File System Plugin, VS Code Plugin, Terminal Plugin

---

## 11. Current State & Next Actions

### Current State
Phase 0 is complete in all but one document. The repository scaffold exists. All architectural decisions are formalized. The project is ready to move to Phase 1 implementation as soon as 01-Vision.md is approved.

### Immediate Next Actions
- [ ] Approve `01-Vision.md` (only remaining Phase 0 item)
- [ ] Perform **Panther Review** of the full Phase 0 documentation set (exit criteria for Phase 0)
- [ ] Initialize the monorepo (pnpm + Turborepo per ADR-002 / 03-Tech Stack)
- [ ] Set up `packages/cross-cutting/` — event-bus, config-service, logging, security (these are Phase 1 foundations everything else depends on)
- [ ] Begin `packages/core-agent` implementation

---

## 12. Open Questions

All major open questions from earlier drafts have been resolved in the approved documents. Remaining items:

- Event Bus implementation: in-process for Phase 1, revisit for multi-agent (noted in 06-System-Architecture §11)
- Plugin sandboxed runtime: marked as future in 10-Plugins.md
- Nut.js evaluation status: listed as 🟡 Evaluation in 03-Tech Stack — confirm before automation implementation

---

## 13. Repository Structure

```
bryan-ai/
├── docs/
│   ├── 00-Project-Charter.md
│   ├── 01-Vision.md
│   ├── 02-Requirements.md
│   ├── 03-Technology Stack & Decisions.md
│   ├── 04-Constitution.md
│   ├── 05-AI-Agent.md
│   ├── 06-System-Architecture.md
│   ├── 07-Memory-System.md
│   ├── 08-Voice.md
│   ├── 09-Automation.md
│   ├── 10-Plugins.md
│   ├── 11-Modes.md
│   ├── 12-Security.md
│   ├── 13-Roadmap.md
│   ├── adr/
│   │   └── Decision_Log.md
│   └── journal/
│       └── Development_Journal.md
├── packages/
│   ├── core-agent/
│   │   ├── src/intent/
│   │   ├── src/planner/
│   │   ├── src/executor/
│   │   ├── src/explainer/
│   │   ├── src/llm-runtime/
│   │   ├── src/mode-manager/
│   │   └── src/interfaces/
│   ├── memory/
│   ├── voice/
│   ├── vision/
│   ├── automation/
│   ├── scheduler/
│   ├── plugins/
│   │   └── <plugin-name>/  (manifest.json, src/, README.md)
│   └── cross-cutting/
│       ├── event-bus/
│       ├── config-service/
│       ├── logging/
│       └── security/
└── apps/
    └── desktop/            (Electron shell, React/Tailwind/shadcn)
```

---

## Document Status

Version: 0.2
Status: Living Document
Reviewed By: Bryan & Panther
Last Updated: 2026-06-30
Next Review: After Phase 0 exit (01-Vision approved + Panther Review complete)
