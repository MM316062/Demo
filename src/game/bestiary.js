// Pamięć o spotkanych wrogach. Magazyn (np. localStorage) przychodzi z zewnątrz,
// dzięki czemu moduł działa też w testach bez przeglądarki.
import { ENEMY_TYPES } from './enemies.js';

export const BESTIARY_KEY = 'neon-td-bestiary';

function load(storage) {
  try {
    const saved = JSON.parse(storage.getItem(BESTIARY_KEY));
    // Zapisowi nie ufamy: mógł zostać zmieniony albo pochodzić ze starszej wersji.
    return Array.isArray(saved) ? saved.filter((type) => Object.hasOwn(ENEMY_TYPES, type)) : [];
  } catch {
    return [];
  }
}

export function createBestiary(storage) {
  const known = new Set(load(storage));

  return {
    has: (type) => known.has(type),
    /** Zapamiętuje typy wrogów, które są teraz na planszy. */
    meet(enemies) {
      const before = known.size;
      for (const enemy of enemies) known.add(enemy.type);
      if (known.size === before) return;
      try {
        storage.setItem(BESTIARY_KEY, JSON.stringify([...known]));
      } catch {
        // Brak miejsca lub tryb prywatny: wiedza zostaje do zamknięcia karty.
      }
    },
  };
}
