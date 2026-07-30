import type { MemoryType } from '@bryan-ai/shared';

/**
 * Memory-system internal types.
 * See: 07-Memory-System.md
 */

export interface MemoryEntry {
  id: string;
  type: MemoryType;
  content: string;
  /** ISO timestamp */
  createdAt: string;
  /** ISO timestamp */
  updatedAt: string;
  tags: string[];
  projectId?: string;
  modeId?: string;
  /** 0–1 importance score. Higher = surfaced first during retrieval. */
  importance: number;
  /** 'temporary' | 'session' | 'persistent' | 'sensitive' */
  privacyLevel: string;
}

/** What callers pass to store() — id, timestamps, defaults are generated internally. */
export type NewMemoryEntry = Pick<MemoryEntry, 'type' | 'content'> &
  Partial<Pick<MemoryEntry, 'tags' | 'projectId' | 'modeId' | 'importance' | 'privacyLevel'>>;

/** Result of a retrieval or search query. */
export interface MemorySearchResult {
  entry: MemoryEntry;
  /** Relevance score (0–1). Higher = more relevant. */
  score: number;
  /** How the result was found: 'keyword' | 'semantic' | 'exact'. */
  matchType: 'keyword' | 'semantic' | 'exact';
}

/** Filters passed to retrieve() to narrow results. */
export interface RetrievalFilter {
  type?: MemoryType;
  projectId?: string;
  modeId?: string;
  tags?: string[];
  limit?: number;
}
