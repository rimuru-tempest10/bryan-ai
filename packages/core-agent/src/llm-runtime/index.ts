/**
 * llm-runtime
 *
 * Model-agnostic inference boundary (06-System-Architecture.md §3b, ADR from Tech Stack).
 * The intent and planner layers call this interface — never a specific model SDK directly.
 * Swapping Qwen for another model = implementing this interface again, nothing else changes.
 *
 * Phase 1 implementation: Ollama HTTP API (Qwen3 8B).
 */

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  model: string;
  done: boolean;
}

/** The interface every LLM backend must implement. */
export interface ILLMRuntime {
  complete(systemPrompt: string, userMessage: string): Promise<string>;
  chat(messages: LLMMessage[]): Promise<LLMResponse>;
}

/**
 * OllamaRuntime
 *
 * Ollama HTTP adapter. Calls the local Ollama instance.
 * Model is configurable via ConfigService — never hardcoded here.
 */
export class OllamaRuntime implements ILLMRuntime {
  constructor(
    private readonly baseUrl: string = 'http://localhost:11434',
    private readonly model: string = 'qwen3:8b'
  ) {}

  async complete(systemPrompt: string, userMessage: string): Promise<string> {
    return this.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ]).then((r) => r.content);
  }

  async chat(messages: LLMMessage[]): Promise<LLMResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: this.model, messages, stream: false }),
    });

    if (!response.ok) {
      throw new Error(`Ollama request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as {
      message: { content: string };
      model: string;
      done: boolean;
    };

    return {
      content: data.message.content,
      model: data.model,
      done: data.done,
    };
  }
}
