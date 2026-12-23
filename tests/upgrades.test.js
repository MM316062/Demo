import { describe, expect, it } from 'vitest';
import {
  OVERLAP_GOLD, RISK_GOLD, START_GOLD, canStartWave, createGame, getEarlyBonus, sellTower, startWave,
  update, upgradeTower, buildTower,
} from '../src/game/state.js';
import { TOWER_TYPES, getTowerStats } from '../src/game/towers.js';

function run(game, seconds) {
  for (let t = 0; t < seconds; t += 0.1) update(game, 0.1);
}

describe('zazębianie fal', () => {
  it('następną falę można dołożyć dopiero przy ostatnich 10% poprzedniej', () => {
    const game = createGame();
    startWave(game); // 6 sześcianów co 1,2 s
    run(game, 4); // wyszło 4, czeka 2
    expect(canStartWave(game)).toBe(false);
    expect(startWave(game)).toBe(false);
    run(game, 1); // wyszło 5, czeka 1
    expect(canStartWave(game)).toBe(true);
  });

  it('dołożenie fali zachowuje czekających wrogów i płaci za ryzyko', () => {
    const game = createGame();
    startWave(game);
    run(game, 5);
    const alive = game.enemies.length + game.queue.length;
    const bonus = getEarlyBonus(game);
    expect(bonus).toBe(OVERLAP_GOLD + alive * RISK_GOLD);

    const gold = game.gold;
    startWave(game);
    expect(game.gold).toBe(gold + bonus);
    expect(game.wave).toBe(2);
    expect(game.queue).toHaveLength(1 + 12); // 1 z fali pierwszej i cała druga
    run(game, 1.3);
    expect(game.enemies.length).toBeGreaterThan(5);
  });

  it('po ostatniej fali nie ma czego wypuszczać', () => {
    const game = createGame();
    game.wave = 5;
    expect(canStartWave(game)).toBe(false);
  });
});

describe('ulepszenia i sprzedaż', () => {
  it('ulepszenie kosztuje, działa i nie da się kupić dwa razy', () => {
    const game = createGame();
    buildTower(game, 'cube', 0, 0);
    const [tower] = game.towers;
    expect(upgradeTower(game, tower, 1)).toBe(true);
    expect(getTowerStats(tower).damage).toBeCloseTo(TOWER_TYPES.cube.damage * 1.6);
    expect(upgradeTower(game, tower, 1)).toBe(false);
    expect(game.gold).toBe(START_GOLD - 50 - 50);
  });

  it('nie pozwala ulepszyć bez złota', () => {
    const game = createGame();
    buildTower(game, 'cube', 0, 0);
    game.gold = 0;
    expect(upgradeTower(game, game.towers[0], 0)).toBe(false);
  });

  it('sprzedaż oddaje 70% włożonego złota i zwalnia pole', () => {
    const game = createGame();
    buildTower(game, 'cube', 0, 0);
    const [tower] = game.towers;
    upgradeTower(game, tower, 0); // razem włożone 90
    const gold = game.gold;
    expect(sellTower(game, tower)).toBe(true);
    expect(game.gold).toBe(gold + 63);
    expect(game.towers).toHaveLength(0);
    expect(sellTower(game, tower)).toBe(false);
  });
});

describe('odparte fale (do rankingu)', () => {
  it('liczy falę dopiero, gdy znikną wszyscy jej wrogowie', () => {
    const game = createGame();
    startWave(game);
    run(game, 5);
    startWave(game); // nakładamy drugą falę na pierwszą
    expect(game.clearedWaves).toBe(0);
    game.lives = 1000;
    while (game.status === 'wave') update(game, 0.1);
    expect(game.clearedWaves).toBe(2);
  });
});
