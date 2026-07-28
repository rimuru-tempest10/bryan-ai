import pino, { type Logger as PinoLogger } from 'pino';

/**
 * Log levels used across Bryan AI.
 * Matches Pino levels — keeping us framework-aligned without exposing Pino everywhere.
 */
export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

/**
 * Structured log context attached to every message from a given logger.
 */
export interface LogContext {
  /** The package or subsystem emitting the log (e.g. "core-agent", "memory", "plugin:git"). */
  subsystem: string;
  /** Optional additional static fields. */
  [key: string]: unknown;
}

/**
 * BryanLogger
 *
 * Thin wrapper around Pino that:
 * - Enforces a subsystem name on every logger (makes log search trivial).
 * - Keeps Pino as an internal detail — callers depend on BryanLogger, not Pino.
 * - Provides a child() method for further context narrowing (e.g. per-request).
 *
 * Privacy note (from 11-Security.md, 12-Security.md):
 * - Never log raw user memory content or transcriptions.
 * - Never log credentials, tokens, or file contents.
 * - Audit events (tool execution, confirmations) are logged at 'info' level.
 *
 * See: 06-System-Architecture.md §3a (cross-cutting)
 */
export class BryanLogger {
  private readonly logger: PinoLogger;

  constructor(context: LogContext, level: LogLevel = 'info') {
    this.logger = pino({
      level,
      base: { ...context, subsystem: context.subsystem },
      timestamp: pino.stdTimeFunctions.isoTime,
    });
  }

  trace(msg: string, data?: Record<string, unknown>): void {
    this.logger.trace(data ?? {}, msg);
  }

  debug(msg: string, data?: Record<string, unknown>): void {
    this.logger.debug(data ?? {}, msg);
  }

  info(msg: string, data?: Record<string, unknown>): void {
    this.logger.info(data ?? {}, msg);
  }

  warn(msg: string, data?: Record<string, unknown>): void {
    this.logger.warn(data ?? {}, msg);
  }

  error(msg: string, data?: Record<string, unknown>): void {
    this.logger.error(data ?? {}, msg);
  }

  fatal(msg: string, data?: Record<string, unknown>): void {
    this.logger.fatal(data ?? {}, msg);
  }

  /**
   * Create a child logger with additional fixed context.
   * Useful for narrowing to a specific plan, plugin, or request.
   */
  child(additionalContext: Record<string, unknown>): BryanLogger {
    const child = Object.create(this) as BryanLogger;
    // @ts-expect-error — we reach into private to set the child Pino instance
    child.logger = this.logger.child(additionalContext);
    return child;
  }
}

/**
 * createLogger
 *
 * Factory function. Each package calls this once at module level.
 *
 * Usage:
 *   import { createLogger } from '@bryan-ai/logging';
 *   const logger = createLogger('core-agent');
 *   logger.info('Intent resolved', { intent: 'open_workspace' });
 */
export function createLogger(subsystem: string, level?: LogLevel): BryanLogger {
  return new BryanLogger({ subsystem }, level);
}
