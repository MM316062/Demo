// Bryły wrogów. Co klatkę dopasowuje obiekty 3D do listy wrogów ze stanu gry.
import * as THREE from 'three';
import { ENEMY_TYPES } from '../game/enemies.js';
import { getPointAlongPath } from '../game/map.js';
import { neonShape } from './neon.js';

// Po jednym wzorze na typ. Klony współdzielą geometrię i materiały, więc są tanie.
const MODELS = {
  cube: neonShape(new THREE.BoxGeometry(0.42, 0.42, 0.42), 0xff9a1f, 0x2a1400),
  dart: neonShape(new THREE.TetrahedronGeometry(0.34), 0xfff23a, 0x2a2600),
  tank: neonShape(new THREE.OctahedronGeometry(0.44), 0xff3355, 0x30040c),
};

export function createEnemyView() {
  const group = new THREE.Group();
  const meshes = new Map(); // id wroga -> obiekt 3D

  return {
    group,
    sync(enemies, time) {
      const alive = new Set();
      for (const enemy of enemies) {
        let mesh = meshes.get(enemy.id);
        if (!mesh) {
          mesh = MODELS[enemy.type].clone();
          meshes.set(enemy.id, mesh);
          group.add(mesh);
        }
        const { x, z } = getPointAlongPath(enemy.distance);
        mesh.position.set(x, 0.45 + Math.sin(time * 4 + enemy.id) * 0.05, z);
        mesh.rotation.set(time + enemy.id, time * 1.3, 0);
        // Ranny wróg maleje – widać postęp bez pasków życia.
        mesh.scale.setScalar(0.55 + 0.45 * Math.max(enemy.hp / ENEMY_TYPES[enemy.type].hp, 0));
        alive.add(enemy.id);
      }

      for (const [id, mesh] of meshes) {
        if (alive.has(id)) continue;
        group.remove(mesh);
        meshes.delete(id);
      }
    },
    /** Po restarcie numery wrogów zaczynają się od nowa. */
    clear() {
      group.clear();
      meshes.clear();
    },
  };
}
