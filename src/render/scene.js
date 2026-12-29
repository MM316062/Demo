// Scena, kamera i efekt poświaty (bloom).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { COLORS } from './neon.js';

const MIN_VIEW = { width: 11, depth: 8 };
const MIN_DISTANCE = 7; // najbliższe przybliżenie

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.background);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 600);
  const renderer = new THREE.WebGLRenderer();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // samples: 4 wygładza krawędzie (antyaliasing) mimo post-processingu
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.8, 0.4, 0.1));
  composer.addPass(new OutputPass());

  const direction = new THREE.Vector3(0, 0.82, 0.57).normalize();
  const center = new THREE.Vector3(); // środek obszaru mapy
  let corners = [];
  let area = null; // granice mapy
  let framed = ''; // ostatnio pokazany obszar, żeby nie liczyć kamery w każdej klatce
  let sideLimit = 0.94; // jaka część szerokości okna należy do planszy
  let fitDistance = 20; // odległość, z której widać całą mapę
  let custom = null; // widok ustawiony przez gracza: { target, distance }; null = automatyczny

  function placeCamera(target, distance) {
    camera.position.copy(direction).multiplyScalar(distance).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }

  const applyView = () => placeCamera(custom?.target ?? center, custom?.distance ?? fitDistance);

  // Szukamy najmniejszej odległości kamery, przy której cała plansza mieści się w oknie.
  function fitCamera() {
    if (!corners.length) return;
    let near = 5;
    let far = 500;
    for (let i = 0; i < 24; i++) {
      const middle = (near + far) / 2;
      placeCamera(center, middle);
      const fits = corners.every((corner) => {
        const p = corner.clone().project(camera);
        return Math.abs(p.x) < sideLimit && Math.abs(p.y) < 0.84;
      });
      if (fits) far = middle;
      else near = middle;
    }
    fitDistance = far;
    applyView();
  }

  const raycaster = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  // Punkt planszy widoczny w danym miejscu ekranu (współrzędne od -1 do 1).
  function groundAt({ x, y }) {
    raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
    return raycaster.ray.intersectPlane(ground, new THREE.Vector3());
  }

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const startCustom = () => { custom ??= { target: center.clone(), distance: fitDistance }; };

  // Środek widoku nie może uciec poza mapę, żeby gracz jej nie zgubił.
  function commit() {
    if (area) {
      custom.target.x = clamp(custom.target.x, area.minX, area.maxX);
      custom.target.z = clamp(custom.target.z, area.minZ, area.maxZ);
    }
    applyView();
  }

  const view = {
    /** factor > 1 przybliża; at = miejsce ekranu, które ma zostać pod kursorem. */
    zoom(factor, at) {
      startCustom();
      const before = at && groundAt(at);
      custom.distance = clamp(custom.distance / factor, MIN_DISTANCE, Math.max(fitDistance * 1.2, 30));
      applyView();
      const after = at && groundAt(at);
      if (before && after) custom.target.add(before.sub(after));
      commit();
    },
    /** Przeciągnięcie: punkt planszy "złapany" myszą jedzie razem z nią. */
    drag(from, to) {
      const a = groundAt(from);
      const b = groundAt(to);
      if (!a || !b) return;
      startCustom();
      custom.target.add(a.sub(b));
      commit();
    },
    /** right/up jako część odległości kamery. */
    pan(right, up) {
      startCustom();
      custom.target.x += right * custom.distance;
      custom.target.z -= up * custom.distance;
      commit();
    },
    /** Wraca do automatycznego widoku całej mapy. */
    reset() {
      custom = null;
      applyView();
    },
  };

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(width, height);
    fitCamera();
  }

  /** Ustawia kamerę tak, by widać było obszar bounds; narrow = zostaw miejsce z boku. */
  function frame({ minX, maxX, minZ, maxZ }, narrow = false) {
    const key = [minX, maxX, minZ, maxZ, narrow].join();
    if (key === framed) return;
    framed = key;
    area = { minX, maxX, minZ, maxZ };
    sideLimit = narrow ? 0.66 : 0.94;
    center.set((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    // Mała mapa nie jest przybliżana na siłę: kadr ma zawsze co najmniej MIN_VIEW pól.
    const halfWidth = Math.max(maxX - minX, MIN_VIEW.width) / 2 + 0.3;
    const halfDepth = Math.max(maxZ - minZ, MIN_VIEW.depth) / 2 + 0.3;
    corners = [-halfWidth, halfWidth].flatMap((x) =>
      [-halfDepth, halfDepth].map((z) => new THREE.Vector3(center.x + x, 0, center.z + z)));
    fitCamera();
  }

  new ResizeObserver(resize).observe(container);
  resize();

  return { scene, camera, renderer, frame, view, render: () => composer.render() };
}
