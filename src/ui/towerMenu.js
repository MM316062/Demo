// Koliste menu wokół wieży: dwa ulepszenia u góry, sprzedaż na dole.
// To zwykły HTML ustawiany nad punktem, w którym wieża widać na ekranie.
import { TOWER_TYPES, getSellValue } from '../game/towers.js';

const HALF_SIZE = 135; // połowa szerokości menu razem z przyciskami (px)

export function createTowerMenu({ onUpgrade, onSell }) {
  const menu = document.querySelector('#tower-menu');
  const upgrades = [...menu.querySelectorAll('.upgrade')];
  const sell = menu.querySelector('.sell');
  let tower = null;
  let shown = '';

  upgrades.forEach((button, index) => button.addEventListener('click', () => onUpgrade(tower, index)));
  sell.addEventListener('click', () => onSell(tower));

  function close() {
    tower = null;
    menu.hidden = true;
  }

  return {
    get tower() {
      return tower;
    },
    open(selected) {
      tower = selected;
      shown = '';
      menu.hidden = false;
    },
    close,
    /** screen = pozycja wieży w pikselach okna. */
    update(game, screen) {
      const over = game.status === 'won' || game.status === 'lost';
      if (over || !game.towers.includes(tower)) return close();

      // Przy krawędzi ekranu menu przesuwa się do środka, żeby nie wystawać.
      const clamp = (value, max) => Math.min(Math.max(value, HALF_SIZE), max - HALF_SIZE);
      menu.style.left = `${clamp(screen.x, window.innerWidth)}px`;
      menu.style.top = `${clamp(screen.y, window.innerHeight)}px`;

      // Treść przycisków zmieniamy tylko, gdy jest po co.
      const key = `${tower.type}|${tower.col}|${tower.row}|${tower.upgrades}|${game.gold}`;
      if (key === shown) return;
      shown = key;

      TOWER_TYPES[tower.type].upgrades.forEach(({ name, info, cost }, index) => {
        const button = upgrades[index];
        const owned = tower.upgrades[index];
        button.textContent = owned ? `✓ ${name}` : `${name}\n${cost}`;
        button.title = info;
        button.disabled = owned || game.gold < cost;
      });
      sell.textContent = `Sprzedaj\n+${getSellValue(tower)}`;
    },
  };
}
