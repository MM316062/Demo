// Punkt wejścia: łączy stan gry, widok 3D i interfejs oraz uruchamia pętlę.
import './style.css';
import { createMapView } from './render/mapView.js';
import { createScene } from './render/scene.js';
import { createEnemyView } from './render/enemyView.js';
import { createCountdownView } from './render/countdownView.js';
import { createTowerView } from './render/towerView.js';
import {
  createGame, sellTower, startWave, update, upgradeTower,
} from './game/state.js';
import { createHud } from './ui/hud.js';
import { createTowerMenu } from './ui/towerMenu.js';
import { createScreens } from './ui/screens.js';
import { createBestiary } from './game/bestiary.js';
import { createBoardInput } from './ui/boardInput.js';

const { scene, camera, renderer, render } = createScene(document.querySelector('#game'));
const mapView = createMapView();
scene.add(mapView.group);
const enemyView = createEnemyView();
scene.add(enemyView.group);
const countdownView = createCountdownView();
scene.add(countdownView.sprite);
const towerView = createTowerView();
scene.add(towerView.group);

let game = createGame();
const hud = createHud({
  onStartWave: () => startWave(game),
  onRestart: () => restart(),
});
const towerMenu = createTowerMenu({
  onUpgrade: (tower, index) => upgradeTower(game, tower, index),
  onSell: (tower) => sellTower(game, tower),
});
function restart() {
  game = createGame();
  enemyView.clear();
  towerMenu.close();
  hud.clearSelection();
}
const bestiary = createBestiary(window.localStorage);
// Na razie jest jeden tryb gry, więc każdy wybór zaczyna tę samą rozgrywkę.
const screens = createScreens({ bestiary, onNewGame: restart });
document.querySelector('#menu-button').addEventListener('click', () => screens.pause());
window.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLInputElement) return; // P w imieniu gracza to zwykła litera
  const pauseKey = event.key.toLowerCase() === 'p';
  if (screens.open) {
    if (pauseKey || event.key === 'Escape') screens.back();
  } else if (pauseKey) {
    screens.pause();
  } else if (event.key === 'Escape') {
    towerMenu.close();
    hud.clearSelection();
  }
});

const boardInput = createBoardInput({
  scene, camera, renderer, towerView, towerMenu, hud, getGame: () => game,
});

let previous = 0;
let status = game.status;
renderer.setAnimationLoop((milliseconds) => {
  const time = milliseconds / 1000;
  // Limit kroku: po powrocie do ukrytej karty wrogowie nie "teleportują się" do mety.
  const dt = Math.min(time - previous, 0.1);
  previous = time;

  if (!screens.open) update(game, dt);
  bestiary.meet(game.enemies);
  // Ekran końca pokazujemy raz, w chwili zakończenia gry.
  if (game.status !== status) {
    status = game.status;
    if (status === 'won' || status === 'lost') screens.end(game);
  }
  mapView.update(time);
  enemyView.sync(game.enemies, time);
  countdownView.update(game.countdown);
  hud.update(game);
  towerView.sync(game, time);
  boardInput.update();
  if (!screens.home) render();
});
