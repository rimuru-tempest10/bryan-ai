/**
 * VectorStore
 *
 * Semantic memory via LanceDB (ADR-011 — chosen over Qdrant for embedded, local-first operation).
 * LanceDB behaves like SQLite: it's a directory of files, no daemon, no port.
 *
 * Responsibility: store embeddings + enable similarity-based retrieval.
 * The embedding model is injected — VectorStore never calls the LLM directly.
 *
 * See: 07-Memory-System.md Storage Architecture, ADR-011
 */

export interface EmbeddingFn {
  /** Convert a string to a fixed-length float array. */
  embed(text: string): Promise<number[]>;
}

export interface VectorRecord {
  id: string;
  content: string;
  vector: number[];
  type: string;
  projectId?: string;
  modeId?: string;
  createdAt: string;
}

export interface VectorSearchResult {
  id: string;
  content: string;
  score: number;   // cosine similarity 0–1
  type: string;
}

/**
 * VectorStore
 *
 * Wraps LanceDB for semantic similarity search.
 * The table is lazily created on first write.
 *
 * Usage:
 *   const store = new VectorStore(embeddingFn);
 *   await store.open('/path/to/lancedb-dir');
 *   await store.add({ id, content, type });
 *   const results = await store.search('fix the login bug', 5);
 */
export class VectorStore {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private db: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private table: any = null;
  private readonly tableName = 'semantic_memory';

  constructor(private readonly embedFn: EmbeddingFn) {}

  async open(dbPath: string): Promise<void> {
    // Dynamic import — LanceDB is an optional peer dep; fail gracefully if absent.
    try {
      const lancedb = await import('@lancedb/lancedb');
      this.db = await lancedb.connect(dbPath);

      const existing = await this.db.tableNames() as string[];
      if (existing.includes(this.tableName)) {
        this.table = await this.db.openTable(this.tableName);
      }
      // Table is created lazily on first add() call.
    } catch (err) {
      console.warn('[VectorStore] LanceDB not available — semantic search disabled.', err);
    }
  }

  async close(): Promise<void> {
    // LanceDB connections close automatically; nothing explicit needed.
    this.db = null;
    this.table = null;
  }

  /** Add or update a memory entry in the vector store. */
  async add(entry: Omit<VectorRecord, 'vector'>): Promise<void> {
    if (!this.db) return;  // graceful no-op if LanceDB unavailable

    const vector = await this.embedFn.embed(entry.content);
    const record: VectorRecord = { ...entry, vector };

    if (!this.table) {
      // First write — create the table with the correct schema.
      this.table = await this.db.createTable(this.tableName, [record]);
    } else {
      // Upsert: delete existing entry for this id, then add.
      await this.table.delete(`id = '${entry.id}'`);
      await this.table.add([record]);
    }
  }

  /** Remove a memory entry from the vector store. */
  async remove(id: string): Promise<void> {
    if (!this.table) return;
    await this.table.delete(`id = '${id}'`);
  }

  /**
   * Semantic similarity search.
   * Returns up to `limit` results ranked by cosine similarity.
   */
  async search(query: string, limit = 5): Promise<VectorSearchResult[]> {
    if (!this.table) return [];

    const queryVector = await this.embedFn.embed(query);
    const results = await this.table
      .search(queryVector)
      .limit(limit)
      .toArray() as Array<VectorRecord & { _distance: number }>;

    return results.map((r) => ({
      id:      r.id,
      content: r.content,
      type:    r.type,
      // LanceDB returns L2 distance; convert to 0–1 similarity score
      score:   Math.max(0, 1 - r._distance),
    }));
  }

  get isAvailable(): boolean {
    return this.db !== null;
  }
}
