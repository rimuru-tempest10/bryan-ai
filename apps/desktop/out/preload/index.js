"use strict";
const electron = require("electron");
const IPC = {
  // Agent
  AGENT_PROCESS: "agent:process",
  AGENT_RESPONSE: "agent:response",
  AGENT_EXPLAIN: "agent:explain",
  AGENT_THINKING: "agent:thinking",
  // Confirmation dialog
  CONFIRM_REQUEST: "security:confirm-request",
  CONFIRM_RESULT: "security:confirm-result",
  // Mode
  MODE_SWITCH: "mode:switch",
  MODE_CURRENT: "mode:current",
  // Status
  STATUS_UPDATE: "status:update"
};
const bryanAPI = {
  // Agent
  process: (message) => electron.ipcRenderer.invoke(IPC.AGENT_PROCESS, { message }),
  explain: (planId) => electron.ipcRenderer.invoke(IPC.AGENT_EXPLAIN, planId),
  // Confirmation (renderer → main: send the user's decision)
  confirmResult: (result) => electron.ipcRenderer.send(IPC.CONFIRM_RESULT, result),
  // Modes
  switchMode: (modeId) => electron.ipcRenderer.invoke(IPC.MODE_SWITCH, { modeId }),
  getCurrentMode: () => electron.ipcRenderer.invoke(IPC.MODE_CURRENT),
  // ── Event listeners (main → renderer) ──────────────────────────────────────
  onResponse: (cb) => {
    const handler = (_e, payload) => cb(payload);
    electron.ipcRenderer.on(IPC.AGENT_RESPONSE, handler);
    return () => electron.ipcRenderer.removeListener(IPC.AGENT_RESPONSE, handler);
  },
  onThinking: (cb) => {
    const handler = (_e, payload) => cb(payload);
    electron.ipcRenderer.on(IPC.AGENT_THINKING, handler);
    return () => electron.ipcRenderer.removeListener(IPC.AGENT_THINKING, handler);
  },
  onConfirmRequest: (cb) => {
    const handler = (_e, payload) => cb(payload);
    electron.ipcRenderer.on(IPC.CONFIRM_REQUEST, handler);
    return () => electron.ipcRenderer.removeListener(IPC.CONFIRM_REQUEST, handler);
  },
  onStatusUpdate: (cb) => {
    const handler = (_e, payload) => cb(payload);
    electron.ipcRenderer.on(IPC.STATUS_UPDATE, handler);
    return () => electron.ipcRenderer.removeListener(IPC.STATUS_UPDATE, handler);
  }
};
electron.contextBridge.exposeInMainWorld("bryan", bryanAPI);
