import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../server/app.js';
import { openDatabase } from '../server/db.js';

const db = openDatabase(':memory:'); // baza tylko na czas testów
let server;
let url;

beforeAll(async () => {
  server = createApp(db).listen(0, '127.0.0.1'); // port 0 = dowolny wolny
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
});
afterAll(() => {
  server.close();
  db.close();
});

const send = (body) => fetch(`${url}/api/results`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
const good = { name: 'Ala', waves: 3, lives: 5, gold: 40 };

describe('API rankingu', () => {
  it('odrzuca niepoprawne dane', async () => {
    for (const change of [
      { name: '  ' }, { name: 'x'.repeat(17) }, { name: 5 },
      { waves: 6 }, { lives: -1 }, { gold: 1.5 }, { gold: '10' },
    ]) {
      expect((await send({ ...good, ...change })).status).toBe(400);
    }
    expect(await (await fetch(`${url}/api/ranking`)).json()).toEqual([]);
  });

  it('zapisuje wyniki i sortuje: fale, potem rdzeń, potem złoto', async () => {
    const results = [
      good,
      { name: 'Ola', waves: 5, lives: 1, gold: 0 },
      { name: 'Ela', waves: 3, lives: 5, gold: 90 },
      { name: 'Iza', waves: 3, lives: 9, gold: 0 },
    ];
    for (const result of results) expect((await send(result)).status).toBe(201);

    const ranking = await (await fetch(`${url}/api/ranking`)).json();
    expect(ranking.map((row) => row.name)).toEqual(['Ola', 'Iza', 'Ela', 'Ala']);
  });

  it('traktuje imię jak zwykły tekst, nie jak kod SQL', async () => {
    const name = "'); DROP TABLE--";
    expect((await send({ ...good, name })).status).toBe(201);
    const ranking = await (await fetch(`${url}/api/ranking`)).json();
    expect(ranking.map((row) => row.name)).toContain(name);
  });

  it('prowadzi osobny ranking dla każdego trybu', async () => {
    expect((await send({ name: 'Ula', waves: 12, lives: 0, gold: 3, mode: 'expand' })).status).toBe(201);
    expect((await send({ ...good, mode: 'inny' })).status).toBe(400);
    const expand = await (await fetch(`${url}/api/ranking?mode=expand`)).json();
    const core = await (await fetch(`${url}/api/ranking`)).json();
    expect(expand.map((row) => row.name)).toEqual(['Ula']);
    expect(core.map((row) => row.name)).not.toContain('Ula');
  });
});
