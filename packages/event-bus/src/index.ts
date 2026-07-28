export { EventBus } from './EventBus.js';
export type { BryanEventMap, BryanEventName, BryanEventPayload, EventHandler, Unsubscribe } from './types.js';
import { EventBus } from './EventBus.js';
export const eventBus = new EventBus();
