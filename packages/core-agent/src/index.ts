import { eventBus } from '@bryan-ai/event-bus';
import { createLogger } from '@bryan-ai/logging';
import { IntentRecognizer } from './intent/index.js';
import { Planner } from './planner/index.js';
import { Executor } from './executor/index.js';
import { Explainer } from './explainer/index.js';
import type {
  IMemoryService,
  IToolManager,
  IHostBridge,
  IVoiceService,
} from './interfaces/index.js';
import type { ILLMRuntime } from './intent/index.js';

export * from './interfaces/index.js';
export { modeManager, ModeManager } from './mode-manager/index.js';

const logger = createLogger('core-agent');

/**
 * AgentDependencies
 *
 * Everything the Agent needs — injected by apps/desktop at startup.
 * The Agent never constructs these itself (ADR-005, Interface-first design).
 */
export interface AgentDependencies {
  llm: ILLMRuntime;
  memory: IMemoryService;
  tools: IToolManager;
  host: IHostBridge;
  voice?: IVoiceService;
}

/**
 * Agent
 *
 * The reasoning core of Bryan AI.
 *
 * Full lifecycle per 05-AI-Agent.md:
 * Input → Intent → Context → Memory Retrieval → Plan → Confirm → Execute → Memory Write → Respond
 *
 * The Agent owns no state beyond its injected dependencies.
 * It orchestrates — it does not implement.
 *
 * Architecture rule (05-AI-Agent.md Non-Responsibilities):
 * The Agent never directly touches the OS, renders UI, or stores memory internally.
 */
export class Agent {
  private readonly intent: IntentRecognizer;
  private readonly planner: Planner;
  private readonly executor: Executor;
  private readonly explainer: Explainer;

  constructor(private readonly deps: AgentDependencies) {
    this.intent    = new IntentRecognizer(deps.llm);
    this.planner   = new Planner(deps.llm);
    this.executor  = new Executor(deps.tools, deps.host);
    this.explainer = new Explainer(deps.llm);
  }

  /**
   * process()
   *
   * Main entry point. Accepts a raw user message (text or pre-transcribed voice).
   * Returns the Agent's final response string.
   */
  async process(rawInput: string): Promise<string> {
    logger.info('Processing input', { inputLength: rawInput.length });

    // ── 1. Intent ────────────────────────────────────────────────────────────
    const resolvedIntent = await this.intent.recognize(rawInput);
    void eventBus.publish('Agent_IntentResolved', {
      input: rawInput,
      intent: resolvedIntent.goal,
      confidence: resolvedIntent.confidence,
    });

    // ── 2. Memory retrieval ──────────────────────────────────────────────────
    const memories = await this.deps.memory.retrieve(resolvedIntent.goal, 5);
    logger.debug('Memory retrieved', { count: memories.length });

    // ── 3. Available capabilities ────────────────────────────────────────────
    // Planner needs to know what tools exist before planning.
    // Tool discovery is delegated to IToolManager (injected by apps/desktop).
    // For Phase 1 this is a static list; Phase 2 will make it dynamic.
    const capabilities = this.getAvailableCapabilities();

    // ── 4. Plan ──────────────────────────────────────────────────────────────
    const plan = await this.planner.plan(resolvedIntent, capabilities);
    void eventBus.publish('Agent_PlanCreated', {
      planId: plan.planId,
      steps: plan.steps.length,
    });

    // ── 5. Execute ───────────────────────────────────────────────────────────
    const result = await this.executor.execute(plan);

    // ── 6. Memory write ──────────────────────────────────────────────────────
    if (result.success) {
      await this.deps.memory.store({
        type: 'episodic',
        content: `Completed: ${plan.goal}`,
        tags: ['workflow', 'completed'],
      });
    }

    // ── 7. Response ──────────────────────────────────────────────────────────
    const explanation = await this.explainer.explainResult(plan, result);
    this.deps.host.sendResponse(explanation);

    return explanation;
  }

  /**
   * explain()
   *
   * Called when the user asks "why did you do that?" — returns a plain-language
   * explanation of the most recent plan.
   */
  async explain(planId: string): Promise<string> {
    void eventBus.publish('Agent_ExplainRequested', { planId });
    // In Phase 1: explanation is generated on-demand from the last plan.
    // Phase 2: store plan history in Memory so any past plan can be explained.
    return 'Explanation not yet available for this plan.';
  }

  // ── Private ──────────────────────────────────────────────────────────────

  private getAvailableCapabilities(): string[] {
    // Phase 1: hardcoded first-party capabilities.
    // Replaced by a dynamic registry (PluginsSystem.list()) in Phase 2.
    return [
      'browser.open',
      'vscode.open',
      'terminal.open',
      'filesystem.read',
      'filesystem.write',
      'docker.start',
    ];
  }
}
