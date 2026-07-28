/**
 * Bryan AI — System-wide primitive types
 *
 * These types are the shared vocabulary of the entire system.
 * Every package imports from here — never redefines these locally.
 *
 * See: 06-System-Architecture.md §3a, 12-Security.md, 07-Memory-System.md
 */

// ── Risk & Permissions ───────────────────────────────────────────────────────

/**
 * Four-level risk classification for any planned action.
 * Used by the AI Agent (Confirmation Manager) and SecurityService.
 * See: 05-AI-Agent.md §8, 12-Security.md Confirmation Policy
 */
export type RiskLevel = 'safe' | 'medium' | 'high' | 'critical';

/**
 * All permissions a subsystem or plugin can request.
 * Must be declared in the plugin manifest before being granted.
 * See: 10-Plugins.md Permission Model, 12-Security.md Permission Model
 */
export type Permission =
  | 'filesystem.read'
  | 'filesystem.write'
  | 'filesystem.delete'
  | 'network.internet'
  | 'network.api'
  | 'os.launch'
  | 'os.window'
  | 'os.process'
  | 'hardware.microphone'
  | 'hardware.camera'
  | 'hardware.clipboard'
  | 'sensitive.shell'
  | 'sensitive.system_settings'
  | 'sensitive.package_install';

// ── Memory ───────────────────────────────────────────────────────────────────

/**
 * Memory layer types.
 * See: 07-Memory-System.md Memory Hierarchy
 */
export type MemoryType =
  | 'working'
  | 'conversation'
  | 'session'
  | 'episodic'
  | 'semantic'
  | 'preference'
  | 'procedural'
  | 'project';

export type MemoryPrivacyLevel = 'temporary' | 'session' | 'persistent' | 'sensitive';

// ── Agent ────────────────────────────────────────────────────────────────────

/**
 * Intent categories the AI Agent can recognise.
 * See: 05-AI-Agent.md §2 Intent Recognition
 */
export type IntentCategory =
  | 'question'
  | 'command'
  | 'workflow'
  | 'conversation'
  | 'memory_request'
  | 'automation'
  | 'planning'
  | 'configuration';

/**
 * AI behaviour profile — controls how proactive vs. conservative the planner is.
 * See: 11-Modes.md AI Behavior
 */
export type AIBehavior = 'conservative' | 'balanced' | 'proactive';

// ── Modes ────────────────────────────────────────────────────────────────────

/**
 * Built-in mode IDs.
 * See: 11-Modes.md Built-in Modes
 */
export type BuiltInModeId =
  | 'work'
  | 'coding'
  | 'research'
  | 'focus'
  | 'meeting'
  | 'learning';

// ── Security ─────────────────────────────────────────────────────────────────

/** Result of a permission check. */
export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
}

/** Result of a confirmation prompt. */
export interface ConfirmationResult {
  approved: boolean;
  decidedAt: Date;
}

/** A request to execute an action — evaluated by SecurityService before any tool call. */
export interface ActionRequest {
  actionId: string;
  description: string;
  permission: Permission;
  requestedBy: string;
  risk: RiskLevel;
}

/**
 * The host app (apps/desktop) injects this to connect the security layer to native UI.
 * SecurityService never renders UI itself.
 */
export type ConfirmationHandler = (request: ActionRequest) => Promise<ConfirmationResult>;

// ── Plugin ───────────────────────────────────────────────────────────────────

/** Plugin manifest shape — every plugin must provide one. */
export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  entry: string;
  capabilities: string[];
  permissions: Permission[];
  requiresConfirmation: string[];
  dependencies?: string[];
}