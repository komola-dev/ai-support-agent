// SQLite storage for the knowledge base.
// Uses the built-in node:sqlite module (Node.js 22.5+) — no native compilation needed.
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chunkDocument } from './retrieval.js';
import { SEED_ARTICLES } from './seed.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const db = new DatabaseSync(path.join(here, '..', 'knowledge.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS documents (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT NOT NULL,
    content    TEXT NOT NULL,
    source     TEXT NOT NULL DEFAULT 'manual',   -- manual | upload | seed
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS chunks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    position    INTEGER NOT NULL,
    heading     TEXT,
    text        TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_chunks_doc ON chunks(document_id);

  CREATE TABLE IF NOT EXISTS handoffs (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    question   TEXT NOT NULL,
    name       TEXT,
    contact    TEXT,
    delivered  INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const insertDoc = db.prepare('INSERT INTO documents (title, content, source) VALUES (?, ?, ?)');
const insertChunk = db.prepare(
  'INSERT INTO chunks (document_id, position, heading, text) VALUES (?, ?, ?, ?)'
);

export function addDocument({ title, content, source = 'manual' }) {
  db.exec('BEGIN');
  try {
    const { lastInsertRowid } = insertDoc.run(title, content, source);
    const docId = Number(lastInsertRowid);
    chunkDocument(content).forEach((c, i) => insertChunk.run(docId, i, c.heading, c.text));
    db.exec('COMMIT');
    return getDocument(docId);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function listDocuments() {
  return db
    .prepare(
      `SELECT d.id, d.title, d.source, d.created_at,
              length(d.content) AS chars,
              substr(d.content, 1, 220) AS preview,
              (SELECT COUNT(*) FROM chunks c WHERE c.document_id = d.id) AS chunk_count
         FROM documents d
        ORDER BY d.id DESC`
    )
    .all();
}

export function getDocument(id) {
  return db.prepare('SELECT * FROM documents WHERE id = ?').get(id);
}

export function deleteDocument(id) {
  return db.prepare('DELETE FROM documents WHERE id = ?').run(id).changes > 0;
}

export function allChunks() {
  return db
    .prepare(
      `SELECT c.id, c.document_id, c.heading, c.text, d.title
         FROM chunks c JOIN documents d ON d.id = c.document_id
        ORDER BY c.document_id, c.position`
    )
    .all();
}

export function stats() {
  return {
    documents: db.prepare('SELECT COUNT(*) AS n FROM documents').get().n,
    chunks: db.prepare('SELECT COUNT(*) AS n FROM chunks').get().n,
    handoffs: db.prepare('SELECT COUNT(*) AS n FROM handoffs').get().n,
  };
}

export function logHandoff({ question, name, contact, delivered }) {
  db.prepare('INSERT INTO handoffs (question, name, contact, delivered) VALUES (?, ?, ?, ?)').run(
    question,
    name || null,
    contact || null,
    delivered ? 1 : 0
  );
}

// Seed demo articles on the very first run so the chat works out of the box.
if (stats().documents === 0) {
  for (const a of SEED_ARTICLES) addDocument({ ...a, source: 'seed' });
  console.log(`[db] Seeded ${SEED_ARTICLES.length} demo articles into knowledge.db`);
}
