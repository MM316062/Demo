// Start serwera.
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openDatabase } from './db.js';

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

// Port z argumentu ma pierwszeństwo: "npm run dev" podaje 3000, więc zmienna PORT ustawiona
// w otoczeniu (np. dla gry) nie przestawi serwera API na zły port.
const port = Number(process.argv[2] || process.env.PORT) || 3000;
// Domyślnie serwer widać tylko z tego komputera.
const host = process.env.HOST || '127.0.0.1';

mkdirSync(fromRoot('data'), { recursive: true });
const db = openDatabase(fromRoot('data/ranking.db'));
const dist = fromRoot('dist');
const app = createApp(db, { staticDir: existsSync(dist) ? dist : undefined });

app.listen(port, host, (error) => {
  if (error) throw error;
  console.log(`Serwer działa: http://localhost:${port}`);
});
