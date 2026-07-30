/**
 * @bryan-ai/llm-runtime
 *
 * Model-agnostic inference boundary.
 * See: 06-System-Architecture.md §3b
 */

// ── Interface ─────────────────────────────────────────────────────────────────

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  model: string;
  done: boolean;
  /** Token usage when available. */
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

/**
 * ILLMRuntime
 *
 * The only interface core-agent/intent and core-agent/planner depend on.
 * Every model backend must implement this — nothing else is required.
 */
export interface ILLMRuntime {
  /** Single-turn completion — convenience wrapper over chat(). */
  complete(systemPrompt: string, userMessage: string): Promise<string>;
  /** Multi-turn chat. */
  chat(messages: LLMMessage[]): Promise<LLMResponse>;
  /** Health check — returns true if the runtime is reachable. */
  isAvailable(): Promise<boolean>;
}

// ── Ollama adapter ────────────────────────────────────────────────────────────

interface OllamaRuntimeOptions {
  /** Ollama base URL. Default: http://localhost:11434 */
  baseUrl?: string;
  /** Model tag. Default: qwen3:8b  (swappable via ConfigService) */
  model?: string;
  /** Request timeout in ms. Default: 60_000 */
  timeoutMs?: number;
}

/**
 * OllamaRuntime
 *
 * Phase 1 LLM backend. Calls the local Ollama HTTP API.
 *
 * Configuration (from ConfigService, injected by apps/desktop at startup):
 *   const { model, ollamaBaseUrl } = configService.get('agent');
 *   const llm = new OllamaRuntime({ model, baseUrl: ollamaBaseUrl });
 *
 * Never imported directly by core-agent internals — always via ILLMRuntime.
 */
export class OllamaRuntime implements ILLMRuntime {
  private readonly baseUrl: string;
  private readonly model: string;
  private readonly timeoutMs: number;

  constructor(options: OllamaRuntimeOptions = {}) {
    this.baseUrl   = options.baseUrl   ?? 'http://localhost:11434';
    this.model     = options.model     ?? 'qwen3:8b';
    this.timeoutMs = options.timeoutMs ?? 60_000;
  }

  async complete(systemPrompt: string, userMessage: string): Promise<string> {
    const response = await this.chat([
      { role: 'system',  content: systemPrompt },
      { role: 'user',    content: userMessage  },
    ]);
    return response.content;
  }

  async chat(messages: LLMMessage[]): Promise<LLMResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model:    this.model,
          messages,
          stream:   false,
          options:  { temperature: 0.7 },
        }),
      });
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      throw new Error(
        `OllamaRuntime: request failed ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json() as {
      message:             { content: string };
      model:               string;
      done:                boolean;
      prompt_eval_count?:  number;
      eval_count?:         number;
    };

    return {
      content: data.message.content,
      model:   data.model,
      done:    data.done,
      usage: {
        promptTokens:     data.prompt_eval_count  ?? 0,
        completionTokens: data.eval_count          ?? 0,
        totalTokens:      (data.prompt_eval_count  ?? 0) + (data.eval_count ?? 0),
      },
    };
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, { method: 'GET' });
      return response.ok;
    } catch {
      return false;
    }
  }
}
