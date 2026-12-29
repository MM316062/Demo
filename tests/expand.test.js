import { describe, expect, it } from 'vitest';
import { createExpandingMap, MAX_GATES } from '../src/game/expandingMap.js';
import {
  START_TILES, TILE_EVERY, WAVE_BREAK, buildTower, canStartWave, chooseTile, createGame,
  startWave, update,
} from '../src/game/state.js';

// Powtarzalne "losowanie", żeby nieudany test dało się odtworzyć.
function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

function expectConnected(map) {
  expect(map.routes).toHaveLength(map.gates.length);
  for (const { cells } of map.routes) {
    expect(cells.at(-1)).toEqual({ col: 0, row: 0 });
    for (let i = 1; i < cells.length; i++) {
      const step = Math.abs(cells[i].col - cells[i - 1].col) + Math.abs(cells[i].row - cells[i - 1].row);
      expect(step).toBe(1);
    }
  }
}

describe('rozbudowywana mapa', () => {
  it('zaczyna od kwadratu 3x3 z rdzeniem w środku i jedną bramą', () => {
    const map = createExpandingMap();
    expect(map.tiles).toHaveLength(1);
    expect(map.gates).toHaveLength(1);
    expect(map.isPath(0, 0)).toBe(true);
    expect(map.isBuildable(-1, -1)).toBe(true);
    expect(map.isBuildable(2, 0)).toBe(false); // tu nie ma jeszcze klocka
  });

  it('nigdy nie da się zamknąć drogi ani przekroczyć dwóch bram', () => {
    let forks = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const map = createExpandingMap();
      const random = seeded(seed);
      for (let step = 0; step < 30; step++) {
        const offers = map.createOffers(random);
        expect(offers.length, `ziarno ${seed}, krok ${step}`).toBeGreaterThan(0);
        map.place(offers[Math.floor(random() * offers.length)]);
        expect(map.gates.length).toBeLessThanOrEqual(MAX_GATES);
      }
      expectConnected(map);
      expect(map.tiles).toHaveLength(31);
      if (map.gates.length === MAX_GATES) forks++;
    }
    expect(forks).toBeGreaterThan(0);
  }, 60000);
});

describe('tryb rozbudowy', () => {
  const newGame = () => createGame({ mode: 'expand', random: seeded(5) });
  const prepared = () => {
    const game = newGame();
    for (let i = 0; i < START_TILES; i++) chooseTile(game, 0);
    return game;
  };
  // Wrogowie giną od razu, więc fala kończy się po wypuszczeniu ostatniego.
  const clearWave = (game) => {
    for (let i = 0; i < 2000 && game.status === 'wave'; i++) {
      update(game, 0.1);
      game.enemies = [];
    }
  };

  it('wymaga dołożenia klocków przed pierwszą falą', () => {
    const game = newGame();
    expect(canStartWave(game)).toBe(false);
    for (let i = 0; i < START_TILES; i++) expect(chooseTile(game, 0)).toBe(true);
    expect(game.offer).toBeNull();
    expect(game.countdown).toBeNull();
    expect(startWave(game)).toBe(true);
  });

  it(`co ${TILE_EVERY} fale daje nowy klocek i nie kończy gry`, () => {
    const game = prepared();
    for (let wave = 1; wave <= 6; wave++) {
      expect(startWave(game)).toBe(true);
      clearWave(game);
      expect(game.status).toBe('ready');
      if (wave % TILE_EVERY) {
        expect(game.offer).toBeNull();
      } else {
        expect(game.offer.length).toBeGreaterThan(0);
        expect(canStartWave(game)).toBe(false);
        chooseTile(game, 0);
        expect(game.countdown).toBe(WAVE_BREAK);
      }
    }
    expect(game.map.tiles).toHaveLength(1 + START_TILES + 2);
  });

  it('z czasem wrogowie są wytrzymalsi i liczniejsi', () => {
    const early = prepared();
    startWave(early);
    const late = prepared();
    late.wave = 9;
    startWave(late);
    expect(late.queue.length).toBeGreaterThan(early.queue.length);
    expect(late.queue[0].maxHp).toBeGreaterThan(early.queue[0].maxHp);
  });

  it('wrogowie docierają do rdzenia, a wieże można stawiać tylko na klockach', () => {
    const game = prepared();
    expect(buildTower(game, 'cube', 50, 50)).toBe(false);
    startWave(game);
    for (let i = 0; i < 1000 && game.status === 'wave'; i++) update(game, 0.1);
    expect(game.lives).toBeLessThan(20);
  });
});
