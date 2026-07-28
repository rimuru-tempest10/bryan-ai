import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { BryanConfig } from "./types.js";
import { DEFAULT_CONFIG } from "./types.js";

/**
 * ConfigService
 *
 * Single source of truth for all Bryan AI configuration.
 *
 * Design constraints (06-System-Architecture.md §3a, §4):
 * - Cross-cutting: any package may depend on this directly.
 * - Singleton per process — all packages read the same values.
 * - Reads from a JSON file on disk; deep-merges defaults for missing keys.
 * - Packages never parse config files themselves.
 *
 * Startup requirement:
 *   configService.load(path) must be called once in apps/desktop before
 *   any package calls configService.get().
 */
export class ConfigService {
  private config: BryanConfig = structuredClone(DEFAULT_CONFIG);
  private configPath: string | null = null;
  private loaded = false;

  /**
   * Load config from disk.
   * If the file doesn't exist, defaults are written and used.
   */
  load(configPath: string): void {
    this.configPath = configPath;

    if (!existsSync(configPath)) {
      this.ensureDir(configPath);
      writeFileSync(
        configPath,
        JSON.stringify(DEFAULT_CONFIG, null, 2),
        "utf8",
      );
      this.config = structuredClone(DEFAULT_CONFIG);
      this.loaded = true;
      return;
    }

    try {
      const raw = readFileSync(configPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<BryanConfig>;
      this.config = this.deepMerge(DEFAULT_CONFIG, parsed);
      this.loaded = true;
    } catch (err) {
      console.error(
        "[ConfigService] Failed to parse config — using defaults.",
        err,
      );
      this.config = structuredClone(DEFAULT_CONFIG);
      this.loaded = true;
    }
  }

  /**
   * Get a config section. Returns a deep clone — callers cannot mutate internals.
   */
  get<K extends keyof BryanConfig>(section: K): BryanConfig[K] {
    this.assertLoaded();
    return structuredClone(this.config[section]);
  }

  /**
   * Update a config section and persist to disk.
   */
  set<K extends keyof BryanConfig>(section: K, value: BryanConfig[K]): void {
    this.assertLoaded();
    this.config[section] = structuredClone(value);
    this.persist();
  }

  /** Full config snapshot (deep clone). */
  getAll(): BryanConfig {
    this.assertLoaded();
    return structuredClone(this.config);
  }

  /** Reset a section to its default and persist. */
  reset<K extends keyof BryanConfig>(section: K): void {
    this.assertLoaded();
    this.config[section] = structuredClone(DEFAULT_CONFIG[section]);
    this.persist();
  }

  // ── Private ──────────────────────────────────────────────────────────────

  private assertLoaded(): void {
    if (!this.loaded) {
      throw new Error(
        "[ConfigService] Call load() before accessing configuration.",
      );
    }
  }

  private persist(): void {
    if (!this.configPath) return;
    try {
      writeFileSync(
        this.configPath,
        JSON.stringify(this.config, null, 2),
        "utf8",
      );
    } catch (err) {
      console.error("[ConfigService] Failed to persist config.", err);
    }
  }

  private ensureDir(filePath: string): void {
    const dir = dirname(filePath);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  }

  private deepMerge<T extends object>(defaults: T, partial: Partial<T>): T {
    const result = structuredClone(defaults);

    for (const key of Object.keys(defaults) as Array<keyof T>) {
      const partialValue = partial[key];

      if (partialValue !== undefined && typeof partialValue === "object") {
        result[key] = {
          ...defaults[key],
          ...partialValue,
        };
      }
    }

    return result;
  }
}
