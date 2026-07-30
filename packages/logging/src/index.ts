/**
 * @bryan-ai/logging
 *
 * Structured logging for all Bryan AI packages.
 * Cross-cutting — importable by any package.
 * Wraps Pino so it stays an internal detail.
 */
import pino from 'pino';

export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export class BryanLogger {
  private readonly logger: pino.Logger;

  constructor(subsystem: string, level: LogLevel = 'info') {
    this.logger = pino({
      level,
      base: { subsystem },
      timestamp: pino.stdTimeFunctions.isoTime,
    });
  }

  trace(msg: string, data?: Record<string, unknown>): void { this.logger.trace(data ?? {}, msg); }
  debug(msg: string, data?: Record<string, unknown>): void { this.logger.debug(data ?? {}, msg); }
  info (msg: string, data?: Record<string, unknown>): void { this.logger.info (data ?? {}, msg); }
  warn (msg: string, data?: Record<string, unknown>): void { this.logger.warn (data ?? {}, msg); }
  error(msg: string, data?: Record<string, unknown>): void { this.logger.error(data ?? {}, msg); }
  fatal(msg: string, data?: Record<string, unknown>): void { this.logger.fatal(data ?? {}, msg); }

  child(context: Record<string, unknown>): BryanLogger {
    const child = Object.create(this) as BryanLogger;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (child as any).logger = this.logger.child(context);
    return child;
  }
}

/**
 * createLogger — one call per package, at module level.
 *
 * Usage:
 *   import { createLogger } from '@bryan-ai/logging';
 *   const logger = createLogger('memory-system');
 *   logger.info('Ready', { path: dbPath });
 */
export function createLogger(subsystem: string, level?: LogLevel): BryanLogger {
  return new BryanLogger(subsystem, level);
}
