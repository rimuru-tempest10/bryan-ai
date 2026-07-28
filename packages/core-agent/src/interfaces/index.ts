/**
 * core-agent/interfaces
 *
 * Every interface the AI Agent depends on is defined here.
 * The Agent imports from this folder ONLY — never from concrete package implementations.
 * Concrete implementations are injected by apps/desktop at startup.
 *
 * This is the Dependency Inversion layer described in:
 * - 06-System-Architecture.md §3, §4 (Dependency Rules)
 * - 05-AI-Agent.md (Interfaces section)
 * - ADR-005 (Interface-first design)
 */

import type { MemoryType, IntentCategory, RiskLevel } from '@bryan-ai/shared';

// ── Memory interface ──────────────────────────────────────────────────────────

export interface MemoryEntry {
  id: string;
  type: MemoryType;
  content: string;
  createdAt: Date;
  tags?: string[];
  projectId?: string;
}

export interface IMemoryService {
  store(entry: Omit<MemoryEntry, 'id' | 'createdAt'>): Promise<MemoryEntry>;
  retrieve(query: string, limit?: number): Promise<MemoryEntry[]>;
  update(id: string, content: string): Promise<void>;
  forget(id: string): Promise<void>;
}

// ── Tool / Plugin interface ───────────────────────────────────────────────────

export interface ToolInput {
  params: Record<string, unknown>;
}

export interface ToolResult {
  success: boolean;
  output: string;
  data?: unknown;
  error?: string;
}

export interface IToolManager {
  hasCapability(capability: string): boolean;
  execute(capability: string, input: ToolInput): Promise<ToolResult>;
}

// ── Voice interface ───────────────────────────────────────────────────────────

export interface IVoiceService {
  speak(text: string): Promise<void>;
  stopSpeaking(): void;
}

// ── Vision interface ──────────────────────────────────────────────────────────

export interface IVisionService {
  captureScreen(): Promise<Buffer>;
  extractText(image: Buffer): Promise<string>;
}

// ── UI / host interface ───────────────────────────────────────────────────────

export interface IHostBridge {
  /** Show a confirmation dialog and return the user's choice. */
  requestConfirmation(message: string, risk: RiskLevel): Promise<boolean>;
  /** Send a text response to the UI. */
  sendResponse(text: string): void;
}

// ── Shared intent types ───────────────────────────────────────────────────────

export interface ResolvedIntent {
  category: IntentCategory;
  goal: string;
  confidence: number;
  rawInput: string;
}

export interface PlanStep {
  stepId: string;
  label: string;
  capability: string;
  params: Record<string, unknown>;
  risk: RiskLevel;
  requiresConfirmation: boolean;
}

export interface ExecutionPlan {
  planId: string;
  goal: string;
  steps: PlanStep[];
  estimatedRisk: RiskLevel;
  createdAt: Date;
}
