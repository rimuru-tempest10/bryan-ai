import { eventBus } from '@bryan-ai/event-bus';
import { createLogger } from '@bryan-ai/logging';
import type { ExecutionPlan, PlanStep, ToolResult, IToolManager, IHostBridge } from '../interfaces/index.js';

const logger = createLogger('core-agent:executor');

export interface ExecutionResult {
  planId: string;
  success: boolean;
  stepResults: Array<{ stepId: string; result: ToolResult }>;
  error?: string;
}

/**
 * Executor
 *
 * Steps 6–10 of the Agent Lifecycle (05-AI-Agent.md §8–§10).
 *
 * Responsibilities:
 * - Classify each step's risk → safe (auto-run) or requires-confirmation.
 * - Route confirmation requests to the host bridge (the UI).
 * - Invoke the Tool Manager for each approved step.
 * - Publish lifecycle events at each stage.
 * - Return a full ExecutionResult for the Explainer and Memory layers.
 *
 * Architecture rule (06-System-Architecture.md §9):
 * The Executor reaches the OS ONLY through IToolManager — never directly.
 */
export class Executor {
  constructor(
    private readonly toolManager: IToolManager,
    private readonly hostBridge: IHostBridge
  ) {}

  async execute(plan: ExecutionPlan): Promise<ExecutionResult> {
    logger.info('Execution started', { planId: plan.planId, steps: plan.steps.length });
    void eventBus.publish('Agent_ExecutionStarted', { planId: plan.planId });

    const stepResults: Array<{ stepId: string; result: ToolResult }> = [];

    for (const step of plan.steps) {
      // Confirmation gate
      if (step.requiresConfirmation) {
        void eventBus.publish('Agent_ConfirmationNeeded', {
          planId: plan.planId,
          stepId: step.stepId,
          description: step.label,
          risk: step.risk,
        });

        const approved = await this.hostBridge.requestConfirmation(step.label, step.risk);

        void eventBus.publish('Agent_ConfirmationResult', {
          planId: plan.planId,
          stepId: step.stepId,
          approved,
        });

        if (!approved) {
          logger.info('Step rejected by user — halting plan', { planId: plan.planId, stepId: step.stepId });
          void eventBus.publish('Agent_ExecutionCompleted', { planId: plan.planId, success: false });
          return {
            planId: plan.planId,
            success: false,
            stepResults,
            error: `User rejected step: "${step.label}"`,
          };
        }
      }

      // Tool execution
      const result = await this.executeStep(step);
      stepResults.push({ stepId: step.stepId, result });

      if (!result.success) {
        logger.warn('Step failed — halting plan', { planId: plan.planId, stepId: step.stepId, error: result.error });
        void eventBus.publish('Agent_ExecutionCompleted', { planId: plan.planId, success: false });
        return { planId: plan.planId, success: false, stepResults, error: result.error };
      }
    }

    logger.info('Execution completed', { planId: plan.planId });
    void eventBus.publish('Agent_ExecutionCompleted', { planId: plan.planId, success: true });
    return { planId: plan.planId, success: true, stepResults };
  }

  private async executeStep(step: PlanStep): Promise<ToolResult> {
    logger.debug('Executing step', { stepId: step.stepId, capability: step.capability });

    if (!this.toolManager.hasCapability(step.capability)) {
      return {
        success: false,
        output: `No tool available for capability "${step.capability}".`,
        error: 'CAPABILITY_NOT_FOUND',
      };
    }

    return this.toolManager.execute(step.capability, { params: step.params });
  }
}
