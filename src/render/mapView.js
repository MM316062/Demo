// Rysowanie mapy. Dane bierze z game/map.js, sam niczego o zasadach nie decyduje.
import * as THREE from 'three';
import {
  COLS, ROWS, PATH_LENGTH,
  cellToWorld, getPathCells, getPointAlongPath, isPath,
} from '../game/map.js';
import { COLORS, neonShape, neonStrip } from './neon.js';

function createBoard() {
  const board = neonShape(new THREE.BoxGeometry(COLS + 0.6, 0.5, ROWS + 0.6), COLORS.decor);
  board.position.y = -0.3;
  return board;
}

function createGrid() {
  const points = [];
  const halfW = COLS / 2;
  const halfD = ROWS / 2;
  for (let c = 0; c <= COLS; c++) {
    points.push(new THREE.Vector3(c - halfW, 0, -halfD), new THREE.Vector3(c - halfW, 0, halfD));
  }
  for (let r = 0; r <= ROWS; r++) {
    points.push(new THREE.Vector3(-halfW, 0, r - halfD), new THREE.Vector3(halfW, 0, r - halfD));
  }
  return new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: COLORS.grid }),
  );
}

function createPath() {
  const group = new THREE.Group();
  const cells = getPathCells();
  const tileGeometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const tileMaterial = new THREE.MeshBasicMaterial({ color: 0x0a2233 });
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  cells.forEach(({ col, row }, index) => {
    const { x, z } = cellToWorld(col, row);
    const tile = new THREE.Mesh(tileGeometry, tileMaterial);
    tile.position.set(x, 0.005, z);
    group.add(tile);

    // Listwa tylko tam, gdzie ścieżka graniczy z resztą mapy.
    for (const [dc, dr] of sides) {
      if (isPath(col + dc, row + dr)) continue;
      const isEntrance = index === 0 && dc === -1;
      const isExit = index === cells.length - 1 && dc === 1;
      if (isEntrance || isExit) continue;
      const strip = neonStrip(dc ? 0.05 : 1, dc ? 1 : 0.05, COLORS.path);
      strip.position.set(x + dc * 0.48, 0.03, z + dr * 0.48);
      group.add(strip);
    }
  });
  return group;
}

/** Impulsy płynące ścieżką – pokazują graczowi kierunek ataku. */
function createPulses(count = 14) {
  const group = new THREE.Group();
  const geometry = new THREE.BoxGeometry(0.1, 0.02, 0.1);
  const material = new THREE.MeshBasicMaterial({ color: COLORS.path });
  for (let i = 0; i < count; i++) group.add(new THREE.Mesh(geometry, material));

  return {
    group,
    update(time) {
      group.children.forEach((pulse, i) => {
        const distance = (time * 1.6 + (i * PATH_LENGTH) / count) % PATH_LENGTH;
        const { x, z } = getPointAlongPath(distance);
        pulse.position.set(x, 0.04, z);
      });
    },
  };
}

/** Portal, z którego będą wychodzić wrogowie. */
function createPortal() {
  const group = new THREE.Group();
  const rings = [0.55, 0.4, 0.25].map((radius) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.025, 8, 6),
      new THREE.MeshBasicMaterial({ color: COLORS.portal }),
    );
    group.add(ring);
    return ring;
  });
  const start = getPointAlongPath(0);
  group.position.set(start.x, 0.65, start.z);
  group.rotation.y = Math.PI / 4; // skos, żeby portal był widoczny z kamery

  return {
    group,
    update(time) {
      rings.forEach((ring, i) => { ring.rotation.z = time * (i % 2 ? -1 : 1) * (0.6 + i * 0.4); });
    },
  };
}

/** Rdzeń, którego gracz broni. */
function createCore() {
  const group = new THREE.Group();
  const end = getPointAlongPath(PATH_LENGTH);
  group.position.set(end.x, 0, end.z);

  const base = neonShape(new THREE.CylinderGeometry(0.55, 0.65, 0.2, 6), COLORS.core);
  base.position.y = 0.1;
  const crystal = neonShape(new THREE.IcosahedronGeometry(0.42), COLORS.core, 0x06301c);
  crystal.position.y = 0.85;
  group.add(base, crystal);

  return {
    group,
    update(time) {
      crystal.rotation.set(time * 0.5, time * 0.8, 0);
      crystal.position.y = 0.85 + Math.sin(time * 2) * 0.08;
    },
  };
}

/** Bloki "miasta danych" wokół planszy. Stałe ziarno = zawsze ten sam układ. */
function createDecorations() {
  const group = new THREE.Group();
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  for (let i = 0; i < 90; i++) {
    const x = (random() - 0.5) * (COLS + 14);
    const z = (random() - 0.5) * (ROWS + 12);
    const size = 0.3 + random() * 0.9;
    const height = 0.3 + random() * 2.2;
    const overBoard = Math.abs(x) < COLS / 2 + 1.2 && Math.abs(z) < ROWS / 2 + 1.2;
    if (overBoard) continue;
    const color = random() < 0.8 ? COLORS.decor : COLORS.portal;
    const block = neonShape(new THREE.BoxGeometry(size, height, size), color);
    // bloki stoją niżej niż plansza, żeby jej nie zasłaniać
    block.position.set(x, height / 2 - 2.5, z);
    group.add(block);
  }
  return group;
}

export function createMapView() {
  const group = new THREE.Group();
  const pulses = createPulses();
  const portal = createPortal();
  const core = createCore();
  group.add(createBoard(), createGrid(), createPath(), createDecorations());
  group.add(pulses.group, portal.group, core.group);

  return {
    group,
    update(time) {
      pulses.update(time);
      portal.update(time);
      core.update(time);
    },
  };
}
