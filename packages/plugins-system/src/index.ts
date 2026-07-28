import { eventBus } from '@bryan-ai/event-bus';
import { createLogger } from '@bryan-ai/logging';
import type { BryanPlugin, PluginContext, ToolInput, ToolResult } from '@bryan-ai/plugin-sdk';
import type { PluginManifest } from '@bryan-ai/shared';

const logger = createLogger('plugins-system');

/**
 * PluginRecord — internal state tracked per installed plugin.
 */
interface PluginRecord {
  manifest: PluginManifest;
  plugin: BryanPlugin;
  enabled: boolean;
  context: PluginContext;
}

/**
 * PluginsSystem
 *
 * Manages the full plugin lifecycle: discover → validate → install →
 * enable → execute → disable → uninstall.
 *
 * Architecture rules (10-Plugins.md, 06-System-Architecture.md §3):
 * - Plugins never communicate directly with each other — only via Event Bus.
 * - A failing plugin must never crash the core agent (failure isolation).
 * - The AI Agent calls execute() via the Tool Manager — never imports plugin modules directly.
 *
 * See: 10-Plugins.md
 */
export class PluginsSystem {
  private readonly registry = new Map<string, PluginRecord>();

  /**
   * Install and enable a plugin.
   * @param manifest  Validated plugin manifest.
   * @param plugin    The plugin's default export (implements BryanPlugin).
   * @param publish   Event Bus publish function (injected to avoid circular deps).
   */
  async install(
    manifest: PluginManifest,
    plugin: BryanPlugin,
    publish: PluginContext['publish']
  ): Promise<void> {
    if (this.registry.has(manifest.id)) {
      logger.warn('Plugin already installed', { pluginId: manifest.id });
      return;
    }

    const context: PluginContext = {
      manifest,
      logger: createLogger(`plugin:${manifest.id}`),
      publish,
      getConfig: (_key: string) => undefined, // wired to ConfigService in Phase 1
    };

    try {
      await plugin.onLoad(context);
      this.registry.set(manifest.id, { manifest, plugin, enabled: true, context });
      logger.info('Plugin installed', { pluginId: manifest.id, version: manifest.version });
      void eventBus.publish('Plugin_Installed', { pluginId: manifest.id, version: manifest.version });
      void eventBus.publish('Plugin_Enabled', { pluginId: manifest.id });
    } catch (err) {
      logger.error('Plugin failed to load — not installed', { pluginId: manifest.id, err });
      void eventBus.publish('Plugin_Failed', { pluginId: manifest.id, error: String(err) });
    }
  }

  /** Disable a plugin without uninstalling it. */
  disable(pluginId: string): void {
    const record = this.registry.get(pluginId);
    if (!record) return;
    record.enabled = false;
    logger.info('Plugin disabled', { pluginId });
    void eventBus.publish('Plugin_Disabled', { pluginId });
  }

  /** Enable a previously disabled plugin. */
  enable(pluginId: string): void {
    const record = this.registry.get(pluginId);
    if (!record) return;
    record.enabled = true;
    logger.info('Plugin enabled', { pluginId });
    void eventBus.publish('Plugin_Enabled', { pluginId });
  }

  /** Unload and remove a plugin completely. */
  async uninstall(pluginId: string): Promise<void> {
    const record = this.registry.get(pluginId);
    if (!record) return;
    try {
      await record.plugin.onUnload?.(record.context);
    } catch (err) {
      logger.error('Plugin onUnload threw', { pluginId, err });
    }
    this.registry.delete(pluginId);
    logger.info('Plugin removed', { pluginId });
    void eventBus.publish('Plugin_Removed', { pluginId });
  }

  /**
   * Execute a tool by its capability name.
   * Called by the Tool Manager — never called directly by the Agent.
   *
   * Failure isolation: any exception inside the plugin is caught here
   * and returned as a failed ToolResult — it never propagates to the Agent.
   */
  async execute(capability: string, input: ToolInput): Promise<ToolResult> {
    for (const record of this.registry.values()) {
      if (!record.enabled) continue;
      const handler = record.plugin.tools[capability];
      if (!handler) continue;

      void eventBus.publish('Plugin_Executed', {
        pluginId: record.manifest.id,
        capability,
      });

      try {
        return await handler(input, record.context);
      } catch (err) {
        const error = String(err);
        logger.error('Plugin tool threw', { pluginId: record.manifest.id, capability, error });
        void eventBus.publish('Plugin_Failed', { pluginId: record.manifest.id, error });
        return { success: false, output: `Plugin "${record.manifest.id}" failed.`, error };
      }
    }

    return {
      success: false,
      output: `No plugin found for capability "${capability}".`,
      error: 'CAPABILITY_NOT_FOUND',
    };
  }

  /** List all installed plugins and their status. */
  list(): Array<{ id: string; name: string; version: string; enabled: boolean }> {
    return [...this.registry.values()].map(({ manifest, enabled }) => ({
      id: manifest.id,
      name: manifest.name,
      version: manifest.version,
      enabled,
    }));
  }

  /** Check whether a capability is available (used by planner). */
  hasCapability(capability: string): boolean {
    for (const record of this.registry.values()) {
      if (record.enabled && record.plugin.tools[capability]) return true;
    }
    return false;
  }
}

export const pluginsSystem = new PluginsSystem();
