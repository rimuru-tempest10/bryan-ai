# @bryan-ai/event-bus

Typed publish/subscribe event bus for all Bryan AI packages.

**Build order position:** 2 (after `shared`).

## Usage

```ts
import { eventBus } from '@bryan-ai/event-bus';

// Subscribe
const unsub = eventBus.subscribe('Mode_Activated', ({ modeId }) => {
  console.log('Mode changed to', modeId);
});

// Publish
await eventBus.publish('Mode_Activated', { modeId: 'coding' });

// Unsubscribe
unsub();
```

## See also

`06-System-Architecture.md` §3a — Event Bus as a cross-cutting service.