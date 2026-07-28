import type { AIBehavior, RiskLevel } from '@bryan-ai/shared';

/**
 * Bryan AI — Full Configuration Schema
 *
 * Every configurable value in the system lives here as a typed section.
 * Packages read their section via configService.get('sectionName').
 *
 * See: 03-Technology Stack & Decisions.md, 06-System-Architecture.md §3a
 */

// ── Agent ────────────────────────────────────────────────────────────────────

export interface AgentConfig {
  /** Ollama model tag, e.g. "qwen3:8b". Swappable without touching intent/planner (ADR-011). */
  model: string;
  /** Ollama base URL. */
  ollamaBaseUrl: string;
  /** Max tokens for a single LLM response. */
  maxTokens: number;
  /** Default AI behaviour profile. */
  defaultBehavior: AIBehavior;
  /** Auto-confirm actions at this risk level and below (no confirmation prompt). */
  autoConfirmUpTo: RiskLevel;
}

// ── Memory ───────────────────────────────────────────────────────────────────

export interface MemoryConfig {
  /** Absolute path to the SQLite database file. Resolved at runtime. */
  sqlitePath: string;
  /** Absolute path to the LanceDB directory. ADR-011: LanceDB, not Qdrant. */
  lanceDbPath: string;
  /** Max memories returned per retrieval query. */
  maxRetrievalResults: number;
  /** Days after which session memories are auto-archived. 0 = never. */
  sessionRetentionDays: number;
}

// ── Voice ────────────────────────────────────────────────────────────────────

export interface VoiceConfig {
  /** Voice is disabled by default — Phase 2 feature. */
  enabled: boolean;
  mode: 'push-to-talk' | 'wake-word' | 'manual' | 'silent';
  wakeWord: string;
  pushToTalkShortcut: string;
  inputDeviceId?: string;
  outputDeviceId?: string;
  playbackSpeed: number;
  volume: number;
  /** faster-whisper model size. */
  whisperModel: 'tiny' | 'base' | 'small' | 'medium' | 'large';
}

// ── Mode ─────────────────────────────────────────────────────────────────────

export interface ModeConfig {
  defaultModeId: string;
}

// ── Security ─────────────────────────────────────────────────────────────────

export interface SecurityConfig {
  requireAuth: boolean;
  /** Days to retain audit log entries. 0 = indefinitely. */
  auditRetentionDays: number;
}

// ── Root config ───────────────────────────────────────────────────────────────

export interface BryanConfig {
  agent: AgentConfig;
  memory: MemoryConfig;
  voice: VoiceConfig;
  mode: ModeConfig;
  security: SecurityConfig;
}

export const DEFAULT_CONFIG: BryanConfig = {
  agent: {
    model: 'qwen3:8b',
    ollamaBaseUrl: 'http://localhost:11434',
    maxTokens: 2048,
    defaultBehavior: 'balanced',
    autoConfirmUpTo: 'safe',
  },
  memory: {
    sqlitePath: '',       // resolved at runtime to user data dir
    lanceDbPath: '',      // resolved at runtime to user data dir
    maxRetrievalResults: 10,
    sessionRetentionDays: 30,
  },
  voice: {
    enabled: false,
    mode: 'push-to-talk',
    wakeWord: 'hey bryan',
    pushToTalkShortcut: 'Alt+Space',
    playbackSpeed: 1.0,
    volume: 1.0,
    whisperModel: 'base',
  },
  mode: {
    defaultModeId: 'work',
  },
  security: {
    requireAuth: false,
    auditRetentionDays: 90,
  },
};
