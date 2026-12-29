// Stan rozgrywki i jego zmiany w czasie. Bez grafiki i bez DOM.
import { ENEMY_TYPES } from './enemies.js';
import { fireTowers } from './combat.js';
import { createExpandingMap } from './expandingMap.js';
import { STATIC_MAP } from './map.js';
import { TOWER_TYPES, getSellValue } from './towers.js';
import { WAVES, buildSpawnQueue, generateWave, hpFactor } from './waves.js';

export const START_LIVES = 20;
export const WAVE_BREAK = 10; // sekundy przerwy między falami
export const START_GOLD = 150;
export const EARLY_GOLD = 1; // złoto za każdą sekundę pozostałą na liczniku
export const OVERLAP_GOLD = 15; // złoto za dołożenie fali w trakcie poprzedniej...
export const RISK_GOLD = 1; // ...plus za każdego niepokonanego wtedy wroga
// Falę można dołożyć, gdy z poprzedniej została do wypuszczenia najwyżej taka część.
export const OVERLAP_SHARE = 0.1;

export const TILE_EVERY = 3; // w trybie rozbudowy: co tyle fal nowy klocek
export const START_TILES = 2; // klocki dokładane przed pierwszą falą

const getWave = (game, number) => (game.mode === 'expand' ? generateWave(number) : WAVES[number - 1]);
/** Liczba fal do wygrania; tryb rozbudowy nie ma końca. */
export const waveCount = (game) => (game.mode === 'expand' ? Infinity : WAVES.length);

/**
 * status: 'ready' (przerwa przed falą), 'wave' (trwa fala), 'won', 'lost'.
 */
export function createGame({ mode = 'core', random = Math.random } = {}) {
  const map = mode === 'expand' ? createExpandingMap() : STATIC_MAP;
  return {
    mode,
    map,
    random,
    picks: mode === 'expand' ? START_TILES : 0, // ile klocków gracz ma jeszcze dołożyć
    offer: mode === 'expand' ? map.createOffers(random) : null, // klocki do wyboru
    status: 'ready',
    lives: START_LIVES,
    gold: START_GOLD,
    lastBonus: 0, // premia przyznana przy starcie bieżącej fali
    towers: [],
    clearedWaves: 0, // ile fal odparto w całości (do rankingu)
    shots: [], // tylko do rysowania promieni
    wave: 0, // numer ostatnio rozpoczętej fali (0 = żadna)
    time: 0, // sekundy od początku bieżącej fali
    countdown: null, // sekundy do następnej fali; null = nie odlicza
    queue: [], // wrogowie, którzy jeszcze nie wyszli z portalu
    enemies: [], // wrogowie na ścieżce
    nextId: 1,
  };
}

export function canStartWave(game) {
  if (game.offer || game.wave >= waveCount(game)) return false;
  if (game.status === 'ready') return true;
  if (game.status !== 'wave') return false;
  // Przed wyborem klocka nie można dołożyć kolejnej fali: mapa musi się opróżnić.
  if (game.mode === 'expand' && game.wave % TILE_EVERY === 0) return false;
  const total = getWave(game, game.wave).reduce((sum, group) => sum + group.count, 0);
  const waiting = game.queue.filter((item) => item.wave === game.wave).length;
  return waiting <= Math.ceil(total * OVERLAP_SHARE);
}

/** Złoto za wypuszczenie następnej fali w tej chwili. */
export function getEarlyBonus(game) {
  if (!canStartWave(game)) return 0;
  // Nakładanie fal to większe ryzyko, więc płaci więcej niż pośpiech w przerwie.
  if (game.status === 'wave') {
    return OVERLAP_GOLD + (game.enemies.length + game.queue.length) * RISK_GOLD;
  }
  // Przy automatycznym starcie licznik jest <= 0, więc premia wynosi 0.
  return Math.max(Math.ceil(game.countdown ?? 0), 0) * EARLY_GOLD;
}

export function startWave(game) {
  if (!canStartWave(game)) return false;
  game.lastBonus = getEarlyBonus(game);
  game.gold += game.lastBonus;

  // W trakcie fali zegar biegnie dalej, a nowi wrogowie dołączają do kolejki.
  if (game.status === 'ready') game.time = 0;
  const wave = game.wave + 1;
  const factor = game.mode === 'expand' ? hpFactor(wave) : 1;
  // Przy dwóch bramach wrogowie wychodzą z nich na przemian.
  const added = buildSpawnQueue(getWave(game, wave)).map((item, i) => ({
    ...item,
    at: item.at + game.time,
    wave,
    route: i % game.map.routes.length,
    maxHp: Math.round(ENEMY_TYPES[item.type].hp * factor),
  }));
  game.queue = [...game.queue, ...added].sort((a, b) => a.at - b.at);
  game.wave = wave;
  game.countdown = null;
  game.status = 'wave';
  return true;
}

export function getTowerAt(game, col, row) {
  return game.towers.find((tower) => tower.col === col && tower.row === row);
}

const isActive = (game) => game.status === 'ready' || game.status === 'wave';

export function canBuild(game, type, col, row) {
  return isActive(game) && game.map.isBuildable(col, row) && !getTowerAt(game, col, row)
    && game.gold >= TOWER_TYPES[type].cost;
}

export function buildTower(game, type, col, row) {
  if (!canBuild(game, type, col, row)) return false;
  const { cost } = TOWER_TYPES[type];
  game.gold -= cost;
  game.towers.push({ type, col, row, cooldown: 0, invested: cost, upgrades: [false, false] });
  return true;
}

export function upgradeTower(game, tower, index) {
  const { cost } = TOWER_TYPES[tower.type].upgrades[index];
  if (!isActive(game) || tower.upgrades[index] || game.gold < cost) return false;
  game.gold -= cost;
  tower.invested += cost;
  tower.upgrades[index] = true;
  return true;
}

export function sellTower(game, tower) {
  if (!isActive(game) || !game.towers.includes(tower)) return false;
  game.gold += getSellValue(tower);
  game.towers = game.towers.filter((other) => other !== tower);
  return true;
}

/** Dokłada wybrany klocek mapy (tryb rozbudowy). */
export function chooseTile(game, index) {
  const offer = game.offer?.[index];
  if (!offer || !isActive(game)) return false;
  game.map.place(offer);
  game.picks -= 1;
  game.offer = game.picks > 0 ? game.map.createOffers(game.random) : null;
  // Po wyborze w trakcie gry rusza zwykłe odliczanie; przed pierwszą falą gracz startuje sam.
  if (!game.offer && game.wave > 0) game.countdown = WAVE_BREAK;
  return true;
}

/** Przesuwa grę o dt sekund. */
export function update(game, dt) {
  // Promienie gasną także po zakończeniu fali.
  game.shots = game.shots.filter((shot) => (shot.ttl -= dt) > 0);

  // Przerwa między falami: po odliczeniu fala rusza sama.
  // Przed pierwszą falą licznik nie działa – gracz zaczyna, kiedy chce.
  if (game.status === 'ready' && game.countdown !== null) {
    game.countdown -= dt;
    if (game.countdown <= 0) startWave(game);
    return;
  }
  if (game.status !== 'wave') return;
  game.time += dt;

  while (game.queue.length && game.queue[0].at <= game.time) {
    const { type, wave, route, maxHp } = game.queue.shift();
    game.enemies.push({
      id: game.nextId++, type, wave, route, maxHp, hp: maxHp, distance: 0, slow: 1, slowFor: 0,
    });
  }

  game.enemies = game.enemies.filter((enemy) => {
    const { speed, damage } = ENEMY_TYPES[enemy.type];
    enemy.distance += speed * (enemy.slowFor > 0 ? enemy.slow : 1) * dt;
    enemy.slowFor -= dt;
    if (enemy.distance < game.map.routes[enemy.route ?? 0].length) return true;
    game.lives = Math.max(game.lives - damage, 0);
    return false;
  });

  fireTowers(game, dt);

  // Fale mogą się nakładać: odparte są te sprzed najstarszego wroga, który jeszcze żyje.
  if (game.lives > 0) {
    const waiting = [...game.enemies, ...game.queue].map((item) => item.wave ?? game.wave);
    game.clearedWaves = waiting.length ? Math.min(...waiting) - 1 : game.wave;
  }

  if (game.lives === 0) {
    game.status = 'lost';
    game.queue = [];
    game.enemies = [];
  } else if (!game.queue.length && !game.enemies.length) {
    game.status = game.wave === waveCount(game) ? 'won' : 'ready';
    if (game.status !== 'ready') return;
    if (game.mode === 'expand' && game.wave % TILE_EVERY === 0) {
      game.picks = 1;
      game.offer = game.map.createOffers(game.random);
      game.countdown = null; // czekamy na decyzję gracza
    } else {
      game.countdown = WAVE_BREAK;
    }
  }
}
