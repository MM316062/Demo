// Rodzaje wrogów. Prędkość to liczba pól na sekundę,
// damage to liczba punktów rdzenia zabieranych po dotarciu do mety.
// reward to złoto za zniszczenie.
export const ENEMY_TYPES = {
  cube: { name: 'Sześcian', hp: 30, speed: 1.4, damage: 1, reward: 6 },
  dart: { name: 'Czworościan', hp: 18, speed: 2.6, damage: 1, reward: 5 },
  tank: { name: 'Ośmiościan', hp: 120, speed: 0.8, damage: 3, reward: 20 },
};
