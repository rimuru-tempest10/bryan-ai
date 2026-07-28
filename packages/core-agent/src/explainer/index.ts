import { createLogger } from '@bryan-ai/logging';
import type { ExecutionPlan } from '../interfaces/index.js';
import type { ExecutionResult } from '../executor/index.js';
import type { ILLMRuntime } from '../intent/index.js';

const logger = createLogger('core-agent:explainer');

/**
 * Explainer
 *
 * Step 11 of the Agent Lifecycle (05-AI-Agent.md §12 — Explainability).
 *
 * Responsibility:
 * - On request, produce a human-readable explanation of:
 *   - Why a plan was generated.
 *   - Which tools were selected and why.
 *   - What happened during execution.
 *   - Why a step failed.
 *
 * Explainability is a constitutional requirement (04-Constitution.md, NFR-8).
 */
export class Explainer {
  constructor(private readonly llm: ILLMRuntime) {}

  async explainPlan(plan: ExecutionPlan): Promise<string> {
    logger.debug('Explaining plan', { planId: plan.planId });

    const systemPrompt = `
You are the explainability layer of Bryan AI.
Explain the following execution plan to the user in plain, friendly language.
Focus on WHAT will happen and WHY each step is needed.
Be concise — aim for 3-5 sentences.
`.trim();

    const planSummary = JSON.stringify({
      goal: plan.goal,
      steps: plan.steps.map((s) => ({ label: s.label, capability: s.capability, risk: s.risk })),
    });

    return this.llm.complete(systemPrompt, planSummary);
  }

  async explainResult(plan: ExecutionPlan, result: ExecutionResult): Promise<string> {
    logger.debug('Explaining result', { planId: plan.planId, success: result.success });

    const systemPrompt = `
You are the explainability layer of Bryan AI.
Summarise what happened after executing the plan, in plain friendly language.
If something failed, explain what went wrong and suggest what the user could do.
Be concise — 2-4 sentences.
`.trim();

    const summary = JSON.stringify({
      goal: plan.goal,
      success: result.success,
      completedSteps: result.stepResults.filter((s) => s.result.success).length,
      totalSteps: plan.steps.length,
      error: result.error ?? null,
    });

    return this.llm.complete(systemPrompt, summary);
  }
}
