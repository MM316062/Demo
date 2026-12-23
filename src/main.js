// Punkt wejścia: składa scenę z mapą i uruchamia pętlę animacji.
import * as THREE from 'three';
import './style.css';
import { cellToWorld, isBuildable, worldToCell } from './game/map.js';
import { createMapView } from './render/mapView.js';
import { createScene } from './render/scene.js';
import { COLORS } from './render/neon.js';

const { scene, camera, renderer, render } = createScene(document.querySelector('#game'));
const mapView = createMapView();
scene.add(mapView.group);

// Podświetlenie pola pod kursorem (w etapie 3 posłuży do stawiania wież).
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

renderer.domElement.addEventListener('pointermove', (event) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const cell = raycaster.ray.intersectPlane(ground, hit) && worldToCell(hit.x, hit.z);
  highlight.visible = Boolean(cell);
  if (!cell) return;
  const { x, z } = cellToWorld(cell.col, cell.row);
  highlight.position.set(x, 0.06, z);
  highlight.material.color.set(isBuildable(cell.col, cell.row) ? COLORS.core : COLORS.blocked);
});
renderer.domElement.addEventListener('pointerleave', () => { highlight.visible = false; });

renderer.setAnimationLoop((milliseconds) => {
  mapView.update(milliseconds / 1000);
  render();
});
