// Interfejs w HTML nałożony na scenę 3D.
import { START_LIVES, canStartWave, getEarlyBonus, waveCount } from '../game/state.js';
import { TOWER_TYPES } from '../game/towers.js';

export function createHud({ onStartWave, onRestart }) {
  const gold = document.querySelector('#gold');
  const lives = document.querySelector('#lives');
  const wave = document.querySelector('#wave');
  const message = document.querySelector('#message');
  const button = document.querySelector('#action');
  const towerList = document.querySelector('#towers');
  let selected = null; // null = nic nie budujemy, zwykły kursor
  let shown = '';
  let finished = false;

  button.addEventListener('click', () => (finished ? onRestart() : onStartWave()));

  const towerButtons = Object.entries(TOWER_TYPES).map(([type, { name, cost }], index) => {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = `${index + 1}. ${name} (${cost})`;
    // Ponowne kliknięcie wybranej wieży anuluje wybór.
    element.addEventListener('click', () => select(selected === type ? null : type));
    towerList.append(element);
    return { type, cost, element };
  });

  function select(type) {
    selected = type;
    for (const item of towerButtons) item.element.setAttribute('aria-pressed', item.type === type);
  }
  select(null);

  // Klawisze 1–3 wybierają wieżę.
  window.addEventListener('keydown', (event) => {
    // Przy otwartym menu i podczas wpisywania imienia cyfry nic nie wybierają.
    if (towerList.closest('[inert]') || event.target instanceof HTMLInputElement) return;
    const item = towerButtons[Number(event.key) - 1];
    if (item) select(item.type);
  });

  return {
    get selected() {
      return selected;
    },
    clearSelection() {
      select(null);
    },
    update(game) {
      // DOM zmieniamy tylko wtedy, gdy coś się faktycznie zmieniło.
      const ready = canStartWave(game);
      const early = getEarlyBonus(game);
      const key = [game.mode, game.status, game.lives, game.wave, game.gold, ready, early, game.picks].join('|');
      if (key === shown) return;
      shown = key;
      finished = game.status === 'won' || game.status === 'lost';

      gold.textContent = `Złoto: ${game.gold}`;
      lives.textContent = `Rdzeń: ${game.lives}/${START_LIVES}`;
      const total = waveCount(game);
      wave.textContent = total === Infinity ? `Fala: ${game.wave}` : `Fala: ${game.wave}/${total}`;
      for (const item of towerButtons) item.element.classList.toggle('poor', game.gold < item.cost);

      const bonus = game.status === 'wave' && game.lastBonus ? `Premia za pośpiech: +${game.lastBonus} złota` : '';
      const choose = game.offer ? 'Rozbuduj sieć: wybierz element mapy' : '';
      message.textContent = { won: 'Rdzeń obroniony!', lost: 'Rdzeń zniszczony' }[game.status]
        ?? (choose || bonus);
      button.disabled = !finished && !ready;
      if (finished) button.textContent = 'Zagraj ponownie';
      else if (game.offer) button.textContent = 'Najpierw dołóż element';
      else if (!ready) button.textContent = `Trwa fala ${game.wave}…`;
      else if (game.wave === 0) button.textContent = 'Start fali 1';
      else button.textContent = `Wypuść falę ${game.wave + 1} teraz (+${early} złota)`;
    },
  };
}
