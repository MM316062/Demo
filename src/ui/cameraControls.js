// Przesuwanie i przybliżanie widoku: mysz, klawiatura i przyciski na ekranie.

const DRAG_THRESHOLD = 6; // px – mniejszy ruch to nadal zwykłe kliknięcie
const WHEEL_STEP = 1.15;
const KEY_STEP = 0.08; // część szerokości widoku na jedno naciśnięcie

// Klawisze przesuwania jako kierunek na ekranie (w prawo, w górę).
const PAN_KEYS = {
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0],
  arrowup: [0, 1], w: [0, 1],
  arrowdown: [0, -1], s: [0, -1],
};

/** view = funkcje kamery ze sceny; isPaused mówi, czy otwarte jest okno nad grą. */
export function createCameraControls({ canvas, view, isPaused }) {
  // Pozycja kursora w układzie kamery: od -1 do 1 w obu osiach.
  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: -((event.clientY - rect.top) / rect.height) * 2 + 1,
    };
  };

  let drag = null; // { start, last, moved }
  let suppressClick = false;

  canvas.addEventListener('pointerdown', (event) => {
    suppressClick = false;
    // Lewy lub środkowy przycisk; prawy nadal anuluje budowanie.
    if (event.button > 1) return;
    if (event.button === 1) event.preventDefault(); // bez automatycznego przewijania
    drag = { start: event, last: point(event), moved: false };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const { start } = drag;
    if (!drag.moved && Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) < DRAG_THRESHOLD) return;
    if (!drag.moved) {
      drag.moved = true;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('dragging');
    }
    const now = point(event);
    view.drag(drag.last, now);
    drag.last = now;
  });
  for (const type of ['pointerup', 'pointercancel']) {
    canvas.addEventListener(type, () => {
      suppressClick = Boolean(drag?.moved);
      drag = null;
      canvas.classList.remove('dragging');
    });
  }
  // Faza przechwytywania: puszczenie przycisku po przeciąganiu nie może postawić wieży.
  canvas.addEventListener('click', (event) => {
    if (suppressClick) event.stopImmediatePropagation();
    suppressClick = false;
  }, true);

  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    // Przybliżamy w stronę kursora, więc wskazane pole zostaje pod nim.
    view.zoom(event.deltaY < 0 ? WHEEL_STEP : 1 / WHEEL_STEP, point(event));
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    if (isPaused() || event.target instanceof HTMLInputElement || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (PAN_KEYS[key]) {
      event.preventDefault();
      const [x, y] = PAN_KEYS[key];
      view.pan(x * KEY_STEP, y * KEY_STEP);
    } else if (key === '+' || key === '=') view.zoom(WHEEL_STEP);
    else if (key === '-') view.zoom(1 / WHEEL_STEP);
    else if (key === '0') view.reset();
  });

  const buttons = {
    in: () => view.zoom(WHEEL_STEP ** 2),
    out: () => view.zoom(1 / WHEEL_STEP ** 2),
    reset: () => view.reset(),
  };
  document.querySelector('#view-buttons').addEventListener('click', (event) => {
    const action = event.target.closest('[data-view-action]')?.dataset.viewAction;
    if (action) buttons[action]();
  });
}
