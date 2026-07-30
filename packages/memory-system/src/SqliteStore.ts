import Database from 'better-sqlite3';
import { randomUUID } from 'node:crypto';
import type { MemoryEntry, NewMemoryEntry, RetrievalFilter } from './types.js';

/**
 * SqliteStore
 *
 * Handles all structured memory: session, episodic, preference, procedural, project.
 * Semantic memory (vector search) is handled by VectorStore.
 *
 * Storage: single local SQLite file (path from ConfigService, resolved at startup).
 * See: 07-Memory-System.md Storage Architecture, ADR-011
 */
export class SqliteStore {
  private db!: Database.Database;

  /** Call once at app startup before any read/write. */
  open(dbPath: string): void {
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');  // write-ahead log — better concurrent reads
    this.db.pragma('foreign_keys = ON');
    this.migrate();
  }

  close(): void {
    this.db?.close();
  }

  // ── CRUD ─────────────────────────────────────────────────────────────────

  store(entry: NewMemoryEntry): MemoryEntry {
    const now = new Date().toISOString();
    const record: MemoryEntry = {
      id:           randomUUID(),
      type:         entry.type,
      content:      entry.content,
      createdAt:    now,
      updatedAt:    now,
      tags:         entry.tags         ?? [],
      projectId:    entry.projectId,
      modeId:       entry.modeId,
      importance:   entry.importance   ?? 0.5,
      privacyLevel: entry.privacyLevel ?? 'persistent',
    };

    this.db.prepare(`
      INSERT INTO memories
        (id, type, content, created_at, updated_at, tags, project_id, mode_id, importance, privacy_level)
      VALUES
        (@id, @type, @content, @createdAt, @updatedAt, @tags, @projectId, @modeId, @importance, @privacyLevel)
    `).run({
      ...record,
      tags:      JSON.stringify(record.tags),
      projectId: record.projectId ?? null,
      modeId:    record.modeId    ?? null,
    });

    return record;
  }

  getById(id: string): MemoryEntry | null {
    const row = this.db.prepare('SELECT * FROM memories WHERE id = ?').get(id) as RawRow | undefined;
    return row ? this.toEntry(row) : null;
  }

  update(id: string, content: string): void {
    this.db.prepare(
      'UPDATE memories SET content = ?, updated_at = ? WHERE id = ?'
    ).run(content, new Date().toISOString(), id);
  }

  forget(id: string): void {
    this.db.prepare('DELETE FROM memories WHERE id = ?').run(id);
  }

  /**
   * Keyword / filter-based retrieval.
   * Used alongside VectorStore.search() — results are merged and ranked in MemoryService.
   */
  retrieve(query: string, filter: RetrievalFilter = {}): MemoryEntry[] {
    const conditions: string[] = ["content LIKE @query"];
    const params: Record<string, unknown> = { query: `%${query}%` };

    if (filter.type)      { conditions.push('type = @type');           params['type']      = filter.type; }
    if (filter.projectId) { conditions.push('project_id = @projectId');params['projectId'] = filter.projectId; }
    if (filter.modeId)    { conditions.push('mode_id = @modeId');      params['modeId']    = filter.modeId; }

    const limit = filter.limit ?? 20;
    const sql = `
      SELECT * FROM memories
      WHERE ${conditions.join(' AND ')}
      ORDER BY importance DESC, updated_at DESC
      LIMIT ${limit}
    `;

    const rows = this.db.prepare(sql).all(params) as RawRow[];
    return rows.map(this.toEntry);
  }

  /** Return the N most recently updated memories — used for working/session context. */
  recent(limit = 10, type?: MemoryEntry['type']): MemoryEntry[] {
    const sql = type
      ? 'SELECT * FROM memories WHERE type = ? ORDER BY updated_at DESC LIMIT ?'
      : 'SELECT * FROM memories ORDER BY updated_at DESC LIMIT ?';
    const params = type ? [type, limit] : [limit];
    const rows = this.db.prepare(sql).all(...params) as RawRow[];
    return rows.map(this.toEntry);
  }

  // ── Migration ─────────────────────────────────────────────────────────────

  private migrate(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memories (
        id            TEXT PRIMARY KEY,
        type          TEXT NOT NULL,
        content       TEXT NOT NULL,
        created_at    TEXT NOT NULL,
        updated_at    TEXT NOT NULL,
        tags          TEXT NOT NULL DEFAULT '[]',
        project_id    TEXT,
        mode_id       TEXT,
        importance    REAL NOT NULL DEFAULT 0.5,
        privacy_level TEXT NOT NULL DEFAULT 'persistent'
      );

      CREATE INDEX IF NOT EXISTS idx_memories_type       ON memories(type);
      CREATE INDEX IF NOT EXISTS idx_memories_project_id ON memories(project_id);
      CREATE INDEX IF NOT EXISTS idx_memories_updated_at ON memories(updated_at DESC);
    `);
  }

  private toEntry(row: RawRow): MemoryEntry {
    return {
      id:           row.id,
      type:         row.type as MemoryEntry['type'],
      content:      row.content,
      createdAt:    row.created_at,
      updatedAt:    row.updated_at,
      tags:         JSON.parse(row.tags) as string[],
      projectId:    row.project_id ?? undefined,
      modeId:       row.mode_id    ?? undefined,
      importance:   row.importance,
      privacyLevel: row.privacy_level,
    };
  }
}

interface RawRow {
  id: string;
  type: string;
  content: string;
  created_at: string;
  updated_at: string;
  tags: string;
  project_id: string | null;
  mode_id: string | null;
  importance: number;
  privacy_level: string;
}
