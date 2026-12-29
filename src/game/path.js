// Droga wrogów: lista sąsiednich pól od bramy do rdzenia.

export function createPath(cells, cellToWorld) {
  // Każde pole ma bok 1, więc długość drogi to liczba kroków między polami.
  const length = cells.length - 1;

  return {
    cells,
    length,
    /** Pozycja w świecie 3D po przejściu podanego dystansu od bramy. */
    pointAt(distance) {
      const clamped = Math.min(Math.max(distance, 0), length);
      const index = Math.min(Math.floor(clamped), length - 1);
      const t = clamped - index;
      const a = cellToWorld(cells[index].col, cells[index].row);
      const b = cellToWorld(cells[index + 1].col, cells[index + 1].row);
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
    },
  };
}
