import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '..', '..', 'data', 'rooftop.db');

let db: Database.Database;

export function initDb() {
  mkdirSync(dirname(dbPath), { recursive: true });
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      flagged INTEGER NOT NULL DEFAULT 0
    )
  `);
}

export function insertMessage(text: string) {
  const stmt = db.prepare('INSERT INTO messages (text) VALUES (?)');
  stmt.run(text);
}

export function getRandomMessage(): { text: string } | undefined {
  const stmt = db.prepare(
    `SELECT text FROM messages
     WHERE flagged = 0 AND created_at < unixepoch() - 3600
     ORDER BY RANDOM() LIMIT 1`
  );
  return stmt.get() as { text: string } | undefined;
}

export function cleanupOldMessages() {
  const stmt = db.prepare(
    'DELETE FROM messages WHERE created_at < unixepoch() - (30 * 24 * 3600)'
  );
  const result = stmt.run();
  if (result.changes > 0) {
    console.log(`Cleaned up ${result.changes} old messages`);
  }
}
