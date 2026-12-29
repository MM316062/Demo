// Rysowanie mapy. Dane bierze z obiektu mapy, sam niczego o zasadach nie decyduje.
// Mapa trybu rozbudowy się zmienia, więc po każdej zmianie budujemy widok od nowa.
import * as THREE from 'three';
import { TILE_SIZE, DIRECTIONS } from '../game/expandingMap.js';
import { COLS, ROWS } from '../game/map.js';
import { COLORS, neonShape, neonStrip } from './neon.js';

/** Plansza z siatką pól: cała mapa statyczna albo jeden klocek. */
function createBoard(width, depth, x = 0, z = 0) {
  const group = new THREE.Group();
  const slab = neonShape(new THREE.BoxGeometry(width, 0.5, depth), COLORS.decor);
  slab.position.y = -0.3;

  const points = [];
  const cols = Math.floor(width);
  const rows = Math.floor(depth);
  for (let c = 0; c <= cols; c++) {
    points.push(new THREE.Vector3(c - cols / 2, 0, -rows / 2), new THREE.Vector3(c - cols / 2, 0, rows / 2));
  }
  for (let r = 0; r <= rows; r++) {
    points.push(new THREE.Vector3(-cols / 2, 0, r - rows / 2), new THREE.Vector3(cols / 2, 0, r - rows / 2));
  }
  const grid = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: COLORS.grid }),
  );

  group.add(slab, grid);
  group.position.set(x, 0, z);
  return group;
}

function createPath(map) {
  const group = new THREE.Group();
  const tileGeometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const tileMaterial = new THREE.MeshBasicMaterial({ color: 0x0a2233 });
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const drawn = new Set();

  for (const { cells } of map.routes) {
    const [first, second] = cells;
    const last = cells[cells.length - 1];
    const before = cells[cells.length - 2];
    for (const [index, { col, row }] of cells.entries()) {
      if (drawn.has(`${col},${row}`)) continue;
      drawn.add(`${col},${row}`);
      const { x, z } = map.cellToWorld(col, row);
      const tile = new THREE.Mesh(tileGeometry, tileMaterial);
      tile.position.set(x, 0.005, z);
      group.add(tile);

      // Listwa tylko tam, gdzie ścieżka graniczy z resztą mapy.
      for (const [dc, dr] of sides) {
        if (map.isPath(col + dc, row + dr)) continue;
        // Przy bramie i za rdzeniem droga zostaje otwarta.
        const isEntrance = index === 0 && dc === first.col - second.col && dr === first.row - second.row;
        const isExit = index === cells.length - 1 && dc === last.col - before.col && dr === last.row - before.row;
        if (isEntrance || isExit) continue;
        const strip = neonStrip(dc ? 0.05 : 1, dc ? 1 : 0.05, COLORS.path);
        strip.position.set(x + dc * 0.48, 0.03, z + dr * 0.48);
        group.add(strip);
      }
    }
  }
  return group;
}

/** Impulsy płynące ścieżką – pokazują graczowi kierunek ataku. */
function createPulses(route, count = Math.max(Math.round(route.length / 2), 3)) {
  const group = new THREE.Group();
  const geometry = new THREE.BoxGeometry(0.1, 0.02, 0.1);
  const material = new THREE.MeshBasicMaterial({ color: COLORS.path });
  for (let i = 0; i < count; i++) group.add(new THREE.Mesh(geometry, material));

  return {
    group,
    update(time) {
      group.children.forEach((pulse, i) => {
        const distance = (time * 1.6 + (i * route.length) / count) % route.length;
        const { x, z } = route.pointAt(distance);
        pulse.position.set(x, 0.04, z);
      });
    },
  };
}

/** Napis zawsze zwrócony w stronę kamery – oznacza bramy, gdy są dwie. */
function createLabel(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  // Ciemna tarcza jak pod licznikiem: bez niej poświata zlewa literę z portalem.
  context.beginPath();
  context.arc(32, 32, 28, 0, Math.PI * 2);
  context.fillStyle = '#0d0318';
  context.fill();
  context.lineWidth = 3;
  context.strokeStyle = '#ff2bd6';
  context.stroke();
  context.font = 'bold 40px "Segoe UI", sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#b9a6c4';
  context.fillText(text, 32, 35);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }));
}

/** Podpowiedź na planszy: tu trafi klocek i tak pobiegnie jego droga. */
function createPreview({ tx, ty, sides }) {
  const half = TILE_SIZE / 2;
  const x = tx * TILE_SIZE;
  const z = ty * TILE_SIZE;
  const at = (dx, dz) => new THREE.Vector3(x + dx, 0.08, z + dz);
  const points = [
    at(-half, -half), at(half, -half), at(half, -half), at(half, half),
    at(half, half), at(-half, half), at(-half, half), at(-half, -half),
    ...sides.flatMap((side) => [at(0, 0), at(DIRECTIONS[side][0] * half, DIRECTIONS[side][1] * half)]),
  ];
  return new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: COLORS.core }),
  );
}

/** Portal, z którego będą wychodzić wrogowie. */
function createPortal(start) {
  const group = new THREE.Group();
  const rings = [0.55, 0.4, 0.25].map((radius) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.025, 8, 6),
      new THREE.MeshBasicMaterial({ color: COLORS.portal }),
    );
    group.add(ring);
    return ring;
  });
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
function createCore(end) {
  const group = new THREE.Group();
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

// Zwalnia pamięć karty graficznej po usuniętych obiektach.
function dispose(object) {
  object.traverse((child) => {
    child.geometry?.dispose();
    child.material?.map?.dispose();
    child.material?.dispose();
  });
}

export function createMapView() {
  const group = new THREE.Group();
  const content = new THREE.Group(); // wszystko, co zależy od mapy
  group.add(createDecorations(), content);
  let drawn = null; // mapa i jej wersja, które są teraz na ekranie
  let version = 0;
  let animated = [];
  let preview = null;
  let previewed = null;

  function rebuild(map) {
    content.children.forEach(dispose);
    content.clear();

    const boards = map.tiles
      ? map.tiles.map((tile) => createBoard(TILE_SIZE, TILE_SIZE, tile.tx * TILE_SIZE, tile.ty * TILE_SIZE))
      : [createBoard(COLS + 0.6, ROWS + 0.6)];
    const pulses = map.routes.map((route) => createPulses(route));
    const portals = map.routes.map((route) => createPortal(route.pointAt(0)));
    const core = createCore(map.routes[0].pointAt(map.routes[0].length));
    animated = [...pulses, ...portals, core];
    content.add(...boards, createPath(map), ...animated.map((item) => item.group));

    if (map.routes.length > 1) {
      map.routes.forEach((route, i) => {
        const label = createLabel('AB'[i]);
        const { x, z } = route.pointAt(0);
        label.position.set(x, 1.6, z);
        label.scale.set(1.2, 1.2, 1);
        content.add(label);
      });
    }
  }

  return {
    group,
    update(map, time) {
      if (map !== drawn || map.version !== version) {
        drawn = map;
        version = map.version;
        rebuild(map);
      }
      for (const item of animated) item.update(time);
    },
    /** offer = klocek do podejrzenia albo null. */
    showPreview(offer) {
      if (offer === previewed) return;
      previewed = offer;
      if (preview) {
        group.remove(preview);
        dispose(preview);
        preview = null;
      }
      if (!offer) return;
      preview = createPreview(offer);
      group.add(preview);
    },
  };
}
