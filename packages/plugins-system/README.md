# @bryan-ai/plugins-system

Plugin loader, registry, lifecycle management, and capability routing.

**Build order position:** 5 (after `plugin-sdk`).

This is an internal package. Plugin developers never import from here — they use `@bryan-ai/plugin-sdk` only (ADR-010).

## Responsibilities

- Discover plugins in `packages/plugins/`
- Validate manifests
- Load / enable / disable / unload plugins
- Maintain the capability registry (tool name → plugin)
- Route tool calls from the Agent to the right plugin
- Isolate plugin failures from the core

## See also

`10-Plugins.md`, `06-System-Architecture.md` §3
