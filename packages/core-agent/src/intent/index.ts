import { createLogger } from '@bryan-ai/logging';
import type { ResolvedIntent } from '../interfaces/index.js';

const logger = createLogger('core-agent:intent');

/**
 * IntentRecognizer
 *
 * Step 3 of the Agent Lifecycle (05-AI-Agent.md §2 — Intent Recognition).
 *
 * Responsibility:
 * - Receive raw text (or normalised voice transcript).
 * - Call the LLM Runtime to infer what the user actually wants.
 * - Return a structured ResolvedIntent for the Planner.
 *
 * The IntentRecognizer owns NO state. It is a pure transform:
 *   string → ResolvedIntent
 *
 * The LLMRuntime (llm-runtime/) is injected — IntentRecognizer never
 * constructs an Ollama client itself (ADR-005, Interface-first design).
 */
export interface ILLMRuntime {
  complete(systemPrompt: string, userMessage: string): Promise<string>;
}

export class IntentRecognizer {
  constructor(private readonly llm: ILLMRuntime) {}

  async recognize(rawInput: string): Promise<ResolvedIntent> {
    logger.debug('Recognizing intent', { inputLength: rawInput.length });

    const systemPrompt = `
You are the intent recognition layer of Bryan AI.
Given a user message, respond with a JSON object containing:
- category: one of question | command | workflow | conversation | memory_request | automation | planning | configuration
- goal: a concise description of what the user wants to achieve
- confidence: a number from 0 to 1

Respond with JSON only. No explanation.
`.trim();

    try {
      const raw = await this.llm.complete(systemPrompt, rawInput);
      const parsed = JSON.parse(raw) as { category: string; goal: string; confidence: number };

      const intent: ResolvedIntent = {
        category: parsed.category as ResolvedIntent['category'],
        goal: parsed.goal,
        confidence: parsed.confidence,
        rawInput,
      };

      logger.info('Intent resolved', { category: intent.category, confidence: intent.confidence });
      return intent;
    } catch (err) {
      logger.warn('Intent recognition failed — falling back to conversation', { err });
      return { category: 'conversation', goal: rawInput, confidence: 0.5, rawInput };
    }
  }
}
