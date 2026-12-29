// Dane i logika mapy. Ten plik nie wie nic o grafice (brak importu Three.js),
// dzięki czemu można go testować bez przeglądarki.
import { createPath } from './path.js';

export const COLS = 16;
export const ROWS = 10;

// Punkty załamania ścieżki jako [kolumna, wiersz]. Kolejne punkty leżą w jednej linii.
export const WAYPOINTS = [
  [0, 2],
  [4, 2],
  [4, 7],
  [9, 7],
  [9, 3],
  [13, 3],
  [13, 6],
  [15, 6],
];

/** Zamienia pole siatki na współrzędne świata 3D (środek mapy to punkt 0,0). */
export function cellToWorld(col, row) {
  return { x: col - (COLS - 1) / 2, z: row - (ROWS - 1) / 2 };
}

/** Odwrotność cellToWorld. Zwraca null, gdy punkt leży poza mapą. */
export function worldToCell(x, z) {
  const col = Math.round(x + (COLS - 1) / 2);
  const row = Math.round(z + (ROWS - 1) / 2);
  const inside = col >= 0 && col < COLS && row >= 0 && row < ROWS;
  return inside ? { col, row } : null;
}

/** Wszystkie pola, przez które przechodzi ścieżka, w kolejności od startu do mety. */
export function getPathCells() {
  const cells = [{ col: WAYPOINTS[0][0], row: WAYPOINTS[0][1] }];
  for (let i = 1; i < WAYPOINTS.length; i++) {
    const [endCol, endRow] = WAYPOINTS[i];
    let { col, row } = cells[cells.length - 1];
    while (col !== endCol || row !== endRow) {
      col += Math.sign(endCol - col);
      row += Math.sign(endRow - row);
      cells.push({ col, row });
    }
  }
  return cells;
}

// Ścieżka się nie zmienia, więc liczymy ją raz (pozycje wrogów czytamy w każdej klatce).
const PATH_CELLS = getPathCells();

const pathKeys = new Set(PATH_CELLS.map(({ col, row }) => `${col},${row}`));

export function isPath(col, row) {
  return pathKeys.has(`${col},${row}`);
}

/** Wieżę można postawić na każdym polu mapy poza ścieżką. */
export function isBuildable(col, row) {
  return col >= 0 && col < COLS && row >= 0 && row < ROWS && !isPath(col, row);
}

const MAIN_PATH = createPath(PATH_CELLS, cellToWorld);
export const PATH_LENGTH = MAIN_PATH.length;

/** Pozycja w świecie 3D po przejściu podanego dystansu od startu. */
export const getPointAlongPath = (distance) => MAIN_PATH.pointAt(distance);

/** Mapa przygotowana przez dewelopera, w tej samej postaci co mapa rozbudowywana. */
export const STATIC_MAP = {
  version: 1,
  cellToWorld,
  worldToCell,
  isPath,
  isBuildable,
  routes: [MAIN_PATH],
  bounds: () => ({ minX: -COLS / 2, maxX: COLS / 2, minZ: -ROWS / 2, maxZ: ROWS / 2 }),
};
