// Dostęp do bazy. Używamy SQLite wbudowanego w Node.js, więc nie trzeba nic doinstalowywać.
import { DatabaseSync } from 'node:sqlite';

export function openDatabase(path) {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS results (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      waves      INTEGER NOT NULL,
      lives      INTEGER NOT NULL,
      gold       INTEGER NOT NULL,
      created_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  // Starsza baza nie ma kolumny z trybem: dopisujemy ją, a dawne wyniki to tryb "core".
  const columns = db.prepare('PRAGMA table_info(results)').all();
  if (!columns.some((column) => column.name === 'mode')) {
    db.exec("ALTER TABLE results ADD COLUMN mode TEXT NOT NULL DEFAULT 'core'");
  }

  // Znaki "?" to parametry: wartości od gracza nigdy nie są sklejane z kodem SQL.
  const insert = db.prepare('INSERT INTO results (name, waves, lives, gold, mode) VALUES (?, ?, ?, ?, ?)');
  const top = db.prepare(`
    SELECT id, name, waves, lives, gold FROM results
    WHERE mode = ?
    ORDER BY waves DESC, lives DESC, gold DESC, id ASC
    LIMIT ?
  `);

  return {
    addResult({ name, waves, lives, gold, mode }) {
      return Number(insert.run(name, waves, lives, gold, mode).lastInsertRowid);
    },
    getRanking(limit, mode) {
      return top.all(mode, limit).map((row) => ({ ...row }));
    },
    close: () => db.close(),
  };
}
