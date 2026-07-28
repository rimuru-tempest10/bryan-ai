import type { ActionRequest, ConfirmationHandler, ConfirmationResult, Permission, PermissionCheckResult, RiskLevel } from './types.js';

/**
 * SecurityService
 * Architecture rule (06-System-Architecture.md §9):
 *   AI Agent → Tool Manager → SecurityService.authorize() → Approved Tool → OS
 *   NEVER:  AI Agent ──────────────────────────────────────────────────────► OS
 */
export class SecurityService {
  private readonly registry = new Map<string, Set<Permission>>();
  private confirmationHandler: ConfirmationHandler | null = null;

  setConfirmationHandler(handler: ConfirmationHandler): void {
    this.confirmationHandler = handler;
  }

  grantPermissions(subsystemId: string, permissions: Permission[]): void {
    if (!this.registry.has(subsystemId)) this.registry.set(subsystemId, new Set());
    for (const p of permissions) this.registry.get(subsystemId)!.add(p);
  }

  revokePermissions(subsystemId: string): void {
    this.registry.delete(subsystemId);
  }

  checkPermission(subsystemId: string, permission: Permission): PermissionCheckResult {
    const granted = this.registry.get(subsystemId);
    if (!granted?.has(permission)) {
      return { allowed: false, reason: `"${subsystemId}" does not hold "${permission}"` };
    }
    return { allowed: true };
  }

  async authorize(request: ActionRequest, autoConfirmUpTo: RiskLevel = 'safe'): Promise<ConfirmationResult> {
    const check = this.checkPermission(request.requestedBy, request.permission);
    if (!check.allowed) return { approved: false, decidedAt: new Date() };

    if (this.toInt(request.risk) <= this.toInt(autoConfirmUpTo)) {
      return { approved: true, decidedAt: new Date() };
    }

    if (!this.confirmationHandler) return { approved: false, decidedAt: new Date() };
    return this.confirmationHandler(request);
  }

  private toInt(risk: RiskLevel): number {
    return { safe: 0, medium: 1, high: 2, critical: 3 }[risk];
  }
}

export const securityService = new SecurityService();
