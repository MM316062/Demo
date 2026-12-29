// Karty z elementami mapy do wyboru (tryb rozbudowy).
const SVG = 'http://www.w3.org/2000/svg';
const DIRECTIONS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// Miniatura klocka 3x3, ułożona tak samo, jak będzie leżał na planszy.
function thumbnail(sides) {
  const path = new Set(['1,1', ...sides.map((side) => `${1 + DIRECTIONS[side][0]},${1 + DIRECTIONS[side][1]}`)]);
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 3 3');
  svg.setAttribute('aria-hidden', 'true');
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const cell = document.createElementNS(SVG, 'rect');
      for (const [name, value] of [['x', col], ['y', row], ['width', 1], ['height', 1]]) {
        cell.setAttribute(name, value);
      }
      if (path.has(`${col},${row}`)) cell.setAttribute('class', 'path');
      svg.append(cell);
    }
  }
  return svg;
}

export function createTilePicker({ onChoose, onPreview }) {
  const panel = document.querySelector('#tile-picker');
  let shown = null;

  return {
    update(game) {
      if (game.offer === shown) return;
      shown = game.offer;
      onPreview(null);
      panel.hidden = !shown;
      panel.replaceChildren(...(shown ?? []).map((offer, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        const gate = game.map.gates.length > 1 ? ` (brama ${'AB'[offer.gate]})` : '';
        button.append(thumbnail(offer.sides), `${offer.name}${gate}`);
        button.addEventListener('click', () => onChoose(index));
        for (const type of ['pointerenter', 'focus']) button.addEventListener(type, () => onPreview(offer));
        for (const type of ['pointerleave', 'blur']) button.addEventListener(type, () => onPreview(null));
        return button;
      }));
    },
  };
}
