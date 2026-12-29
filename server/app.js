// REST API gry. Osobno od index.js, żeby testy mogły uruchomić je na bazie w pamięci.
import express from 'express';
import { GAME_MODES } from '../src/game/modes.js';
import { START_LIVES } from '../src/game/state.js';
import { WAVES } from '../src/game/waves.js';

export const NAME_LENGTH = 16;
const RANKING_SIZE = 10;
const MAX_ENDLESS_WAVES = 10000;

const isMode = (mode) => GAME_MODES.some(({ id }) => id === mode);

const isInt = (value, max) => Number.isInteger(value) && value >= 0 && value <= max;

// Zwraca oczyszczony wynik albo tekst błędu. Danym z przeglądarki nie ufamy.
function parseResult(body) {
  const { name, waves, lives, gold, mode = 'core' } = body ?? {};
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (!trimmed || trimmed.length > NAME_LENGTH) return { error: `Imię musi mieć 1–${NAME_LENGTH} znaków.` };
  if (!isMode(mode)) return { error: 'Nieznany tryb gry.' };
  if (!isInt(waves, mode === 'core' ? WAVES.length : MAX_ENDLESS_WAVES)) return { error: 'Niepoprawna liczba fal.' };
  if (!isInt(lives, START_LIVES)) return { error: 'Niepoprawne zdrowie rdzenia.' };
  if (!isInt(gold, 100000)) return { error: 'Niepoprawna ilość złota.' };
  return { result: { name: trimmed, waves, lives, gold, mode } };
}

export function createApp(db, { staticDir } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1kb' }));

  app.get('/api/ranking', (request, response) => {
    const { mode = 'core' } = request.query;
    if (!isMode(mode)) return response.status(400).json({ error: 'Nieznany tryb gry.' });
    return response.json(db.getRanking(RANKING_SIZE, mode));
  });

  app.post('/api/results', (request, response) => {
    const { result, error } = parseResult(request.body);
    if (error) return response.status(400).json({ error });
    return response.status(201).json({ id: db.addResult(result) });
  });

  // Po "npm run build" ten sam serwer wydaje też pliki gry.
  if (staticDir) app.use(express.static(staticDir));

  return app;
}
