// Scena, kamera i efekt poświaty (bloom).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { COLS, ROWS } from '../game/map.js';
import { COLORS } from './neon.js';

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.background);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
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
  const corners = [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) => new THREE.Vector3((sx * (COLS + 0.6)) / 2, 0, (sz * (ROWS + 0.6)) / 2)),
  );

  function placeCamera(distance) {
    camera.position.copy(direction).multiplyScalar(distance);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
  }

  // Szukamy najmniejszej odległości kamery, przy której cała plansza mieści się w oknie.
  function fitCamera() {
    let near = 5;
    let far = 150;
    for (let i = 0; i < 20; i++) {
      const middle = (near + far) / 2;
      placeCamera(middle);
      const fits = corners.every((corner) => {
        const p = corner.clone().project(camera);
        return Math.abs(p.x) < 0.94 && Math.abs(p.y) < 0.84;
      });
      if (fits) far = middle;
      else near = middle;
    }
    placeCamera(far);
  }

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

  new ResizeObserver(resize).observe(container);
  resize();

  return { scene, camera, renderer, render: () => composer.render() };
}
