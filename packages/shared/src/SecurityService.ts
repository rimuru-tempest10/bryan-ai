import { eventBus } from '@bryan-ai/event-bus';
import { createLogger } from '@bryan-ai/logging';
import type {
  ActionRequest,
  ConfirmationHandler,
  ConfirmationResult,
  Permission,
  PermissionCheckResult,
  RiskLevel,
} from './types.js';

const logger = createLogger('security');

/**
 * SecurityService
 *
 * Enforces the security boundary between the AI Agent and the OS.
 *
 * Architecture rule (06-System-Architecture.md §9):
 *   AI Agent → Tool Manager → SecurityService.authorize() → Approved Tool → OS
 *   NEVER:  AI Agent ─────────────────────────────────────────────────────► OS
 *
 * - Lives in @bryan-ai/shared so every package can import it without circular deps.
 * - Singleton exported as `securityService`.
 * - Confirmation handler is injected by apps/desktop — this package never renders UI.
 */
export class SecurityService {
  private readonly registry = new Map<string, Set<Permission>>();
  private confirmationHandler: ConfirmationHandler | null = null;

  /** Inject the UI confirmation handler. Called once at app startup. */
  setConfirmationHandler(handler: ConfirmationHandler): void {
    this.confirmationHandler = handler;
    logger.info('Confirmation handler registered');
  }

  /** Grant permissions to a subsystem or plugin. Called during init / plugin install. */
  grantPermissions(subsystemId: string, permissions: Permission[]): void {
    if (!this.registry.has(subsystemId)) {
      this.registry.set(subsystemId, new Set());
    }
    for (const p of permissions) {
      this.registry.get(subsystemId)!.add(p);
    }
    logger.info('Permissions granted', { subsystemId, permissions });
    for (const p of permissions) {
      void eventBus.publish('Security_PermissionGranted', { subsystem: subsystemId, permission: p });
    }
  }

  /** Revoke all permissions for a subsystem. Called on plugin disable / uninstall. */
  revokePermissions(subsystemId: string): void {
    this.registry.delete(subsystemId);
    logger.info('Permissions revoked', { subsystemId });
  }

  /** Pure permission check — no side effects. */
  checkPermission(subsystemId: string, permission: Permission): PermissionCheckResult {
    const granted = this.registry.get(subsystemId);
    if (!granted?.has(permission)) {
      return { allowed: false, reason: `"${subsystemId}" does not hold "${permission}"` };
    }
    return { allowed: true };
  }

  /**
   * authorize() — the main security gate.
   * Called by the Tool Manager before every action.
   *
   * 1. Permission check  → deny if not granted
   * 2. Risk ≤ autoConfirmUpTo → allow without prompting
   * 3. Risk > autoConfirmUpTo → route to injected confirmation handler
   */
  async authorize(
    request: ActionRequest,
    autoConfirmUpTo: RiskLevel = 'safe'
  ): Promise<ConfirmationResult> {
    const check = this.checkPermission(request.requestedBy, request.permission);

    if (!check.allowed) {
      logger.warn('Permission denied', { ...request, reason: check.reason });
      void eventBus.publish('Security_PermissionDenied', {
        subsystem: request.requestedBy,
        permission: request.permission,
        reason: check.reason ?? 'Permission not granted',
      });
      void eventBus.publish('Security_Violation', {
        subsystem: request.requestedBy,
        violation: `Attempted "${request.permission}" without grant`,
      });
      return { approved: false, decidedAt: new Date() };
    }

    if (this.toInt(request.risk) <= this.toInt(autoConfirmUpTo)) {
      void eventBus.publish('Security_ConfirmationApproved', { actionId: request.actionId });
      return { approved: true, decidedAt: new Date() };
    }

    void eventBus.publish('Security_ConfirmationRequested', {
      actionId: request.actionId,
      description: request.description,
      risk: request.risk,
    });

    if (!this.confirmationHandler) {
      logger.error('No confirmation handler — denying by default', { actionId: request.actionId });
      return { approved: false, decidedAt: new Date() };
    }

    const result = await this.confirmationHandler(request);

    void eventBus.publish(
      result.approved ? 'Security_ConfirmationApproved' : 'Security_ConfirmationRejected',
      { actionId: request.actionId }
    );

    logger.info(result.approved ? 'Action confirmed' : 'Action rejected', {
      actionId: request.actionId,
    });

    return result;
  }

  private toInt(risk: RiskLevel): number {
    return { safe: 0, medium: 1, high: 2, critical: 3 }[risk];
  }
}

export const securityService = new SecurityService();