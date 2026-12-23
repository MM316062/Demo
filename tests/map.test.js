import { describe, expect, it } from 'vitest';
import {
  COLS, ROWS, PATH_LENGTH, WAYPOINTS,
  cellToWorld, getPathCells, getPointAlongPath, isBuildable, worldToCell,
} from '../src/game/map.js';

describe('mapa', () => {
  const cells = getPathCells();

  it('ścieżka jest ciągła – każdy krok to jedno sąsiednie pole', () => {
    for (let i = 1; i < cells.length; i++) {
      const step = Math.abs(cells[i].col - cells[i - 1].col) + Math.abs(cells[i].row - cells[i - 1].row);
      expect(step).toBe(1);
    }
  });

  it('ścieżka mieści się na planszy i nie przecina sama siebie', () => {
    for (const { col, row } of cells) {
      expect(col >= 0 && col < COLS && row >= 0 && row < ROWS).toBe(true);
    }
    expect(new Set(cells.map((c) => `${c.col},${c.row}`)).size).toBe(cells.length);
  });

  it('nie pozwala budować na ścieżce ani poza mapą', () => {
    const [col, row] = WAYPOINTS[0];
    expect(isBuildable(col, row)).toBe(false);
    expect(isBuildable(-1, 0)).toBe(false);
    expect(isBuildable(0, 0)).toBe(true);
  });

  it('przelicza pole na świat 3D i z powrotem', () => {
    const { x, z } = cellToWorld(3, 5);
    expect(worldToCell(x, z)).toEqual({ col: 3, row: 5 });
    expect(worldToCell(100, 0)).toBeNull();
  });

  it('dystans 0 to start, a pełna długość ścieżki to meta', () => {
    const [startCol, startRow] = WAYPOINTS[0];
    const [endCol, endRow] = WAYPOINTS[WAYPOINTS.length - 1];
    expect(getPointAlongPath(0)).toEqual(cellToWorld(startCol, startRow));
    expect(getPointAlongPath(PATH_LENGTH)).toEqual(cellToWorld(endCol, endRow));
  });
});
