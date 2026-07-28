> **Document:** Memory System
> **Version:** 1.0
> **Status:** Approved
> **Owner:** Bryan & Panther
> **Last Updated:** 2026-06-30
> **Phase:** Phase 0 – Foundation

# 06 – Memory System

## Purpose

The Memory System gives Bryan AI continuity.

It enables Bryan AI to remember relevant information across conversations, projects, and sessions while ensuring that all stored information remains fully under the user's control.

Without memory, Bryan AI behaves like a stateless chatbot.

With memory, Bryan AI becomes a long-term work partner capable of learning preferences, restoring workflows, and providing contextual assistance over time.

---

# Philosophy

Memory exists to assist—not to surveil.

Bryan AI remembers only information that provides value to the user.

Every piece of persistent memory must remain:

- Inspectable
- Editable
- Exportable
- Deletable

The user owns their memory.

---

# Architecture Reference

| Property | Value |
|----------|-------|
| Architecture Layer | Services |
| Primary Consumers | AI Agent, Automation System, Voice System, Vision System, Plugins |
| Lifecycle Stages | Memory Retrieval, Memory Update |
| Dependencies | SQLite, Qdrant (Vector Store), Event Bus, Configuration Service |
| Emits Events | Yes |

Refer to **04 – System Architecture** for subsystem interactions.

---

# Responsibilities

The Memory System shall:

- Persist information across sessions.
- Retrieve relevant context automatically.
- Rank memories by relevance.
- Summarize large memory collections.
- Learn user preferences.
- Remember workflows.
- Store project knowledge.
- Forget information upon request.
- Protect user privacy.
- Explain why a memory was recalled.

---

# Non-Responsibilities

The Memory System shall never:

- Make decisions.
- Execute tools.
- Modify operating system resources.
- Perform reasoning.
- Render user interfaces.

Those responsibilities belong to other subsystems.

---

# Memory Hierarchy

Bryan AI organizes memory into multiple specialized layers.

```
Working Memory
        │
Conversation Memory
        │
Session Memory
        │
Episodic Memory
        │
Semantic Memory
        │
Preference Memory
        │
Procedural Memory
        │
Project Memory
```

Each layer has a distinct responsibility.

---

# Memory Types

## Working Memory

Temporary information currently being used during reasoning.

Examples:

- Current task
- Active plan
- Temporary variables

Working Memory exists only during execution.

---

## Conversation Memory

Stores information relevant to the current conversation.

Examples:

- Previous messages
- Clarifications
- Current discussion

Conversation Memory expires when appropriate.

---

## Session Memory

Stores information for the duration of a working session.

Examples:

- Open projects
- Active documents
- Current workflow

---

## Episodic Memory

Stores historical events.

Examples:

- Yesterday's work
- Completed tasks
- Previous conversations

Used to answer questions such as:

> "What did I work on yesterday?"

---

## Semantic Memory

Stores durable knowledge.

Examples:

- Programming languages
- Architecture decisions
- Coding conventions
- Frequently referenced concepts

Semantic Memory evolves over time.

---

## Preference Memory

Stores user preferences.

Examples:

- Preferred editor
- Preferred framework
- Coding style
- Theme preference
- Communication style

Preferences are fully editable.

---

## Procedural Memory

Stores learned workflows.

Examples:

- Deployment process
- Build process
- Development routine
- Testing workflow

Procedural Memory allows Bryan AI to automate repetitive work.

---

## Project Memory

Each project maintains isolated memory.

Examples:

- Bryan AI
- Church Accounting
- Ecommerce Dashboard

Project memories remain independent while allowing global knowledge sharing when appropriate.

---

# Memory Lifecycle

Every memory follows the same lifecycle.

```
Observe
    │
Evaluate
    │
Store
    │
Index
    │
Retrieve
    │
Rank
    │
Update
    │
Forget
```

Not every memory reaches every stage.

---

# Retrieval Strategy

Memory retrieval considers multiple factors.

- Semantic similarity
- Current project
- Current mode
- User preferences
- Recency
- Frequency of use
- Importance
- Context relevance

Semantic similarity alone shall never determine retrieval.

---

# Memory Ranking

When multiple memories match a request, they are ranked according to:

1. Context relevance
2. Current project
3. Current mode
4. Recency
5. Frequency
6. Confidence
7. User preferences

The highest-ranked memories are presented to the AI Agent.

---

# Memory Metadata

Every stored memory should include metadata such as:

- Unique Identifier
- Creation Date
- Last Updated
- Source
- Confidence Score
- Tags
- Related Project
- Related Mode
- Importance Level

Metadata improves retrieval quality while remaining invisible unless requested.

---

# Memory Sources

The Memory System may receive information from:

- AI Agent
- Voice System
- Vision System
- Automation System
- Plugin System
- User Conversations
- Documents
- Calendar (future)
- External integrations (future)

All sources must respect the project's privacy principles.

---

# Privacy Levels

Memory can exist at different privacy levels.

## Temporary

Automatically discarded after execution.

## Session

Persists only during the current working session.

## Persistent

Stored until the user modifies or deletes it.

## Sensitive

Requires explicit user approval before storage.

Examples include:

- Credentials
- Financial information
- Personal documents

---

# User Control

The user shall always be able to:

- View stored memory.
- Search memory.
- Edit memory.
- Delete memory.
- Export memory.
- Import memory.

No hidden or inaccessible memory shall exist.

---

# Forgetting

Bryan AI supports multiple forgetting mechanisms.

## Manual Deletion

The user permanently deletes selected memories.

---

## Forget by Request

Examples:

- "Forget my Wi-Fi password."
- "Forget this conversation."

---

## Archive

Inactive memories may be archived without deletion.

---

## Expiration

Temporary memories may expire automatically.

Persistent memories never expire unless configured by the user.

---

# Storage Architecture

The Memory System uses multiple storage technologies.

| Storage | Purpose |
|----------|----------|
| SQLite | Structured data |
| Qdrant | Semantic vector search |
| File System | Attachments and large files |

Each storage component has a clearly defined responsibility.

---

# Interfaces

The Memory System exposes service interfaces including:

- Store()
- Retrieve()
- Search()
- Update()
- Forget()
- Summarize()
- Export()
- Import()

Other subsystems communicate exclusively through these interfaces.

---

# Event Bus Integration

The Memory System communicates through the Event Bus.

Example events include:

- MemoryCreated
- MemoryUpdated
- MemoryDeleted
- MemoryRetrieved

No subsystem should depend directly on Memory internals.

---

# Explainability

Whenever memory influences a response, Bryan AI should be capable of explaining:

- Why the memory was retrieved.
- Which memory influenced the response.
- Why it was considered relevant.

Explainability supports transparency and user trust.

---

# Security

The Memory System shall:

- Encrypt sensitive stored information when appropriate.
- Never transmit memory without explicit user approval.
- Respect all Constitution privacy principles.
- Support secure export and deletion.

---

# Future Expansion

Future versions may include:

- Knowledge Graph
- Memory Consolidation
- Memory Compression
- Cross-device Synchronization
- Cloud Backup (optional)
- Collaborative Memory

These capabilities shall remain optional and preserve the local-first philosophy.

---

# Design Principles

The Memory System shall remain:

- Local-first
- Modular
- Explainable
- Searchable
- Replaceable
- Privacy-focused
- User-controlled

---

# Guiding Principle

> Bryan AI remembers so the user doesn't have to.

Memory exists to reduce cognitive load while preserving user ownership and privacy.

---

## Document Status

| Item | Value |
|------|-------|
| Version | 1.0 |
| Status | **Approved** |
| Owner | Bryan & Panther |
| Last Updated | 2026-06-30 |
| Phase | Phase 0 – Foundation |
| Next Review | Before implementation of the `memory-system` package or upon significant architectural changes. |