# @bryan-ai/configuration-service

Single source of truth for all Bryan AI configuration.

**Build order position:** 3 (after `shared`, `event-bus`).

## Usage

```ts
import { configService } from '@bryan-ai/configuration-service';

// At app startup (apps/desktop):
configService.load('/path/to/config.json');

// In any package:
const model = configService.get('agent').model;
configService.set('agent', { ...configService.get('agent'), model: 'llama3' });
```

## See also

`06-System-Architecture.md` §3a — Configuration Service as a cross-cutting service.
