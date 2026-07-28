> **Document:** Technology Stack & Decisions
> **Version:** 1.0
> **Status:** Approved
> **Owner:** Bryan & Panther
> **Last Updated:** 2026-06-30
> **Phase:** Phase 0 – Foundation

# 03 – Technology Stack & Decisions

## Purpose

This document defines the technology choices for Bryan AI.

Each technology listed here has been selected based on the project's guiding principles:

- Local First
- Privacy First
- Modularity
- Replaceability
- Maintainability
- Long-Term Stability

This document summarizes the selected technologies and the rationale behind each decision. Detailed discussions and future changes will be recorded in the project's Architecture Decision Records (ADRs).

---

# Desktop Shell

## Electron ✅

### Why

- Excellent Windows support
- Mature ecosystem
- Strong native API access
- React integration
- Proven scalability (VS Code, Discord, Slack)

### Alternatives Considered

- Tauri
- Neutralino

### Decision

Approved.

---

# User Interface

## Framework

### React ✅

Chosen for its mature ecosystem, component model, and seamless integration with Electron.

---

## Language

### TypeScript ✅

Bryan AI adopts TypeScript across the entire project to maximize type safety and code sharing.

---

## Styling

### Tailwind CSS ✅

Reasons:

- Rapid UI development
- Consistent design language
- Easy theming
- Excellent developer experience

---

## Component Library

### shadcn/ui ✅

Reasons:

- Components remain part of the project codebase
- Highly customizable
- Excellent accessibility
- No vendor lock-in

---

## Icons

### Lucide React ✅

Reasons:

- Lightweight
- Beautiful
- Tree-shakable
- Consistent design language

---

# Core Agent

## Runtime

### Node.js ✅

Provides a stable JavaScript runtime for the AI Agent and backend services.

---

## Programming Language

### TypeScript ✅

Using a single language across:

- Desktop
- Agent
- Automation
- API
- Shared Packages

reduces complexity and improves maintainability.

---

# AI Layer

## Local Inference Runtime

### Ollama ✅

Reasons:

- Local-first
- Easy model management
- Excellent developer experience
- Model abstraction
- Active community

---

## Default Local Model

### Qwen3 8B ✅

Reasons:

- Strong reasoning capabilities
- Efficient local execution
- Excellent coding performance
- Easily replaceable

Future supported models may include:

- Llama
- DeepSeek
- Gemma
- Mistral

The architecture shall never depend on a specific model.

---

# Memory Layer

## Structured Memory

### SQLite 🟡

Stores:

- User preferences
- Settings
- Tasks
- Modes
- Sessions
- Tool configuration

Reason:

Reliable, lightweight, serverless, and perfect for local structured storage.

---

## Semantic Memory

### LanceDB 🟡

Purpose:

Stores embeddings for semantic search and contextual memory retrieval.

Reasons:

- Local-first
- Fast vector search
- Modern architecture
- Good Python and JavaScript support

Alternative:

- ChromaDB

---

# Voice Layer

## Speech-to-Text

### faster-whisper ✅

Reasons:

- Excellent transcription accuracy
- Runs locally
- Fast inference

---

## Text-to-Speech

### Piper ✅

Reasons:

- Offline
- Natural sounding voices
- Lightweight

---

## Wake Word Detection

### OpenWakeWord ✅

Reasons:

- Local inference
- Custom wake words
- Designed for offline assistants

---

# Vision Layer

## OCR

### Tesseract OCR 🟡

Purpose:

Extract text from screenshots and images.

---

## Image Understanding

### Qwen-VL 🔵 (Future)

Planned for advanced desktop understanding and multimodal reasoning.

---

## Screen Capture

Electron Desktop APIs

Used for screenshot acquisition and desktop context analysis.

---

# Automation Layer

## Runtime

### Node.js ✅

Provides the execution environment for automation tasks.

---

## Windows Integration

### PowerShell ✅

Used for:

- Process management
- System configuration
- Native Windows automation

---

## Keyboard & Mouse Automation

### Nut.js 🟡

Reasons:

- Modern
- Cross-platform
- Maintained

Alternative:

- RobotJS

---

## Process Management

### Node child_process

Used to launch and monitor applications.

---

## File Watching

### Chokidar

Used to monitor filesystem changes.

---

# Local API

## Fastify ✅

Reasons:

- High performance
- Excellent TypeScript support
- Plugin architecture
- Lightweight

Alternative:

- Express

---

# Repository Tooling

## Package Manager

### pnpm ✅

Reasons:

- Fast
- Efficient disk usage
- Excellent monorepo support

---

## Monorepo

### Turborepo ✅

Reasons:

- Fast incremental builds
- Package caching
- Excellent developer experience

Alternative:

- Nx

---

# Testing

## Unit Testing

### Vitest ✅

---

## Integration Testing

### Vitest ✅

---

## End-to-End Testing

### Playwright ✅

Reasons:

Reliable browser and desktop testing.

---

# Code Quality

## Linting

### ESLint ✅

---

## Formatting

### Prettier ✅

---

## Git Hooks

### Husky ✅

---

## Commit Validation

### Commitlint 🟡

---

# Logging

## Pino ✅

Reasons:

- Fast
- Structured logging
- Production ready

---

# Configuration

## Environment Variables

### dotenv ✅

---

## Configuration Validation

### Zod ✅

Reasons:

Runtime validation of configuration and environment variables.

---

# Build System

## Electron Builder ✅

Used to package Bryan AI for desktop distribution.

---

# Plugin System

Plugins shall use:

- JSON Manifest
- Permission declarations
- Versioning
- Dependency declarations
- Lifecycle hooks

Plugin Lifecycle:

1. Install
2. Validate
3. Register
4. Load
5. Enable
6. Disable
7. Unload

---

# Technology Status

| Layer | Technology | Status |
|---------|------------|--------|
| Desktop | Electron | ✅ Approved |
| UI Framework | React | ✅ Approved |
| Language | TypeScript | ✅ Approved |
| Styling | Tailwind CSS | ✅ Approved |
| Components | shadcn/ui | ✅ Approved |
| Icons | Lucide React | ✅ Approved |
| Runtime | Node.js | ✅ Approved |
| LLM Runtime | Ollama | ✅ Approved |
| Default Model | Qwen3 8B | ✅ Approved |
| Structured Memory | SQLite | 🟡 Provisional |
| Semantic Memory | LanceDB | 🟡 Provisional |
| STT | faster-whisper | ✅ Approved |
| TTS | Piper | ✅ Approved |
| Wake Word | OpenWakeWord | ✅ Approved |
| OCR | Tesseract OCR | 🟡 Provisional |
| Vision Model | Qwen-VL | 🔵 Future |
| Automation | PowerShell | ✅ Approved |
| Keyboard & Mouse | Nut.js | 🟡 Evaluation |
| Local API | Fastify | ✅ Approved |
| Package Manager | pnpm | ✅ Approved |
| Monorepo | Turborepo | ✅ Approved |
| Testing | Vitest | ✅ Approved |
| E2E Testing | Playwright | ✅ Approved |
| Logging | Pino | ✅ Approved |
| Configuration | Zod | ✅ Approved |
| Build | Electron Builder | ✅ Approved |

---

# Technology Philosophy

Bryan AI adopts technologies based on:

- Reliability
- Long-term maintainability
- Community support
- Performance
- Architectural fit

Technologies are **not** selected because they are new or trendy.

Every technology should remain replaceable.

The architecture must never become dependent on a specific framework, AI model, or vendor.

---

## Document Status

| Item | Value |
|------|-------|
| Version | 1.0 |
| Status | Approved |
| Owner | Bryan & Panther |
| Last Updated | 2026-06-30 |
| Phase | Phase 0 – Foundation |
| Next Review | Only when a technology decision changes or a new ADR supersedes an existing choice. |