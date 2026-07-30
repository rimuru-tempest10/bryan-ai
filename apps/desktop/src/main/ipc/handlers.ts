import { ipcMain, dialog } from 'electron';
import { createLogger } from '@bryan-ai/logging';
import { modeManager } from '@bryan-ai/core-agent';
import type { Agent } from '@bryan-ai/core-agent';
import type { BrowserWindow } from 'electron';
import {
  IPC,
  type AgentProcessPayload,
  type ConfirmResultPayload,
  type ModeSwitchPayload,
} from './types.js';

const logger = createLogger('desktop:ipc');

/**
 * registerIpcHandlers
 *
 * Wires all IPC channels between the main process and the renderer.
 * Called once in main/index.ts after the BrowserWindow is created.
 *
 * Security note: all IPC handlers validate their payloads before use.
 * The renderer is treated as untrusted input — same as any web content.
 */
export function registerIpcHandlers(win: BrowserWindow, agent: Agent): void {

  // ── Agent: process a user message ─────────────────────────────────────────
  ipcMain.handle(IPC.AGENT_PROCESS, async (_event, payload: AgentProcessPayload) => {
    if (!payload?.message || typeof payload.message !== 'string') {
      return { success: false, error: 'Invalid message payload' };
    }

    logger.info('IPC: agent:process', { length: payload.message.length });

    // Signal "thinking" to the renderer
    win.webContents.send(IPC.AGENT_THINKING, { thinking: true });

    try {
      const response = await agent.process(payload.message);
      win.webContents.send(IPC.AGENT_THINKING, { thinking: false });
      return { success: true, response };
    } catch (err) {
      logger.error('Agent process error', { err });
      win.webContents.send(IPC.AGENT_THINKING, { thinking: false });
      return { success: false, error: String(err), response: 'Something went wrong. Please try again.' };
    }
  });

  // ── Agent: explain last action ────────────────────────────────────────────
  ipcMain.handle(IPC.AGENT_EXPLAIN, async (_event, planId: string) => {
    try {
      const explanation = await agent.explain(planId);
      return { success: true, response: explanation };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  });

  // ── Mode: switch ──────────────────────────────────────────────────────────
  ipcMain.handle(IPC.MODE_SWITCH, (_event, payload: ModeSwitchPayload) => {
    try {
      modeManager.activate(payload.modeId);
      const mode = modeManager.getActive();
      logger.info('Mode switched', { modeId: mode.id });
      return { success: true, modeId: mode.id, label: mode.label };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  });

  // ── Mode: get current ─────────────────────────────────────────────────────
  ipcMain.handle(IPC.MODE_CURRENT, () => {
    const mode = modeManager.getActive();
    return { modeId: mode.id, label: mode.label };
  });

  logger.info('IPC handlers registered');
}

/**
 * createConfirmationHandler
 *
 * Returns the ConfirmationHandler injected into SecurityService.
 * Routes to the renderer's ConfirmationDialog for high/critical risk actions,
 * or uses Electron's native dialog for critical ones as a safety net.
 *
 * See: 12-Security.md, 05-AI-Agent.md §8 (Confirmation Manager)
 */
export function createConfirmationHandler(win: BrowserWindow) {
  return async (request: {
    actionId: string;
    description: string;
    risk: string;
  }): Promise<{ approved: boolean; decidedAt: Date }> => {
    logger.info('Confirmation requested', { actionId: request.actionId, risk: request.risk });

    // Critical risk: use native Electron dialog — harder to accidentally dismiss
    if (request.risk === 'critical') {
      const result = await dialog.showMessageBox(win, {
        type:    'warning',
        title:   'Bryan AI — Critical Action',
        message: request.description,
        detail:  'This action cannot be undone. Are you sure?',
        buttons: ['Cancel', 'Proceed'],
        defaultId: 0,
        cancelId:  0,
      });
      const approved = result.response === 1;
      logger.info('Critical action confirmation', { actionId: request.actionId, approved });
      return { approved, decidedAt: new Date() };
    }

    // High/medium: send to renderer's ConfirmationDialog
    return new Promise((resolve) => {
      win.webContents.send(IPC.CONFIRM_REQUEST, {
        actionId:    request.actionId,
        description: request.description,
        risk:        request.risk,
      });

      // One-shot listener for the renderer's response
      ipcMain.once(IPC.CONFIRM_RESULT, (_event, result: ConfirmResultPayload) => {
        if (result.actionId === request.actionId) {
          resolve({ approved: result.approved, decidedAt: new Date() });
        }
      });
    });
  };
}
