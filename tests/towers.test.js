import { describe, expect, it } from 'vitest';
import {
  EARLY_GOLD, START_GOLD, WAVE_BREAK, buildTower, createGame, startWave, update,
} from '../src/game/state.js';
import { TOWER_TYPES } from '../src/game/towers.js';

// Gra w trakcie fali z jednym wrogiem postawionym tuż przy starcie ścieżki.
function gameWithEnemy(extra = {}) {
  const game = createGame();
  game.status = 'wave';
  game.wave = 1;
  game.enemies = [{ id: 1, type: 'cube', hp: 30, distance: 1, slow: 1, slowFor: 0, ...extra }];
  return game;
}

describe('budowanie', () => {
  it('pobiera złoto i nie pozwala budować na zajętym polu ani na ścieżce', () => {
    const game = createGame();
    expect(buildTower(game, 'cube', 0, 0)).toBe(true);
    expect(game.gold).toBe(START_GOLD - TOWER_TYPES.cube.cost);
    expect(buildTower(game, 'cube', 0, 0)).toBe(false);
    expect(buildTower(game, 'cube', 0, 2)).toBe(false);
  });

  it('nie pozwala budować bez złota', () => {
    const game = createGame();
    game.gold = TOWER_TYPES.cube.cost - 1;
    expect(buildTower(game, 'cube', 0, 0)).toBe(false);
    expect(game.towers).toHaveLength(0);
  });
});

describe('strzelanie', () => {
  it('wieża rani wroga w zasięgu i czeka przed następnym strzałem', () => {
    const game = gameWithEnemy();
    buildTower(game, 'cube', 1, 1);
    update(game, 0.01);
    update(game, 0.01);
    expect(game.enemies[0].hp).toBe(30 - TOWER_TYPES.cube.damage);
  });

  it('nie strzela poza zasięg', () => {
    const game = gameWithEnemy();
    buildTower(game, 'cube', 15, 0);
    update(game, 0.01);
    expect(game.enemies[0].hp).toBe(30);
  });

  it('za zniszczenie wroga daje złoto', () => {
    const game = gameWithEnemy({ hp: 1 });
    buildTower(game, 'cube', 1, 1);
    const gold = game.gold;
    update(game, 0.01);
    expect(game.enemies).toHaveLength(0);
    expect(game.gold).toBe(gold + 6);
  });

  it('pierścień spowalnia trafionego', () => {
    const slowed = gameWithEnemy();
    const normal = gameWithEnemy();
    buildTower(slowed, 'ring', 1, 1);
    for (const game of [slowed, normal]) {
      update(game, 0.1);
      update(game, 0.1);
    }
    expect(slowed.enemies[0].distance).toBeLessThan(normal.enemies[0].distance);
  });
});

describe('premia za wcześniejsze wypuszczenie fali', () => {
  it('daje złoto za każdą sekundę z licznika', () => {
    const game = createGame();
    game.wave = 1;
    game.countdown = 6.2;
    startWave(game);
    expect(game.gold).toBe(START_GOLD + 7 * EARLY_GOLD);
  });

  it('nie daje premii za pierwszą falę ani za start automatyczny', () => {
    const first = createGame();
    startWave(first);
    expect(first.gold).toBe(START_GOLD);

    const auto = createGame();
    auto.wave = 1;
    auto.countdown = WAVE_BREAK;
    update(auto, WAVE_BREAK + 1);
    expect(auto.status).toBe('wave');
    expect(auto.gold).toBe(START_GOLD);
  });
});
