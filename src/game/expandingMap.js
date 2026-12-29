// Mapa trybu rozbudowy: klocki 3x3 dokładane do drogi. Bez grafiki i bez DOM.
//
// Klocek ma współrzędne (tx, ty); jego środek to pole (3·tx, 3·ty). Droga biegnie ze środka
// do środków tych krawędzi, przez które klocek łączy się z sąsiadami. "Brama" to otwarta
// krawędź, za którą nie ma jeszcze klocka – stamtąd wychodzą wrogowie.
import { createPath } from './path.js';

export const TILE_SIZE = 3;
export const MAX_GATES = 2;
export const FORK_FROM = 3; // tyle klocków trzeba dołożyć, zanim trafi się rozwidlenie
export const OFFER_SIZE = 3;

// Kierunki zgodnie z ruchem wskazówek zegara: północ, wschód, południe, zachód.
export const DIRECTIONS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const turn = (side, quarters) => (side + quarters + 4) % 4;

// Wyjścia klocka względem kierunku rozbudowy: 0 = prosto, -1 = w lewo, 1 = w prawo.
export const PIECES = {
  straight: { name: 'Prosta', exits: [0] },
  left: { name: 'Zakręt w lewo', exits: [-1] },
  right: { name: 'Zakręt w prawo', exits: [1] },
  forkLeft: { name: 'Rozwidlenie: prosto i w lewo', exits: [0, -1] },
  forkRight: { name: 'Rozwidlenie: prosto i w prawo', exits: [0, 1] },
  forkSides: { name: 'Rozwidlenie na boki', exits: [-1, 1] },
};

const key = (tx, ty) => `${tx},${ty}`;
const next = (tx, ty, side) => [tx + DIRECTIONS[side][0], ty + DIRECTIONS[side][1]];
const cellToWorld = (col, row) => ({ x: col, z: row });

export function createExpandingMap() {
  // parentSide = strona w kierunku rdzenia (klocek z rdzeniem jej nie ma).
  const core = { tx: 0, ty: 0, parentSide: null, sides: [1] };
  const tiles = new Map([[key(0, 0), core]]);
  let gates = [{ tx: 0, ty: 0, side: 1 }];
  let routes = [];
  let version = 0;

  const cellOf = (tile, side, steps = 1) => ({
    col: tile.tx * TILE_SIZE + DIRECTIONS[side][0] * steps,
    row: tile.ty * TILE_SIZE + DIRECTIONS[side][1] * steps,
  });
  const centerOf = (tile) => cellOf(tile, 0, 0);

  function routeFrom(gate) {
    let tile = tiles.get(key(gate.tx, gate.ty));
    const cells = [cellOf(tile, gate.side), centerOf(tile)];
    while (tile.parentSide !== null) {
      const side = tile.parentSide;
      const parent = tiles.get(key(...next(tile.tx, tile.ty, side)));
      cells.push(cellOf(tile, side), cellOf(parent, turn(side, 2)), centerOf(parent));
      tile = parent;
    }
    return createPath(cells, cellToWorld);
  }

  let pathKeys = new Set();
  function refresh() {
    routes = gates.map(routeFrom);
    pathKeys = new Set(routes.flatMap((route) => route.cells.map((c) => key(c.col, c.row))));
    version += 1;
  }
  refresh();

  // Czy z pustego miejsca da się dojść poza obecną mapę, omijając zajęte pola?
  function reachesOutside(start, occupied) {
    const all = [...occupied].map((item) => item.split(',').map(Number));
    const xs = all.map(([x]) => x);
    const ys = all.map(([, y]) => y);
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const seen = new Set([key(...start)]);
    const todo = [start];
    while (todo.length) {
      const [x, y] = todo.pop();
      if (x < left || x > right || y < top || y > bottom) return true;
      for (let side = 0; side < 4; side++) {
        const step = next(x, y, side);
        if (occupied.has(key(...step)) || seen.has(key(...step))) continue;
        seen.add(key(...step));
        todo.push(step);
      }
    }
    return false;
  }

  // Przy dwóch bramach każda musi mieć własne wyjście: żadne pojedyncze miejsce nie może
  // być jedyną drogą dla obu (twierdzenie Mengera). Dzięki temu zawsze da się coś dołożyć.
  function staysOpen(targets, occupied) {
    if (targets.length === 1) return reachesOutside(targets[0], occupied);
    const all = [...occupied].map((item) => item.split(',').map(Number));
    const xs = all.map(([x]) => x);
    const ys = all.map(([, y]) => y);
    const blockers = targets.map((target) => key(...target));
    for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
      for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
        if (!occupied.has(key(x, y))) blockers.push(key(x, y));
      }
    }
    return blockers.every((blocker) => {
      const blocked = new Set([...occupied, blocker]);
      return targets.some((t) => key(...t) !== blocker && reachesOutside(t, blocked));
    });
  }

  // Zwraca opis klocka przy bramie albo null, gdy takie ułożenie zamknęłoby drogę.
  function fit(gateIndex, kind) {
    const gate = gates[gateIndex];
    const [tx, ty] = next(gate.tx, gate.ty, gate.side);
    const exits = PIECES[kind].exits.map((quarters) => turn(gate.side, quarters));
    const others = gates.filter((_, i) => i !== gateIndex)
      .map((other) => next(other.tx, other.ty, other.side));
    if (others.length + exits.length > MAX_GATES) return null;

    const targets = exits.map((side) => next(tx, ty, side));
    const claimed = new Set(others.map((target) => key(...target)));
    const occupied = new Set([...tiles.keys(), key(tx, ty)]);
    if (targets.some((t) => occupied.has(key(...t)) || claimed.has(key(...t)))) return null;
    if (!staysOpen([...targets, ...others], occupied)) return null;

    const parentSide = turn(gate.side, 2);
    return { kind, name: PIECES[kind].name, gate: gateIndex, tx, ty, parentSide, exits,
      sides: [parentSide, ...exits] };
  }

  return {
    cellToWorld,
    worldToCell(x, z) {
      const col = Math.round(x);
      const row = Math.round(z);
      const tile = key(Math.round(col / TILE_SIZE), Math.round(row / TILE_SIZE));
      return tiles.has(tile) ? { col, row } : null;
    },
    isPath: (col, row) => pathKeys.has(key(col, row)),
    isBuildable(col, row) {
      return Boolean(this.worldToCell(col, row)) && !pathKeys.has(key(col, row));
    },
    get routes() {
      return routes;
    },
    get gates() {
      return gates;
    },
    get tiles() {
      return [...tiles.values()];
    },
    /** Rośnie po każdej zmianie mapy, żeby grafika wiedziała, kiedy przerysować. */
    get version() {
      return version;
    },
    /** Obszar planszy w świecie 3D, razem z miejscami, w które można ją rozbudować. */
    bounds() {
      const points = [
        ...[...tiles.values()].map((tile) => [tile.tx, tile.ty]),
        ...gates.map((gate) => next(gate.tx, gate.ty, gate.side)),
      ];
      const half = TILE_SIZE / 2;
      return {
        minX: Math.min(...points.map(([x]) => x)) * TILE_SIZE - half,
        maxX: Math.max(...points.map(([x]) => x)) * TILE_SIZE + half,
        minZ: Math.min(...points.map(([, y]) => y)) * TILE_SIZE - half,
        maxZ: Math.max(...points.map(([, y]) => y)) * TILE_SIZE + half,
      };
    },
    /** Losuje klocki do wyboru. Każdy z nich na pewno da się dołożyć. */
    createOffers(random) {
      const allowFork = tiles.size - 1 >= FORK_FROM;
      const all = gates.flatMap((_, gate) => Object.keys(PIECES)
        .filter((kind) => allowFork || PIECES[kind].exits.length === 1)
        .map((kind) => fit(gate, kind))
        .filter(Boolean));

      const offers = [];
      const take = (matches) => {
        const pool = all.filter((offer) => !offers.includes(offer) && matches(offer));
        if (pool.length && offers.length < OFFER_SIZE) {
          offers.push(pool[Math.floor(random() * pool.length)]);
        }
      };
      // Najpierw po jednym klocku na każdą bramę i jedno rozwidlenie, reszta losowo.
      take((offer) => offer.exits.length > 1);
      gates.forEach((_, gate) => {
        if (!offers.some((offer) => offer.gate === gate)) take((offer) => offer.gate === gate);
      });
      while (offers.length < Math.min(OFFER_SIZE, all.length)) take(() => true);
      return offers;
    },
    place(offer) {
      const tile = { tx: offer.tx, ty: offer.ty, parentSide: offer.parentSide, sides: offer.sides };
      tiles.set(key(tile.tx, tile.ty), tile);
      gates = gates.flatMap((gate, i) => (i === offer.gate
        ? offer.exits.map((side) => ({ tx: tile.tx, ty: tile.ty, side }))
        : [gate]));
      refresh();
    },
  };
}
