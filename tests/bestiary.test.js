import { describe, expect, it } from 'vitest';
import { BESTIARY_KEY, createBestiary } from '../src/game/bestiary.js';

function fakeStorage(initial) {
  const data = new Map(initial === undefined ? [] : [[BESTIARY_KEY, initial]]);
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
}

describe('bestiariusz', () => {
  it('na początku nie zna żadnego wroga', () => {
    expect(createBestiary(fakeStorage()).has('cube')).toBe(false);
  });

  it('zapamiętuje spotkanych wrogów także po ponownym uruchomieniu', () => {
    const storage = fakeStorage();
    createBestiary(storage).meet([{ type: 'cube' }, { type: 'dart' }]);

    const later = createBestiary(storage);
    expect(later.has('cube')).toBe(true);
    expect(later.has('dart')).toBe(true);
    expect(later.has('tank')).toBe(false);
  });

  it('pomija uszkodzony zapis i nieznane typy', () => {
    for (const broken of ['{', '"cube"', '["smok", "toString"]']) {
      const bestiary = createBestiary(fakeStorage(broken));
      expect(bestiary.has('smok')).toBe(false);
      expect(bestiary.has('cube')).toBe(false);
    }
  });

  it('działa, gdy zapis się nie udaje', () => {
    const bestiary = createBestiary({
      getItem: () => null,
      setItem: () => { throw new Error('brak miejsca'); },
    });
    bestiary.meet([{ type: 'tank' }]);
    expect(bestiary.has('tank')).toBe(true);
  });
});
