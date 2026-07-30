/**
 * IPC channel constants and payload types.
 *
 * Single source of truth for all communication between:
 *   Main process (Node/Electron) ↔ Renderer (React)
 *
 * Architecture rule: the renderer never imports Node/Electron APIs directly.
 * Everything goes through these channels via the preload contextBridge.
 *
 * See: 06-System-Architecture.md §2 (Presentation layer)
 */

// ── Channel names ─────────────────────────────────────────────────────────────

export const IPC = {
  // Agent
  AGENT_PROCESS:   'agent:process',
  AGENT_RESPONSE:  'agent:response',
  AGENT_EXPLAIN:   'agent:explain',
  AGENT_THINKING:  'agent:thinking',

  // Confirmation dialog
  CONFIRM_REQUEST: 'security:confirm-request',
  CONFIRM_RESULT:  'security:confirm-result',

  // Mode
  MODE_SWITCH:     'mode:switch',
  MODE_CURRENT:    'mode:current',

  // Status
  STATUS_UPDATE:   'status:update',

  // Config
  CONFIG_GET:      'config:get',
  CONFIG_SET:      'config:set',
} as const;

// ── Payload types ─────────────────────────────────────────────────────────────

export interface AgentProcessPayload {
  message: string;
}

export interface AgentResponsePayload {
  response: string;
  planId?: string;
  success: boolean;
  error?: string;
}

export interface AgentThinkingPayload {
  thinking: boolean;
}

export interface ConfirmRequestPayload {
  actionId:    string;
  description: string;
  risk:        'safe' | 'medium' | 'high' | 'critical';
}

export interface ConfirmResultPayload {
  actionId: string;
  approved: boolean;
}

export interface ModeSwitchPayload {
  modeId: string;
}

export interface ModeCurrentPayload {
  modeId: string;
  label:  string;
}

export interface StatusUpdatePayload {
  ollamaReady:  boolean;
  memoryReady:  boolean;
  pluginsReady: boolean;
}
