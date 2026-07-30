/**
 * @bryan-ai/memory-system
 *
 * Persistent memory for Bryan AI.
 * See: 07-Memory-System.md, ADR-011 (LanceDB over Qdrant)
 */

import { eventBus } from '@bryan-ai/event-bus';
import { createLogger } from '@bryan-ai/logging';
import { SqliteStore } from './SqliteStore.js';
import { VectorStore } from './VectorStore.js';
import type { EmbeddingFn, VectorSearchResult } from './VectorStore.js';
import type { MemoryEntry, MemorySearchResult, NewMemoryEntry, RetrievalFilter } from './types.js';

export * from './types.js';
export { SqliteStore } from './SqliteStore.js';
export { VectorStore } from './VectorStore.js';
export type { EmbeddingFn, VectorSearchResult } from './VectorStore.js';

const logger = createLogger('memory-system');

// ── MemoryService ─────────────────────────────────────────────────────────────

export interface MemoryServiceConfig {
  sqlitePath: string;
  lanceDbPath: string;
  /** Embedding function for semantic search — injected by apps/desktop. */
  embedFn?: EmbeddingFn;
  maxRetrievalResults?: number;
}

/**
 * MemoryService
 *
 * Public facade over SqliteStore (structured) + VectorStore (semantic).
 *
 * Architecture rule (05-AI-Agent.md, 07-Memory-System.md):
 * - The Agent never owns memory. It calls this service via IMemoryService interface.
 * - All storage is local. Nothing leaves the device (Constitution §3 Privacy).
 * - The user can view, edit, and delete any stored memory (FR-8).
 *
 * Startup:
 *   memoryService.init({ sqlitePath, lanceDbPath, embedFn });
 */
export class MemoryService {
  private readonly sqlite = new SqliteStore();
  private readonly vector: VectorStore;
  private maxResults = 10;
  private ready = false;

  constructor(embedFn?: EmbeddingFn) {
    // Fallback no-op embedding if none provided — semantic search silently disabled.
    const fn: EmbeddingFn = embedFn ?? { embed: async () => [] };
    this.vector = new VectorStore(fn);
  }

  async init(config: MemoryServiceConfig): Promise<void> {
    this.maxResults = config.maxRetrievalResults ?? 10;
    this.sqlite.open(config.sqlitePath);
    await this.vector.open(config.lanceDbPath);
    this.ready = true;
    logger.info('Memory system ready', {
      sqlite: config.sqlitePath,
      lanceDb: config.lanceDbPath,
      semanticSearch: this.vector.isAvailable,
    });
  }

  close(): void {
    this.sqlite.close();
    this.ready = false;
  }

  // ── Write ─────────────────────────────────────────────────────────────────

  /**
   * Store a new memory entry.
   * Writes to SQLite immediately; adds to vector store for semantic recall.
   */
  async store(entry: NewMemoryEntry): Promise<MemoryEntry> {
    this.assertReady();
    const record = this.sqlite.store(entry);

    await this.vector.add({
      id:        record.id,
      content:   record.content,
      type:      record.type,
      projectId: record.projectId,
      modeId:    record.modeId,
      createdAt: record.createdAt,
    });

    logger.debug('Memory stored', { id: record.id, type: record.type });
    void eventBus.publish('Memory_Created', { id: record.id, type: record.type });

    return record;
  }

  /** Update memory content. Refreshes vector embedding. */
  async update(id: string, content: string): Promise<void> {
    this.assertReady();
    this.sqlite.update(id, content);

    const updated = this.sqlite.getById(id);
    if (updated) {
      await this.vector.add({
        id:        updated.id,
        content:   updated.content,
        type:      updated.type,
        projectId: updated.projectId,
        modeId:    updated.modeId,
        createdAt: updated.createdAt,
      });
    }

    logger.debug('Memory updated', { id });
    void eventBus.publish('Memory_Updated', { id, type: updated?.type ?? 'episodic' });
  }

  /** Permanently delete a memory. */
  async forget(id: string): Promise<void> {
    this.assertReady();
    this.sqlite.forget(id);
    await this.vector.remove(id);
    logger.info('Memory forgotten', { id });
    void eventBus.publish('Memory_Deleted', { id });
  }

  // ── Read ──────────────────────────────────────────────────────────────────

  /**
   * Retrieve relevant memories for a query.
   *
   * Strategy (07-Memory-System.md Retrieval Strategy):
   * 1. Semantic search via VectorStore (if available) — finds conceptually similar memories.
   * 2. Keyword search via SqliteStore — catches exact or partial matches.
   * 3. Merge, deduplicate, rank by combined score + recency + importance.
   */
  async retrieve(query: string, filter: RetrievalFilter = {}): Promise<MemorySearchResult[]> {
    this.assertReady();
    const limit = filter.limit ?? this.maxResults;

    const [semanticResults, keywordResults] = await Promise.all([
      this.vector.search(query, limit),
      Promise.resolve(this.sqlite.retrieve(query, { ...filter, limit })),
    ]);

    // Build a map of id → best score across both sources
    const scoreMap = new Map<string, MemorySearchResult>();

    for (const r of semanticResults) {
      const entry = this.sqlite.getById(r.id);
      if (!entry) continue;
      scoreMap.set(r.id, { entry, score: r.score, matchType: 'semantic' });
    }

    for (const entry of keywordResults) {
      if (!scoreMap.has(entry.id)) {
        // Keyword match scores slightly lower than a strong semantic match
        scoreMap.set(entry.id, { entry, score: 0.6, matchType: 'keyword' });
      }
    }

    const merged = [...scoreMap.values()]
      .sort((a, b) => {
        // Primary: score descending
        const scoreDiff = b.score - a.score;
        if (Math.abs(scoreDiff) > 0.05) return scoreDiff;
        // Secondary: importance descending
        return b.entry.importance - a.entry.importance;
      })
      .slice(0, limit);

    logger.debug('Memory retrieved', { query, results: merged.length });
    void eventBus.publish('Memory_Retrieved', {
      ids: merged.map((r) => r.entry.id),
      query,
    });

    return merged;
  }

  /** Return the most recent memories — used to populate working/session context. */
  getRecent(limit = 10, type?: MemoryEntry['type']): MemoryEntry[] {
    this.assertReady();
    return this.sqlite.recent(limit, type);
  }

  // ── Private ───────────────────────────────────────────────────────────────

  private assertReady(): void {
    if (!this.ready) throw new Error('[MemoryService] Call init() before use.');
  }
}

/** Singleton. Call memoryService.init(config) once at app startup. */
export const memoryService = new MemoryService();
