// Ekrany nad grą: menu, ranking, zasady i koniec gry. Otwarty ekran wstrzymuje grę.
import { fetchRanking, sendResult } from '../api.js';

const NAME_KEY = 'neon-td-name';

export function createScreens({ onNewGame }) {
  const overlay = document.querySelector('#screen');
  const views = [...overlay.querySelectorAll('[data-view]')];
  // Wszystko pod nakładką jest wtedy nieaktywne także dla klawiatury.
  const behind = ['#controls', '#stats', '#tower-menu'].map((id) => document.querySelector(id));
  const resume = document.querySelector('#resume');
  const form = document.querySelector('#save-form');
  const nameInput = document.querySelector('#player-name');
  const status = document.querySelector('#save-status');
  const list = document.querySelector('#ranking-body');
  const listStatus = document.querySelector('#ranking-status');
  let current = null;
  let result = null; // wynik zakończonej gry
  let started = false;

  function show(name) {
    current = name;
    overlay.hidden = !name;
    for (const view of views) view.hidden = view.dataset.view !== name;
    for (const element of behind) element.inert = Boolean(name);
    if (!name) return;
    resume.hidden = !started || Boolean(result);
    overlay.querySelector(`[data-view="${name}"] :is(input, button:not([hidden]))`)?.focus();
  }

  async function showRanking() {
    show('ranking');
    list.replaceChildren();
    listStatus.textContent = 'Ładowanie…';
    try {
      const rows = await fetchRanking();
      listStatus.textContent = rows.length ? '' : 'Ranking jest jeszcze pusty.';
      list.replaceChildren(...rows.map((row, index) => {
        const tr = document.createElement('tr');
        for (const value of [index + 1, row.name, row.waves, row.lives, row.gold]) {
          // textContent: imię gracza nigdy nie jest traktowane jak HTML.
          tr.insertCell().textContent = value;
        }
        return tr;
      }));
    } catch {
      listStatus.textContent = 'Serwer jest niedostępny. Uruchom grę poleceniem npm run dev.';
    }
  }

  function newGame() {
    result = null;
    started = true;
    onNewGame();
    show(null);
  }

  const actions = {
    new: newGame,
    resume: () => show(null),
    ranking: showRanking,
    help: () => show('help'),
    back: () => show(result ? 'end' : 'menu'),
    menu: () => show('menu'),
  };
  overlay.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action) actions[action]();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name || !result) return;
    const submit = form.querySelector('button');
    const saved = result;
    submit.disabled = true;
    status.textContent = 'Zapisywanie…';
    try {
      await sendResult({ name, ...saved });
      localStorage.setItem(NAME_KEY, name);
      if (result !== saved) return; // w międzyczasie zaczęto nową grę
      status.textContent = 'Wynik zapisany.';
    } catch (error) {
      status.textContent = error.message;
      submit.disabled = false;
    }
  });

  show('menu');

  return {
    get open() {
      return current !== null;
    },
    pause() {
      if (!current) show('menu');
    },
    /** Esc lub P: zamyka menu, jeśli jest do czego wrócić. */
    back() {
      if (current === 'ranking' || current === 'help') actions.back();
      else if (current === 'menu' && started && !result) show(null);
    },
    end(game) {
      result = { waves: game.clearedWaves, lives: game.lives, gold: game.gold };
      document.querySelector('#end-title').textContent =
        game.status === 'won' ? 'Rdzeń obroniony!' : 'Rdzeń zniszczony';
      document.querySelector('#end-summary').textContent =
        `Przetrwane fale: ${result.waves} · Rdzeń: ${result.lives} · Złoto: ${result.gold}`;
      nameInput.value = localStorage.getItem(NAME_KEY) ?? '';
      status.textContent = '';
      form.querySelector('button').disabled = false;
      show('end');
    },
  };
}
