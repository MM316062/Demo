// Mysz na planszy: podświetlenie pola, budowanie, otwieranie menu wieży i wybór kursora.
import * as THREE from 'three';
import { cellToWorld, worldToCell } from '../game/map.js';
import { buildTower, canBuild, getTowerAt } from '../game/state.js';
import { COLORS } from '../render/neon.js';

/** getGame to funkcja, bo po restarcie obiekt gry jest nowy. */
export function createBoardInput({ scene, camera, renderer, towerView, towerMenu, hud, getGame }) {
  // Podświetlenie pola pod kursorem.
  const highlight = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2)),
    new THREE.LineBasicMaterial(),
  );
  highlight.visible = false;
  scene.add(highlight);

  const raycaster = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const pointer = new THREE.Vector2();
  const hit = new THREE.Vector3();

  // Pole planszy wskazywane przez zdarzenie myszy (albo null).
  function cellUnderPointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    return raycaster.ray.intersectPlane(ground, hit) ? worldToCell(hit.x, hit.z) : null;
  }

  let hovered = null;
  let justBuilt = null; // świeża wieża: bez okręgu, póki kursor z niej nie zjedzie
  // Prawy przycisk myszy też rezygnuje z budowania.
  renderer.domElement.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    towerMenu.close();
    hud.clearSelection();
  });
  renderer.domElement.addEventListener('pointermove', (event) => { hovered = cellUnderPointer(event); });
  renderer.domElement.addEventListener('pointerleave', () => { hovered = null; });
  renderer.domElement.addEventListener('click', (event) => {
    const cell = cellUnderPointer(event);
    const tower = cell && getTowerAt(getGame(), cell.col, cell.row);
    if (tower) {
      hud.clearSelection();
      towerMenu.open(tower);
    }
    // Kliknięcie obok otwartego menu tylko je zamyka, żeby nie postawić wieży przez pomyłkę.
    else if (towerMenu.tower) towerMenu.close();
    else if (cell && hud.selected && buildTower(getGame(), hud.selected, cell.col, cell.row)) {
      // Po zakupie zostaje sam kursor, żeby nic nie zasłaniało planszy.
      hud.clearSelection();
      justBuilt = getTowerAt(getGame(), cell.col, cell.row);
    }
  });

  // Gdzie na ekranie (w pikselach) widać środek wieży.
  function towerOnScreen({ col, row }) {
    const { x, z } = cellToWorld(col, row);
    const point = new THREE.Vector3(x, 0.4, z).project(camera);
    const rect = renderer.domElement.getBoundingClientRect();
    return {
      x: rect.left + ((point.x + 1) / 2) * rect.width,
      y: rect.top + ((1 - point.y) / 2) * rect.height,
    };
  }

  // Odświeżane co klatkę, bo wybór wieży i złoto zmieniają się bez ruchu myszy.
  // Przy okazji dobiera wygląd kursora nad planszą (patrz style.css).
  function updateHighlight() {
    const tower = hovered && getTowerAt(getGame(), hovered.col, hovered.row);
    if (tower !== justBuilt) justBuilt = null;
    const building = Boolean(hovered && hud.selected && !towerMenu.tower);
    const free = building && canBuild(getGame(), hud.selected, hovered.col, hovered.row);

    highlight.visible = building;
    if (building) {
      const { x, z } = cellToWorld(hovered.col, hovered.row);
      highlight.position.set(x, 0.06, z);
      highlight.material.color.set(free ? COLORS.core : COLORS.blocked);
    }

    let cursor = '';
    if (tower) cursor = 'select';
    else if (building) cursor = free ? 'build' : 'blocked';
    renderer.domElement.dataset.cursor = cursor;

    // Okrąg zasięgu: otwarte menu, wieża pod kursorem albo podgląd przed zakupem.
    let ranged = towerMenu.tower;
    if (!ranged && tower && tower !== justBuilt) ranged = tower;
    if (!ranged && free) ranged = { type: hud.selected, ...hovered };
    towerView.showRange(ranged ?? null);
  }

  return {
    /** Wywoływane w każdej klatce. */
    update() {
      if (towerMenu.tower) towerMenu.update(getGame(), towerOnScreen(towerMenu.tower));
      updateHighlight();
    },
  };
}
