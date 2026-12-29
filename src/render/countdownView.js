// Licznik nad portalem: napis rysowany na płótnie 2D i pokazywany jako "sprite",
// czyli płaski obrazek zawsze zwrócony w stronę kamery.
import * as THREE from 'three';

export function createCountdownView() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }),
  );
  sprite.scale.set(1.4, 1.4, 1);
  sprite.visible = false;

  let shown = null;

  return {
    sprite,
    /** seconds = null ukrywa licznik; gate to miejsce bramy, nad którą wisi. */
    update(seconds, gate) {
      sprite.position.set(gate.x, 2.3, gate.z);
      sprite.visible = seconds !== null;
      if (seconds === null) return;
      const value = Math.ceil(seconds);
      // Przerysowujemy tylko przy zmianie cyfry, nie w każdej klatce.
      if (value === shown) return;
      shown = value;

      context.clearRect(0, 0, 128, 128);
      // Ciemna tarcza pod cyfrą sprawia, że poświata jej nie zlewa z tłem.
      context.beginPath();
      context.arc(64, 64, 56, 0, Math.PI * 2);
      context.fillStyle = '#0d0318';
      context.fill();
      context.lineWidth = 6;
      context.strokeStyle = '#ff2bd6';
      context.stroke();

      context.font = 'bold 68px "Segoe UI", sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#b9a6c4'; // przygaszona biel: mniej rozmycia od efektu bloom
      context.fillText(String(value), 64, 68);
      texture.needsUpdate = true;
    },
  };
}
