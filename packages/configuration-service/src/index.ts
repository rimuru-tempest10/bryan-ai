/**
 * @bryan-ai/configuration-service
 * Single source of truth for all Bryan AI configuration.
 * Cross-cutting — importable by any package.
 */
export { ConfigService } from './ConfigService.js';
export type { BryanConfig, AgentConfig, MemoryConfig, VoiceConfig, ModeConfig, SecurityConfig } from './types.js';
export { DEFAULT_CONFIG } from './types.js';

import { ConfigService } from './ConfigService.js';
/** Singleton. Call configService.load(path) once at app startup. */
export const configService = new ConfigService();
