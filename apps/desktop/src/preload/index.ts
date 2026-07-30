/**
 * Preload script — contextBridge API.
 *
 * This is the ONLY way the renderer (React) communicates with the main process.
 * nodeIntegration is OFF — the renderer is sandboxed like a web page.
 *
 * Exposes `window.bryan` to the renderer with typed, named methods.
 * The renderer imports nothing from Electron or Node directly.
 *
 * See: 06-System-Architecture.md §2 (Presentation layer isolation)
 */

import { contextBridge, ipcRenderer } from 'electron';
import type {
  AgentProcessPayload,
  AgentResponsePayload,
  AgentThinkingPayload,
  ConfirmRequestPayload,
  ConfirmResultPayload,
  ModeCurrentPayload,
  ModeSwitchPayload,
  StatusUpdatePayload,
} from '../main/ipc/types.js';
import { IPC } from '../main/ipc/types.js';

// ── API exposed to the renderer ───────────────────────────────────────────────

const bryanAPI = {
  // Agent
  process: (message: string) =>
    ipcRenderer.invoke(IPC.AGENT_PROCESS, { message } satisfies AgentProcessPayload),

  explain: (planId: string) =>
    ipcRenderer.invoke(IPC.AGENT_EXPLAIN, planId),

  // Confirmation (renderer → main: send the user's decision)
  confirmResult: (result: ConfirmResultPayload) =>
    ipcRenderer.send(IPC.CONFIRM_RESULT, result),

  // Modes
  switchMode: (modeId: string) =>
    ipcRenderer.invoke(IPC.MODE_SWITCH, { modeId } satisfies ModeSwitchPayload),

  getCurrentMode: (): Promise<ModeCurrentPayload> =>
    ipcRenderer.invoke(IPC.MODE_CURRENT),

  // ── Event listeners (main → renderer) ──────────────────────────────────────

  onResponse: (cb: (payload: AgentResponsePayload) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, payload: AgentResponsePayload) => cb(payload);
    ipcRenderer.on(IPC.AGENT_RESPONSE, handler);
    return () => ipcRenderer.removeListener(IPC.AGENT_RESPONSE, handler);
  },

  onThinking: (cb: (payload: AgentThinkingPayload) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, payload: AgentThinkingPayload) => cb(payload);
    ipcRenderer.on(IPC.AGENT_THINKING, handler);
    return () => ipcRenderer.removeListener(IPC.AGENT_THINKING, handler);
  },

  onConfirmRequest: (cb: (payload: ConfirmRequestPayload) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, payload: ConfirmRequestPayload) => cb(payload);
    ipcRenderer.on(IPC.CONFIRM_REQUEST, handler);
    return () => ipcRenderer.removeListener(IPC.CONFIRM_REQUEST, handler);
  },

  onStatusUpdate: (cb: (payload: StatusUpdatePayload) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, payload: StatusUpdatePayload) => cb(payload);
    ipcRenderer.on(IPC.STATUS_UPDATE, handler);
    return () => ipcRenderer.removeListener(IPC.STATUS_UPDATE, handler);
  },
};

contextBridge.exposeInMainWorld('bryan', bryanAPI);

// ── Type declaration for renderer ─────────────────────────────────────────────
// This lets TypeScript in the renderer know what window.bryan looks like.
export type BryanAPI = typeof bryanAPI;
