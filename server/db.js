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

  // Znaki "?" to parametry: wartości od gracza nigdy nie są sklejane z kodem SQL.
  const insert = db.prepare('INSERT INTO results (name, waves, lives, gold) VALUES (?, ?, ?, ?)');
  const top = db.prepare(`
    SELECT id, name, waves, lives, gold FROM results
    ORDER BY waves DESC, lives DESC, gold DESC, id ASC
    LIMIT ?
  `);

  return {
    addResult({ name, waves, lives, gold }) {
      return Number(insert.run(name, waves, lives, gold).lastInsertRowid);
    },
    getRanking(limit) {
      return top.all(limit).map((row) => ({ ...row }));
    },
    close: () => db.close(),
  };
}
