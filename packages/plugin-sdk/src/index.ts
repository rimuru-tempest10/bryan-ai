import type { PluginManifest, Permission } from '@bryan-ai/shared';
import type { BryanEventName, BryanEventPayload } from '@bryan-ai/event-bus';
import { createLogger } from '@bryan-ai/logging';

export type { PluginManifest };

// ── Tool contract ─────────────────────────────────────────────────────────────

/** Input passed to every tool call. */
export interface ToolInput {
  /** Raw parameters from the AI Agent planner. */
  params: Record<string, unknown>;
}

/** What every tool must return. */
export interface ToolResult {
  success: boolean;
  /** Human-readable summary for the Agent's Observation step. */
  output: string;
  /** Optional structured data for the Agent to reason over. */
  data?: unknown;
  error?: string;
}

/** A named map of tool handlers a plugin exposes. */
export type ToolMap = Record<
  string,
  (input: ToolInput, ctx: PluginContext) => Promise<ToolResult>
>;

// ── Plugin context ────────────────────────────────────────────────────────────

/**
 * PluginContext
 *
 * Everything a plugin needs to operate — injected by the Plugin System at load time.
 * Plugins never import core packages directly; they use this context instead.
 * See: 10-Plugins.md, ADR-010
 */
export interface PluginContext {
  /** Plugin's own manifest. */
  manifest: PluginManifest;
  /** Scoped logger — subsystem name pre-set to "plugin:<id>". */
  logger: ReturnType<typeof createLogger>;
  /** Publish an event to the Event Bus. */
  publish<E extends BryanEventName>(event: E, payload: BryanEventPayload<E>): Promise<void>;
  /** Read a value from the Configuration Service. Plugins get read-only access to their own config section. */
  getConfig<T = unknown>(key: string): T | undefined;
}

// ── Plugin interface ──────────────────────────────────────────────────────────

/**
 * BryanPlugin
 *
 * The interface every plugin's default export must satisfy.
 * See: 10-Plugins.md Plugin Structure
 */
export interface BryanPlugin {
  /** Called once when the plugin is loaded. Perform setup here. */
  onLoad(ctx: PluginContext): Promise<void>;
  /** Called when the plugin is disabled or unloaded. Clean up here. */
  onUnload?(ctx: PluginContext): Promise<void>;
  /** Map of capability names → handler functions exposed to the Tool Manager. */
  tools: ToolMap;
}

// ── Helpers re-exported for plugin authors ────────────────────────────────────

export { createLogger } from '@bryan-ai/logging';
export type { Permission };
