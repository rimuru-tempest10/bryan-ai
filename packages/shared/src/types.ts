/**
 * Bryan AI — System-wide primitive types
 * Every package imports from here — never redefines these locally.
 * See: 06-System-Architecture.md §3a, 12-Security.md, 07-Memory-System.md
 */

export type RiskLevel = 'safe' | 'medium' | 'high' | 'critical';

export type Permission =
  | 'filesystem.read' | 'filesystem.write' | 'filesystem.delete'
  | 'network.internet' | 'network.api'
  | 'os.launch' | 'os.window' | 'os.process'
  | 'hardware.microphone' | 'hardware.camera' | 'hardware.clipboard'
  | 'sensitive.shell' | 'sensitive.system_settings' | 'sensitive.package_install';

export type MemoryType =
  | 'working' | 'conversation' | 'session' | 'episodic'
  | 'semantic' | 'preference' | 'procedural' | 'project';

export type IntentCategory =
  | 'question' | 'command' | 'workflow' | 'conversation'
  | 'memory_request' | 'automation' | 'planning' | 'configuration';

export type AIBehavior = 'conservative' | 'balanced' | 'proactive';

export type BuiltInModeId = 'work' | 'coding' | 'research' | 'focus' | 'meeting' | 'learning';

export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
}

export interface ConfirmationResult {
  approved: boolean;
  decidedAt: Date;
}

export interface ActionRequest {
  actionId: string;
  description: string;
  permission: Permission;
  requestedBy: string;
  risk: RiskLevel;
}

export type ConfirmationHandler = (request: ActionRequest) => Promise<ConfirmationResult>;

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
