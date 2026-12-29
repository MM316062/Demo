// Walka: wybór celu i strzały wież.
import { ENEMY_TYPES } from './enemies.js';
import { getTowerStats } from './towers.js';

export const SHOT_TIME = 0.12; // jak długo widać promień po strzale

const routeOf = (game, enemy) => game.map.routes[enemy.route ?? 0];
const positionOf = (game, enemy) => routeOf(game, enemy).pointAt(enemy.distance);

// Cel: wróg w zasięgu, któremu do rdzenia zostało najmniej drogi.
function findTarget(game, tower, range) {
  const from = game.map.cellToWorld(tower.col, tower.row);
  let best = null;
  let bestLeft = Infinity;
  for (const enemy of game.enemies) {
    const left = routeOf(game, enemy).length - enemy.distance;
    if (enemy.hp <= 0 || left >= bestLeft) continue;
    const to = positionOf(game, enemy);
    if (Math.hypot(to.x - from.x, to.z - from.z) > range) continue;
    best = enemy;
    bestLeft = left;
  }
  return best;
}

/** Strzały wszystkich wież w jednym kroku; usuwa pokonanych i wypłaca za nich złoto. */
export function fireTowers(game, dt) {
  for (const tower of game.towers) {
    const { range, cooldown, damage, slow, slowTime } = getTowerStats(tower);
    tower.cooldown = Math.max(tower.cooldown - dt, 0);
    if (tower.cooldown > 0) continue;
    const target = findTarget(game, tower, range);
    if (!target) continue;

    tower.cooldown = cooldown;
    target.hp -= damage;
    if (slow) {
      target.slow = slow;
      target.slowFor = slowTime;
    }
    game.shots.push({
      type: tower.type, col: tower.col, row: tower.row,
      to: positionOf(game, target), ttl: SHOT_TIME,
    });
    if (target.hp <= 0) {
      const { reward } = ENEMY_TYPES[target.type];
      game.gold += reward;
    }
  }
  game.enemies = game.enemies.filter((enemy) => enemy.hp > 0);
}
