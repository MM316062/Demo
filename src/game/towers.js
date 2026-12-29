// Rodzaje wież. range w polach, cooldown w sekundach między strzałami.
// slow to mnożnik prędkości trafionego wroga (0.5 = o połowę wolniej) na slowTime sekund.
// Każda wieża ma dwa ulepszenia; można kupić oba, każde raz.
export const TOWER_TYPES = {
  cube: {
    name: 'Sześcian', cost: 50, range: 2.2, cooldown: 0.5, damage: 6,
    description: 'Tania, szybkostrzelna wieża na początek obrony.',
    upgrades: [
      { name: 'Tempo', info: 'strzela o połowę częściej', cost: 40, apply: (s) => ({ cooldown: s.cooldown / 1.5 }) },
      { name: 'Moc', info: '+60% obrażeń', cost: 50, apply: (s) => ({ damage: s.damage * 1.6 }) },
    ],
  },
  pyramid: {
    name: 'Ostrosłup', cost: 90, range: 3, cooldown: 1.5, damage: 32,
    description: 'Snajper: daleki zasięg i mocne, rzadkie strzały. Dobra na ciężkich wrogów.',
    upgrades: [
      { name: 'Moc', info: '+60% obrażeń', cost: 80, apply: (s) => ({ damage: s.damage * 1.6 }) },
      { name: 'Zasięg', info: '+0,8 pola', cost: 50, apply: (s) => ({ range: s.range + 0.8 }) },
    ],
  },
  ring: {
    name: 'Pierścień', cost: 70, range: 2, cooldown: 0.8, damage: 2, slow: 0.5, slowTime: 1.2,
    description: 'Prawie nie rani, ale spowalnia trafionych, żeby inne wieże zdążyły.',
    upgrades: [
      { name: 'Mróz', info: 'spowalnia mocniej i dłużej', cost: 60, apply: () => ({ slow: 0.3, slowTime: 1.8 }) },
      { name: 'Zasięg', info: '+0,8 pola', cost: 40, apply: (s) => ({ range: s.range + 0.8 }) },
    ],
  },
};

export const SELL_PERCENT = 70; // zwrot części złota włożonego w wieżę

/** Parametry konkretnej wieży z uwzględnieniem kupionych ulepszeń. */
export function getTowerStats(tower) {
  const base = TOWER_TYPES[tower.type];
  return base.upgrades.reduce(
    (stats, upgrade, i) => (tower.upgrades?.[i] ? { ...stats, ...upgrade.apply(stats) } : stats),
    base,
  );
}

export function getSellValue(tower) {
  // Najpierw mnożenie: 90 * 0.7 daje 62.999…, a 90 * 70 / 100 dokładnie 63.
  return Math.floor((tower.invested * SELL_PERCENT) / 100);
}
