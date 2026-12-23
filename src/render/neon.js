// Pomocnicze funkcje do neonowego stylu: ciemna bryła + świecące krawędzie.
import * as THREE from 'three';

export const COLORS = {
  background: 0x05060f,
  board: 0x080b1a,
  grid: 0x16305c,
  path: 0x00e5ff,
  portal: 0xff2bd6,
  core: 0x39ff88,
  decor: 0x6a3cff,
  blocked: 0xff3355,
};

export function neonShape(geometry, color, fill = COLORS.board) {
  const mesh = new THREE.Mesh(
    geometry,
    // polygonOffset odsuwa ściany w głąb, żeby nie zasłaniały własnych krawędzi
    new THREE.MeshBasicMaterial({
      color: fill,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  );
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry),
    new THREE.LineBasicMaterial({ color }),
  );
  mesh.add(edges);
  return mesh;
}

/** Cienka świecąca listwa – grubsza i wyraźniejsza niż zwykła linia. */
export function neonStrip(width, depth, color) {
  return new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.05, depth),
    new THREE.MeshBasicMaterial({ color }),
  );
}
