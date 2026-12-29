// Fale to same dane – można zmieniać trudność bez ruszania logiki.
// W każdej grupie: typ wroga, liczba sztuk i odstęp między nimi w sekundach.
export const WAVES = [
  [{ type: 'cube', count: 6, interval: 1.2 }],
  [{ type: 'cube', count: 8, interval: 1 }, { type: 'dart', count: 4, interval: 0.7 }],
  [{ type: 'dart', count: 12, interval: 0.5 }],
  [{ type: 'cube', count: 8, interval: 0.8 }, { type: 'tank', count: 3, interval: 2 }],
  [
    { type: 'dart', count: 10, interval: 0.4 },
    { type: 'tank', count: 5, interval: 1.6 },
    { type: 'cube', count: 10, interval: 0.6 },
  ],
];

/** Fala trybu rozbudowy: z każdą następną wrogów jest więcej i przychodzą gęściej. */
export function generateWave(number) {
  const interval = Math.max(1.1 - 0.04 * number, 0.4);
  const groups = [{ type: 'cube', count: 4 + number, interval }];
  if (number >= 3) groups.push({ type: 'dart', count: 2 * (number - 2), interval: interval * 0.6 });
  if (number >= 5) groups.push({ type: 'tank', count: Math.floor((number - 3) / 2), interval: interval * 2 });
  return groups;
}

/** Mnożnik wytrzymałości wrogów w trybie rozbudowy. */
export const hpFactor = (number) => 1.12 ** (number - 1);

/** Rozwija grupy w listę pojedynczych pojawień: który wróg i w której sekundzie fali. */
export function buildSpawnQueue(groups) {
  const queue = [];
  let at = 0;
  for (const { type, count, interval } of groups) {
    for (let i = 0; i < count; i++) {
      queue.push({ type, at });
      at += interval;
    }
  }
  return queue;
}
