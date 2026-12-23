// Bryły wież, promienie strzałów i okrąg zasięgu.
import * as THREE from 'three';
import { cellToWorld } from '../game/map.js';
import { TOWER_TYPES, getTowerStats } from '../game/towers.js';
import { neonShape } from './neon.js';

const TOWER_COLORS = { cube: 0x3fa9ff, pyramid: 0xb14dff, ring: 0xd8ff3a };
const MUZZLE_HEIGHT = 0.75;

// Każda wieża to podstawa i obracająca się "głowica" (ostatnie dziecko grupy).
function createModel(type) {
  const color = TOWER_COLORS[type];
  const model = new THREE.Group();
  const base = neonShape(new THREE.BoxGeometry(0.7, 0.18, 0.7), color);
  base.position.y = 0.09;

  const geometry = {
    cube: () => new THREE.BoxGeometry(0.36, 0.36, 0.36),
    pyramid: () => new THREE.ConeGeometry(0.3, 0.8, 4),
    ring: () => new THREE.TorusGeometry(0.24, 0.07, 4, 6),
  }[type]();
  const head = neonShape(geometry, color);
  head.position.y = type === 'pyramid' ? 0.6 : 0.55;

  model.add(base, head);
  return model;
}

const MODELS = Object.fromEntries(Object.keys(TOWER_TYPES).map((type) => [type, createModel(type)]));
const BEAM_MATERIALS = Object.fromEntries(
  Object.entries(TOWER_COLORS).map(([type, color]) => [type, new THREE.LineBasicMaterial({ color })]),
);

export function createTowerView() {
  const group = new THREE.Group();
  const towers = new Group3D(group);
  const beams = new Group3D(group);

  const range = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 64 }, (_, i) => {
        const angle = (i / 64) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      }),
    ),
    new THREE.LineBasicMaterial(),
  );
  range.visible = false;
  group.add(range);

  return {
    group,
    sync(game, time) {
      towers.sync(game.towers, (tower) => {
        const mesh = MODELS[tower.type].clone();
        const { x, z } = cellToWorld(tower.col, tower.row);
        mesh.position.set(x, 0, z);
        return mesh;
      });
      for (const [tower, mesh] of towers.map) {
        const head = mesh.children[1];
        head.rotation.y = time * 1.5;
        // Każde ulepszenie powiększa głowicę.
        head.scale.setScalar(1 + 0.25 * tower.upgrades.filter(Boolean).length);
      }

      beams.sync(game.shots, (shot) => {
        const from = cellToWorld(shot.col, shot.row);
        const geometry = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(from.x, MUZZLE_HEIGHT, from.z),
          new THREE.Vector3(shot.to.x, 0.45, shot.to.z),
        ]);
        const line = new THREE.Line(geometry, BEAM_MATERIALS[shot.type]);
        // Geometria promienia jest jednorazowa, więc trzeba ją zwolnić.
        line.userData.dispose = () => geometry.dispose();
        return line;
      });
    },
    /** tower = { type, col, row, upgrades? } albo null, żeby ukryć okrąg. */
    showRange(info) {
      range.visible = Boolean(info);
      if (!info) return;
      const { x, z } = cellToWorld(info.col, info.row);
      range.position.set(x, 0.07, z);
      range.scale.setScalar(getTowerStats(info).range);
      range.material.color.set(TOWER_COLORS[info.type]);
    },
  };
}

// Utrzymuje po jednym obiekcie 3D na każdy element listy ze stanu gry.
class Group3D {
  constructor(parent) {
    this.parent = parent;
    this.map = new Map();
  }

  sync(items, create) {
    const alive = new Set(items);
    for (const [item, object] of this.map) {
      if (alive.has(item)) continue;
      this.parent.remove(object);
      object.userData.dispose?.();
      this.map.delete(item);
    }
    for (const item of items) {
      if (this.map.has(item)) continue;
      const object = create(item);
      this.map.set(item, object);
      this.parent.add(object);
    }
  }
}
