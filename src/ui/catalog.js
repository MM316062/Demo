// Karty na ekranach startowych: tryby gry, bestiariusz i wieże.
// Liczby bierzemy z danych gry, więc po zmianie balansu opisy same się aktualizują.
import { ENEMY_TYPES } from '../game/enemies.js';
import { GAME_MODES } from '../game/modes.js';
import { TOWER_TYPES, getSellValue } from '../game/towers.js';

// Płaskie rysunki brył z planszy (same krawędzie).
const ICONS = {
  enemy: {
    cube: 'M24 6 40 15V33L24 42 8 33V15ZM8 15 24 24 40 15M24 24V42',
    dart: 'M24 5 42 38 6 38ZM24 5 28 30 42 38M28 30 6 38',
    tank: 'M24 3 43 24 24 45 5 24ZM5 24 24 31 43 24M24 3V31V45',
  },
  tower: {
    cube: 'M24 10 36 17V31L24 38 12 31V17ZM12 17 24 24 36 17M24 24V38',
    pyramid: 'M24 4 40 36 24 44 8 36ZM24 4V44M8 36 24 30 40 36',
    ring: 'M14 7H34L44 24 34 41H14L4 24ZM19 16H29L34 24 29 32H19L14 24Z',
  },
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(path) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  const shape = document.createElementNS(ns, 'path');
  shape.setAttribute('d', path);
  svg.append(shape);
  return svg;
}

const number = (value) => value.toLocaleString('pl-PL', { maximumFractionDigits: 1 });

function stats(rows) {
  const list = element('dl');
  for (const [label, value] of rows) {
    list.append(element('dt', '', label), element('dd', '', value));
  }
  return list;
}

function card(kind, type, path, title, description) {
  const node = element('article', `card ${kind}-${type}`);
  node.append(icon(path), element('h3', '', title), element('p', '', description));
  return node;
}

export function modeButtons() {
  return GAME_MODES.map(({ id, name, description }) => {
    const button = element('button', 'mode');
    button.type = 'button';
    button.dataset.action = 'new';
    button.dataset.mode = id;
    button.append(element('strong', '', name), element('span', '', description));
    return button;
  });
}

export function enemyCards(bestiary) {
  return Object.entries(ENEMY_TYPES).map(([type, enemy]) => {
    if (!bestiary.has(type)) {
      const hidden = element('article', 'card unknown');
      hidden.append(
        element('h3', '', '???'),
        element('p', '', 'Jeszcze nie spotkano. Zagraj, żeby odkryć tego wroga.'),
      );
      return hidden;
    }
    const node = card('enemy', type, ICONS.enemy[type], enemy.name, enemy.description);
    node.append(stats([
      ['Zdrowie', number(enemy.hp)],
      ['Prędkość', `${number(enemy.speed)} pola/s`],
      ['Obrażenia rdzenia', number(enemy.damage)],
      ['Nagroda', `${enemy.reward} złota`],
    ]));
    return node;
  });
}

export function towerCards() {
  return Object.entries(TOWER_TYPES).map(([type, tower]) => {
    const node = card('tower', type, ICONS.tower[type], tower.name, tower.description);
    const rows = [
      ['Koszt', `${tower.cost} złota`],
      ['Obrażenia', number(tower.damage)],
      ['Zasięg', `${number(tower.range)} pola`],
      ['Strzały', `${number(1 / tower.cooldown)} na s`],
    ];
    if (tower.slow) {
      rows.push(['Spowolnienie', `${number((1 - tower.slow) * 100)}% na ${number(tower.slowTime)} s`]);
    }
    rows.push(['Sprzedaż', `${getSellValue({ invested: tower.cost })} złota`]);

    const upgrades = element('ul');
    for (const { name, info, cost } of tower.upgrades) {
      upgrades.append(element('li', '', `${name} (${cost}): ${info}`));
    }
    node.append(stats(rows), element('h4', '', 'Ulepszenia'), upgrades);
    return node;
  });
}
