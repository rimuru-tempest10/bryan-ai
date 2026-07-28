import { spawn } from 'node:child_process';
import { eventBus } from '@bryan-ai/event-bus';
import { createLogger } from '@bryan-ai/logging';
import type { RiskLevel } from '@bryan-ai/shared';

const logger = createLogger('automation');

// ── Types ─────────────────────────────────────────────────────────────────────

export interface AutomationStep {
  /** Human-readable label for this step. */
  label: string;
  /** Which action category this step belongs to. */
  type: 'app_launch' | 'file_op' | 'shell' | 'window' | 'workflow';
  /** Risk classification — evaluated by the Agent before calling execute(). */
  risk: RiskLevel;
  /** Action-specific payload. */
  payload: Record<string, unknown>;
}

export interface AutomationPlan {
  workflowId: string;
  steps: AutomationStep[];
}

export interface AutomationResult {
  workflowId: string;
  success: boolean;
  completedSteps: number;
  totalSteps: number;
  error?: string;
}

// ── AutomationService ─────────────────────────────────────────────────────────

/**
 * AutomationService
 *
 * Executes approved automation plans.
 *
 * Architecture rule (09-Automation.md, 06-System-Architecture.md §9):
 * - Never interprets intent — that belongs to the AI Agent.
 * - Never calls the OS directly without going through the Security Service
 *   (the Agent/Tool Manager ensures this before calling execute()).
 * - Always publishes lifecycle events to the Event Bus.
 * - Fails safely: stops at the first failed step and reports cleanly.
 *
 * Phase 1 scope: app launching (spawn) and shell commands via child_process.
 * Keyboard/mouse automation (Nut.js) deferred to Phase 2 pending ADR evaluation.
 */
export class AutomationService {
  private readonly running = new Map<string, boolean>();

  /**
   * Execute a pre-approved automation plan.
   * Steps are executed sequentially — if one fails, execution halts.
   */
  async execute(plan: AutomationPlan): Promise<AutomationResult> {
    logger.info('Automation started', { workflowId: plan.workflowId, steps: plan.steps.length });
    void eventBus.publish('Automation_Started', {
      workflowId: plan.workflowId,
      steps: plan.steps.length,
    });

    this.running.set(plan.workflowId, true);
    let completedSteps = 0;

    for (const step of plan.steps) {
      if (!this.running.get(plan.workflowId)) {
        // Cancelled mid-run
        void eventBus.publish('Automation_Cancelled', { workflowId: plan.workflowId });
        return { workflowId: plan.workflowId, success: false, completedSteps, totalSteps: plan.steps.length, error: 'CANCELLED' };
      }

      try {
        await this.executeStep(step);
        completedSteps++;
      } catch (err) {
        const error = String(err);
        logger.error('Step failed', { workflowId: plan.workflowId, step: step.label, error });
        void eventBus.publish('Automation_Failed', { workflowId: plan.workflowId, error });
        this.running.delete(plan.workflowId);
        return { workflowId: plan.workflowId, success: false, completedSteps, totalSteps: plan.steps.length, error };
      }
    }

    this.running.delete(plan.workflowId);
    logger.info('Automation completed', { workflowId: plan.workflowId });
    void eventBus.publish('Automation_Completed', { workflowId: plan.workflowId });
    return { workflowId: plan.workflowId, success: true, completedSteps, totalSteps: plan.steps.length };
  }

  /** Cancel a running workflow. */
  cancel(workflowId: string): void {
    if (this.running.has(workflowId)) {
      this.running.set(workflowId, false);
      logger.info('Automation cancel requested', { workflowId });
    }
  }

  // ── Step dispatch ─────────────────────────────────────────────────────────

  private async executeStep(step: AutomationStep): Promise<void> {
    logger.debug('Executing step', { label: step.label, type: step.type });

    switch (step.type) {
      case 'app_launch': return this.launchApp(step.payload);
      case 'shell':      return this.runShell(step.payload);
      case 'file_op':    // Phase 1: not yet implemented — safe no-op
      case 'window':
      case 'workflow':
        logger.warn('Step type not yet implemented', { type: step.type });
        return;
    }
  }

  private launchApp(payload: Record<string, unknown>): Promise<void> {
    const app = payload['executable'] as string;
    const args = (payload['args'] as string[] | undefined) ?? [];
    if (!app) throw new Error('launchApp: missing executable');

    return new Promise((resolve, reject) => {
      const child = spawn(app, args, { detached: true, stdio: 'ignore' });
      child.on('error', reject);
      // Detach immediately — we don't wait for the app to close
      child.unref();
      resolve();
    });
  }

  private runShell(payload: Record<string, unknown>): Promise<void> {
    const command = payload['command'] as string;
    if (!command) throw new Error('runShell: missing command');

    return new Promise((resolve, reject) => {
      // Windows: PowerShell; future: cross-platform adapter
      const child = spawn('powershell.exe', ['-Command', command], { stdio: 'pipe' });
      let stderr = '';
      child.stderr?.on('data', (d: Buffer) => { stderr += d.toString(); });
      child.on('close', (code) => {
        if (code !== 0) reject(new Error(`Shell command exited ${code}: ${stderr}`));
        else resolve();
      });
      child.on('error', reject);
    });
  }
}

export const automationService = new AutomationService();
