/**
 * BryanEventMap
 *
 * Canonical list of every event that can travel through the Event Bus.
 * Add new events here — never use raw strings elsewhere.
 *
 * See: 06-System-Architecture.md §3a, §6
 */
export interface BryanEventMap {
  // ── Agent ────────────────────────────────────────────────────────────────
  Agent_IntentResolved:      { input: string; intent: string; confidence: number };
  Agent_PlanCreated:         { planId: string; steps: number };
  Agent_ExecutionStarted:    { planId: string };
  Agent_ExecutionCompleted:  { planId: string; success: boolean };
  Agent_ConfirmationNeeded:  { planId: string; stepId: string; description: string; risk: string };
  Agent_ConfirmationResult:  { planId: string; stepId: string; approved: boolean };
  Agent_ExplainRequested:    { planId: string };

  // ── Memory ───────────────────────────────────────────────────────────────
  Memory_Created:    { id: string; type: string };
  Memory_Updated:    { id: string; type: string };
  Memory_Deleted:    { id: string };
  Memory_Retrieved:  { ids: string[]; query: string };

  // ── Voice ────────────────────────────────────────────────────────────────
  Voice_Started:           Record<string, never>;
  Voice_Stopped:           Record<string, never>;
  Voice_WakeWordDetected:  Record<string, never>;
  Voice_SpeechRecognized:  { transcript: string; confidence: number };
  Voice_SpeechSynthesized: { text: string };
  Voice_PlaybackStarted:   Record<string, never>;
  Voice_PlaybackFinished:  Record<string, never>;

  // ── Automation ───────────────────────────────────────────────────────────
  Automation_Started:   { workflowId: string; steps: number };
  Automation_Completed: { workflowId: string };
  Automation_Failed:    { workflowId: string; error: string };
  Automation_Cancelled: { workflowId: string };
  Automation_Paused:    { workflowId: string };

  // ── Plugin ───────────────────────────────────────────────────────────────
  Plugin_Discovered: { pluginId: string };
  Plugin_Installed:  { pluginId: string; version: string };
  Plugin_Enabled:    { pluginId: string };
  Plugin_Disabled:   { pluginId: string };
  Plugin_Executed:   { pluginId: string; capability: string };
  Plugin_Failed:     { pluginId: string; error: string };
  Plugin_Removed:    { pluginId: string };

  // ── Mode ─────────────────────────────────────────────────────────────────
  Mode_Loaded:      { modeId: string };
  Mode_Activated:   { modeId: string; previousModeId?: string };
  Mode_Changed:     { fromModeId: string; toModeId: string };
  Mode_Deactivated: { modeId: string };

  // ── Security ─────────────────────────────────────────────────────────────
  Security_PermissionGranted:     { subsystem: string; permission: string };
  Security_PermissionDenied:      { subsystem: string; permission: string; reason: string };
  Security_ConfirmationRequested: { actionId: string; description: string; risk: string };
  Security_ConfirmationApproved:  { actionId: string };
  Security_ConfirmationRejected:  { actionId: string };
  Security_Violation:             { subsystem: string; violation: string };

  // ── Scheduler ────────────────────────────────────────────────────────────
  Scheduler_TriggerFired:   { triggerId: string; scheduledAt: string };
  Scheduler_TriggerAdded:   { triggerId: string };
  Scheduler_TriggerRemoved: { triggerId: string };
}

export type BryanEventName    = keyof BryanEventMap;
export type BryanEventPayload<E extends BryanEventName> = BryanEventMap[E];
export type EventHandler<E extends BryanEventName> = (payload: BryanEventPayload<E>) => void | Promise<void>;
export type Unsubscribe = () => void;