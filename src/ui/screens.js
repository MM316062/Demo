// Ekrany nad grą: strona startowa, tryby, bestiariusz, wieże, ranking, zasady i koniec gry.
// Otwarty ekran wstrzymuje grę.
import { fetchRanking, sendResult } from '../api.js';
import { GAME_MODES } from '../game/modes.js';
import { enemyCards, modeButtons, towerCards } from './catalog.js';

const NAME_KEY = 'neon-td-name';

export function createScreens({ bestiary, onNewGame }) {
  const overlay = document.querySelector('#screen');
  const views = [...overlay.querySelectorAll('[data-view]')];
  // Wszystko pod nakładką jest wtedy nieaktywne także dla klawiatury.
  const behind = ['#controls', '#stats', '#tower-menu', '#tile-picker', '#view-buttons'].map((id) => document.querySelector(id));
  const nav = document.querySelector('#home-nav');
  const form = document.querySelector('#save-form');
  const nameInput = document.querySelector('#player-name');
  const status = document.querySelector('#save-status');
  const list = document.querySelector('#ranking-body');
  const listStatus = document.querySelector('#ranking-status');
  let current = null;
  let result = null; // wynik zakończonej gry
  let mode = GAME_MODES[0].id; // tryb ostatnio rozpoczętej gry
  // true = strona startowa (własne tło i menu z boku), false = okno nad planszą (pauza, koniec gry).
  let home = true;
  document.querySelector('#mode-list').replaceChildren(...modeButtons());
  document.querySelector('#tower-list').replaceChildren(...towerCards());

  // name: otwarte okno, 'start' to sama strona startowa, 'menu' to pauza, null to gra.
  function show(name) {
    current = name;
    if (name === 'start') home = true;
    if (name === 'menu' || name === 'end' || !name) home = false;
    overlay.hidden = !name;
    for (const view of views) view.hidden = view.dataset.view !== name;
    for (const element of behind) element.inert = Boolean(name);
    nav.hidden = !home;
    overlay.classList.toggle('home', home);
    if (!name) return;
    for (const button of nav.querySelectorAll('[data-window]')) {
      button.setAttribute('aria-current', button.dataset.window === name);
    }
    overlay.scrollTop = 0; // długie ekrany zaczynamy czytać od góry
    const target = name === 'start'
      ? nav.querySelector('button')
      : overlay.querySelector(`[data-view="${name}"] :is(input, button:not([hidden]))`);
    target?.focus({ preventScroll: true });
  }

  const tabs = document.querySelector('#ranking-modes');
  tabs.replaceChildren(...GAME_MODES.map(({ id, name }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.dataset.action = 'ranking';
    button.dataset.ranking = id;
    return button;
  }));
  let rankingMode = mode;

  async function showRanking(wanted = mode) {
    rankingMode = wanted;
    for (const tab of tabs.children) tab.setAttribute('aria-pressed', tab.dataset.ranking === wanted);
    show('ranking');
    list.replaceChildren();
    listStatus.textContent = 'Ładowanie…';
    try {
      const rows = await fetchRanking(wanted);
      if (rankingMode !== wanted) return; // gracz zdążył przełączyć tryb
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

  // chosen = tryb z ekranu wyboru; "Zagraj ponownie" powtarza poprzedni.
  function newGame(chosen) {
    mode = chosen ?? mode;
    result = null;
    onNewGame(mode);
    show(null);
  }

  function showBestiary() {
    // Karty budujemy przy każdym otwarciu, bo w trakcie gry przybywa poznanych wrogów.
    document.querySelector('#enemy-list').replaceChildren(...enemyCards(bestiary));
    show('bestiary');
  }

  // Porzucona rozgrywka przepada: plansza wraca do stanu początkowego.
  function quit() {
    result = null;
    onNewGame();
    show('start');
  }

  const actions = {
    new: newGame,
    modes: () => show('modes'),
    bestiary: showBestiary,
    towers: () => show('towers'),
    resume: () => show(null),
    ranking: showRanking,
    help: () => show('help'),
    // Z otwartego okna wracamy tam, skąd je otwarto.
    back: () => {
      if (home) show('start');
      else show(result ? 'end' : 'menu');
    },
    start: () => show('start'),
    quit,
  };
  overlay.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action } = target.dataset;
    actions[action](target.dataset.mode ?? target.dataset.ranking);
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

  show('start');

  return {
    get open() {
      return current !== null;
    },
    /** Na stronie startowej planszy nie widać, więc nie trzeba jej rysować. */
    get home() {
      return current !== null && home;
    },
    pause() {
      if (!current) show('menu');
    },
    /** Esc lub P: zamyka pauzę albo otwarte okno. */
    back() {
      if (current === 'menu') show(null);
      else if (current !== 'start' && current !== 'end') actions.back();
    },
    end(game) {
      result = { mode: game.mode, waves: game.clearedWaves, lives: game.lives, gold: game.gold };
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
