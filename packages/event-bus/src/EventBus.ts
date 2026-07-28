import type { BryanEventName, BryanEventPayload, EventHandler, Unsubscribe } from './types.js';

/**
 * EventBus — typed in-process pub/sub.
 * See: 06-System-Architecture.md §3a, ADR-004
 */
export class EventBus {
  private readonly handlers = new Map<BryanEventName, Set<EventHandler<BryanEventName>>>();

  subscribe<E extends BryanEventName>(event: E, handler: EventHandler<E>): Unsubscribe {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    const set = this.handlers.get(event)!;
    set.add(handler as EventHandler<BryanEventName>);
    return () => set.delete(handler as EventHandler<BryanEventName>);
  }

  async publish<E extends BryanEventName>(event: E, payload: BryanEventPayload<E>): Promise<void> {
    const set = this.handlers.get(event);
    if (!set || set.size === 0) return;
    const promises: Promise<void>[] = [];
    for (const handler of set) {
      try {
        const result = (handler as EventHandler<E>)(payload);
        if (result instanceof Promise) {
          promises.push(result.catch((err: unknown) => { console.error(`[EventBus] "${event}" handler threw:`, err); }));
        }
      } catch (err) { console.error(`[EventBus] "${event}" sync handler threw:`, err); }
    }
    if (promises.length > 0) await Promise.all(promises);
  }

  clear(event: BryanEventName): void    { this.handlers.get(event)?.clear(); }
  clearAll(): void                       { this.handlers.clear(); }
  subscriberCount(event: BryanEventName) { return this.handlers.get(event)?.size ?? 0; }
}
