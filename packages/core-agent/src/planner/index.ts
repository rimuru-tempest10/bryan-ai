import { createLogger } from '@bryan-ai/logging';
import type { ResolvedIntent, ExecutionPlan, PlanStep } from '../interfaces/index.js';
import type { ILLMRuntime } from '../intent/index.js';
import type { RiskLevel } from '@bryan-ai/shared';

const logger = createLogger('core-agent:planner');

/**
 * Planner
 *
 * Step 5 of the Agent Lifecycle (05-AI-Agent.md §5 — Planning).
 *
 * Responsibility:
 * - Receive a ResolvedIntent.
 * - Produce an ExecutionPlan: ordered steps, each with a capability name,
 *   parameters, and a risk classification.
 *
 * The Planner reasons about WHAT to do and in WHAT order.
 * The Executor (executor/) decides HOW to do it and whether to confirm.
 *
 * The LLMRuntime is injected — Planner never constructs an Ollama client itself.
 */
export class Planner {
  constructor(private readonly llm: ILLMRuntime) {}

  async plan(intent: ResolvedIntent, availableCapabilities: string[]): Promise<ExecutionPlan> {
    logger.debug('Planning', { goal: intent.goal, capabilities: availableCapabilities.length });

    const systemPrompt = `
You are the planning layer of Bryan AI.
Given a user goal and available tool capabilities, respond with a JSON execution plan.

Available capabilities: ${availableCapabilities.join(', ')}

Respond with a JSON object:
{
  "goal": "string",
  "steps": [
    {
      "stepId": "step_1",
      "label": "human readable label",
      "capability": "capability.name",
      "params": {},
      "risk": "safe | medium | high | critical",
      "requiresConfirmation": false
    }
  ],
  "estimatedRisk": "safe | medium | high | critical"
}

Rules:
- Use only capabilities from the provided list.
- Mark risk honestly: file deletion = high, app launch = safe, shell execution = high.
- requiresConfirmation must be true for any step with risk "high" or "critical".
- Respond with JSON only. No explanation.
`.trim();

    try {
      const raw = await this.llm.complete(systemPrompt, `Goal: ${intent.goal}`);
      const parsed = JSON.parse(raw) as { goal: string; steps: PlanStep[]; estimatedRisk: RiskLevel };

      const plan: ExecutionPlan = {
        planId: crypto.randomUUID(),
        goal: parsed.goal,
        steps: parsed.steps,
        estimatedRisk: parsed.estimatedRisk,
        createdAt: new Date(),
      };

      logger.info('Plan created', { planId: plan.planId, steps: plan.steps.length, risk: plan.estimatedRisk });
      return plan;
    } catch (err) {
      logger.error('Planning failed', { err });
      throw new Error(`Planner failed to generate a plan for: "${intent.goal}"`);
    }
  }
}
