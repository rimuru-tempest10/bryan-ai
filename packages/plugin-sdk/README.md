# @bryan-ai/plugin-sdk

Public SDK for building Bryan AI plugins.

**Build order position:** 4 (after `shared`, `event-bus`, `configuration-service`).

Plugin developers depend **only** on this package — never on `core-agent` internals or other packages directly. This is ADR-010.

## Plugin structure

```
packages/plugins/my-plugin/
├── manifest.json     ← declares capabilities, permissions, entry
├── src/
│   └── index.ts      ← implements BryanPlugin
├── README.md
└── package.json
```

## Implementing a plugin

```ts
import type { BryanPlugin, PluginContext, ToolResult } from '@bryan-ai/plugin-sdk';

const MyPlugin: BryanPlugin = {
  async onLoad(ctx: PluginContext) {
    ctx.logger.info('My plugin loaded');
  },
  tools: {
    'my-plugin.doSomething': async (_input, ctx) => {
      return { success: true, output: 'done' };
    },
  },
};

export default MyPlugin;
```

## See also

`10-Plugins.md`, `06-System-Architecture.md` §3, ADR-010.
