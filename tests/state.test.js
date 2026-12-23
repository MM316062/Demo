import { describe, expect, it } from 'vitest';
import { START_LIVES, WAVE_BREAK, createGame, startWave, update } from '../src/game/state.js';
import { WAVES, buildSpawnQueue } from '../src/game/waves.js';

// Symuluje grę krokami po 0,1 s aż do końca trwającej fali.
function finishWave(game) {
  for (let i = 0; i < 2000 && game.status === 'wave'; i++) update(game, 0.1);
}

describe('fale', () => {
  it('kolejka pojawień ma właściwe odstępy', () => {
    const queue = buildSpawnQueue([
      { type: 'cube', count: 2, interval: 1 },
      { type: 'dart', count: 1, interval: 0.5 },
    ]);
    expect(queue).toEqual([
      { type: 'cube', at: 0 },
      { type: 'cube', at: 1 },
      { type: 'dart', at: 2 },
    ]);
  });
});

describe('stan gry', () => {
  it('nie da się rozpocząć fali, gdy poprzednia trwa', () => {
    const game = createGame();
    expect(startWave(game)).toBe(true);
    expect(startWave(game)).toBe(false);
    expect(game.wave).toBe(1);
  });

  it('wróg, który dojdzie do rdzenia, zabiera punkty', () => {
    const game = createGame();
    startWave(game);
    finishWave(game);
    expect(game.status).toBe('ready');
    expect(game.lives).toBe(START_LIVES - WAVES[0][0].count);
    expect(game.enemies).toHaveLength(0);
  });

  it('bez obrony gra kończy się przegraną, a życia nie spadają poniżej zera', () => {
    const game = createGame();
    while (startWave(game)) finishWave(game);
    expect(game.status).toBe('lost');
    expect(game.lives).toBe(0);
    expect(game.enemies).toHaveLength(0);
  });

  it('przed pierwszą falą nic nie rusza samo', () => {
    const game = createGame();
    update(game, 60);
    expect(game.wave).toBe(0);
    expect(game.status).toBe('ready');
  });

  it('po przerwie następna fala rusza sama', () => {
    const game = createGame();
    startWave(game);
    finishWave(game);
    update(game, WAVE_BREAK - 1);
    expect(game.status).toBe('ready');
    update(game, 1);
    expect(game.status).toBe('wave');
    expect(game.wave).toBe(2);
  });

  it('falę można wypuścić przed końcem odliczania', () => {
    const game = createGame();
    startWave(game);
    finishWave(game);
    expect(startWave(game)).toBe(true);
    expect(game.countdown).toBeNull();
  });

  it('przetrwanie ostatniej fali oznacza wygraną', () => {
    const game = createGame();
    game.wave = WAVES.length - 1;
    game.lives = 1000;
    startWave(game);
    finishWave(game);
    expect(game.status).toBe('won');
  });
});
