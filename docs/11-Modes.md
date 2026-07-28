> **Document:** Mode System
> **Version:** 1.0
> **Status:** Approved
> **Owner:** Bryan & Panther
> **Last Updated:** 2026-06-30
> **Phase:** Phase 0 – Foundation

# 10 – Mode System

## Purpose

The Mode System enables Bryan AI to adapt its behavior to different contexts without changing its core architecture.

A mode defines how Bryan AI should prioritize tools, memory, automations, and interactions for a specific type of work.

Modes are configurations—not separate AI agents.

The AI Agent remains the same regardless of the active mode.

---

# Philosophy

People naturally behave differently depending on what they are doing.

Bryan AI should do the same.

Rather than forcing the user to repeatedly configure tools and preferences, modes provide reusable working environments tailored to different workflows.

Modes simplify interaction while preserving predictability and user control.

---

# Architecture Reference

| Property | Value |
|----------|-------|
| Architecture Layer | Services |
| Primary Consumers | AI Agent, Memory System, Automation System, Plugin System |
| Lifecycle Stage | Context Configuration |
| Dependencies | Configuration Service, Event Bus |
| Emits Events | Yes |

Refer to **04 – System Architecture** for subsystem interactions.

---

# Responsibilities

The Mode System shall:

- Activate predefined configurations.
- Configure plugin priorities.
- Configure automation behavior.
- Configure memory retrieval priorities.
- Configure notification behavior.
- Configure AI Agent behavior.
- Support custom user modes.
- Publish mode change events.

---

# Non-Responsibilities

The Mode System shall never:

- Perform reasoning.
- Execute tools.
- Store long-term memory.
- Override security policies.
- Bypass confirmation requirements.

Those responsibilities belong to other subsystems.

---

# High-Level Architecture

```
User
   │
   ▼
Mode Selection
   │
   ▼
Mode Manager
   │
   ├─────────────┐
   ▼             ▼
Configuration  Event Bus
   │
   ├─────────────┬─────────────┬─────────────┐
   ▼             ▼             ▼             ▼
AI Agent     Memory      Automation     Plugins
```

The Mode Manager coordinates configuration without directly controlling subsystem logic.

---

# Mode Lifecycle

Every mode follows the same lifecycle.

```
Load
  │
  ▼
Validate
  │
  ▼
Activate
  │
  ▼
Configure Systems
  │
  ▼
Operate
  │
  ▼
Deactivate
  │
  ▼
Restore Defaults
```

Modes may be switched at any time.

---

# Mode Configuration

A mode may configure:

- Active plugins
- Plugin priority
- Memory retrieval strategy
- Automation permissions
- Notification behavior
- Voice behavior
- Preferred workspace
- Preferred applications
- Default projects
- AI Agent behavior

Modes configure systems—they do not replace them.

---

# Built-in Modes

Bryan AI includes several first-party modes.

---

## Work Mode

Optimized for professional productivity.

Typical configuration:

- Open VS Code
- Restore project workspace
- Launch browser
- Start Docker Desktop
- Restore terminal sessions
- Prioritize project memory

---

## Coding Mode

Optimized for software development.

Priorities:

- Development plugins
- Terminal integration
- Git tools
- Project documentation
- Code-related memory
- Build automation

---

## Research Mode

Optimized for information gathering.

Priorities:

- Browser tools
- Note-taking
- Document summarization
- Knowledge retrieval
- Semantic memory

---

## Focus Mode

Optimized for uninterrupted work.

Characteristics:

- Reduced notifications
- Limited automation
- Minimal interruptions
- Essential tools only

---

## Meeting Mode

Optimized for meetings.

Features:

- Voice transcription
- Note generation
- Calendar integration
- Meeting summaries

---

## Learning Mode

Optimized for studying.

Priorities:

- Explanations
- Examples
- Documentation
- Flashcards (future)
- Knowledge organization

---

# Custom Modes

Users may create custom modes.

Examples:

- University
- Church Administration
- Ecommerce Operations
- Bryan AI Development

Custom modes are stored as configuration files.

---

# Mode Components

Each mode may define:

## Workspace

Applications to open.

---

## Memory Profile

Preferred memory sources.

---

## Plugin Profile

Enabled plugins.

---

## Automation Profile

Available workflows.

---

## Voice Profile

Voice preferences.

---

## Notification Profile

Notification behavior.

---

## AI Behavior

Examples:

- Conservative
- Balanced
- Proactive

Behavior changes never affect safety policies.

---

# Switching Modes

Modes may be activated through:

- Voice
- Chat
- Keyboard shortcut
- Dashboard
- Scheduler
- Automation

Examples:

> "Bryan, enter Coding Mode."

> "Activate Work Mode."

---

# Smart Suggestions

Bryan AI may suggest mode changes.

Example:

> "You opened VS Code, Docker Desktop, and your Bryan AI project. Would you like to switch to Coding Mode?"

Suggestions require user approval.

Bryan AI shall never switch modes automatically without explicit permission.

---

# Memory Integration

Modes influence retrieval—not storage.

Example:

Coding Mode prioritizes:

- Project Memory
- Procedural Memory
- Recent coding sessions

Research Mode prioritizes:

- Semantic Memory
- Documents
- Notes

The underlying memory remains unchanged.

---

# Automation Integration

Modes determine which automations are readily available.

Example:

Work Mode:

- Restore workspace
- Open development tools
- Start local servers

Focus Mode:

- Disable distracting automations
- Silence notifications

Safety policies remain unchanged.

---

# Plugin Integration

Modes prioritize plugins.

Example:

Coding Mode:

- Git Plugin
- Docker Plugin
- VS Code Plugin

Research Mode:

- Browser Plugin
- Notes Plugin
- Document Plugin

Plugins remain independently installable.

---

# Event Bus Integration

The Mode System publishes events including:

- ModeLoaded
- ModeActivated
- ModeChanged
- ModeDeactivated

Subsystems react to these events to update their configuration.

---

# Interfaces

The Mode System exposes interfaces including:

- load()
- activate()
- deactivate()
- validate()
- getCurrentMode()
- listModes()
- createMode()
- updateMode()
- deleteMode()

The AI Agent interacts with the Mode Manager through these interfaces.

---

# Security

The Mode System shall:

- Never change confirmation policies.
- Never elevate permissions.
- Never enable disabled plugins without permission.
- Never execute actions automatically.

Modes configure behavior—not authority.

---

# Performance Goals

| Metric | Target |
|----------|---------|
| Mode Load | < 200 ms |
| Mode Activation | < 500 ms |
| Configuration Update | < 100 ms |
| Plugin Reconfiguration | < 300 ms |
| Memory Profile Switch | < 100 ms |

These values guide future optimization.

---

# Future Expansion

Future versions may support:

- Context-aware mode suggestions
- Location-aware modes (optional)
- Calendar-triggered modes
- Multi-device synchronization
- Collaborative team modes
- AI-generated mode templates

All future capabilities must preserve user control.

---

# Design Principles

The Mode System shall remain:

- Modular
- Predictable
- Configurable
- Explainable
- Event-driven
- Replaceable
- User-controlled

Modes should simplify work, never complicate it.

---

# Guiding Principle

> Bryan AI adapts to the user's workflow without changing who it is.

Modes configure the environment, not the intelligence. The AI Agent remains consistent, while the Mode System tailors Bryan AI to the task at hand.

---

## Document Status

| Item | Value |
|------|-------|
| Version | 1.0 |
| Status | **Approved** |
| Owner | Bryan & Panther |
| Last Updated | 2026-06-30 |
| Phase | Phase 0 – Foundation |
| Next Review | Before implementation of the `mode-system` package or upon significant architectural changes. |