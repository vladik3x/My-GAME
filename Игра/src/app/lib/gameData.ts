/** Данные игры: акты, уровни, типы врагов. */

export type EnemyType = "normal" | "fast" | "flying" | "skuf" | "boss";

export type Enemy = {
  type: EnemyType;
  name: string;
  hp: number;
  damage: number;
  speed: number; // множитель частоты атак
  reward: number; // монеты за победу
  scale: number; // визуальный размер спрайта (1 = базовый, растёт с уровнем)
  aggro: number; // агрессивность 0..1: как настойчиво сокращает дистанцию, реже уклоняется, быстрее бьёт
};

export type LevelKind = "pvp" | "wave" | "boss";

/** Визуальная тема боя/врага, связанная с иконкой уровня на карте. */
export type LevelTheme = "forest" | "frost" | "flame" | "storm" | "water" | "mountain";

export type Level = {
  id: string;
  act: 1 | 2;
  label: string;
  kind: LevelKind;
  theme?: LevelTheme; // тематическое оформление врага в бою
  // Позиция точки на карте в процентах (для отрисовки маршрута).
  x: number;
  y: number;
  enemies: Enemy[];
  reward: number; // монеты за победу
  crystals?: number; // кристаллы за победу (редкая валюта, копится к боссам)
};

const enemy = (
  type: EnemyType,
  name: string,
  hp: number,
  damage: number,
  speed: number,
  reward: number,
  scale = 1,
  aggro = 0.4
): Enemy => ({ type, name, hp, damage, speed, reward, scale, aggro });

/**
 * АКТ 1 — Городские улицы.
 * На каждом уровне ровно ОДИН противник. С каждым уровнем он крупнее,
 * страшнее и сильнее (больше HP, урона, скорости и АГРЕССИИ) — проходить всё труднее.
 *
 * Баланс сложности: даже первые уровни не «пробегаются» — враг настойчиво
 * сокращает дистанцию (анти-кайт) и бьёт ощутимо, поэтому просто убегать нельзя.
 * Агрессия (aggro) растёт с уровнем: враг реже уклоняется, быстрее сближается и атакует.
 */
export const ACT1_LEVELS: Level[] = [
  {
    id: "act1-pvp",
    act: 1,
    label: "PVP",
    kind: "pvp",
    x: 12,
    y: 62,
    reward: 15,
    enemies: [enemy("normal", "Скибиди-Дуэлянт", 470, 10, 1.15, 20, 1.0, 0.42)],
  },
  {
    id: "act1-2",
    act: 1,
    label: "2",
    kind: "wave",
    theme: "forest",
    x: 20,
    y: 76,
    reward: 12,
    enemies: [enemy("normal", "Матёрый Скибиди", 620, 11, 1.2, 18, 1.05, 0.48)],
  },
  {
    id: "act1-3",
    act: 1,
    label: "3",
    kind: "wave",
    theme: "frost",
    x: 54,
    y: 67,
    reward: 16,
    crystals: 2,
    enemies: [enemy("fast", "Бешеный Скибиди", 840, 13, 1.3, 24, 1.2, 0.56)],
  },
  {
    id: "act1-4",
    act: 1,
    label: "4",
    kind: "wave",
    theme: "flame",
    x: 26,
    y: 58,
    reward: 20,
    crystals: 2,
    enemies: [enemy("flying", "Летающий Кошмар", 1120, 15, 1.4, 30, 1.35, 0.64)],
  },
  {
    id: "act1-5",
    act: 1,
    label: "5",
    kind: "wave",
    theme: "storm",
    x: 60,
    y: 49,
    reward: 26,
    crystals: 3,
    enemies: [enemy("flying", "Скибиди-Убийца", 1500, 17, 1.5, 38, 1.5, 0.72)],
  },
];

/**
 * АКТ 2 — Разрушенный город, путь к Гигантскому Скибиди-Туалету (G-MAN).
 * Враги ещё крупнее и опаснее, финальный босс G-MAN — максимально страшный.
 */
export const ACT2_LEVELS: Level[] = [
  {
    id: "act2-1",
    act: 2,
    label: "Скибиди-Сержант",
    kind: "wave",
    theme: "water",
    x: 30,
    y: 40,
    reward: 32,
    crystals: 3, // предшественники G-MAN в Акте 2 дают больше
    enemies: [enemy("fast", "Скибиди-Сержант", 1900, 19, 1.55, 48, 1.4, 0.8)],
  },
  {
    id: "act2-2",
    act: 2,
    label: "Скибиди-Инженер",
    kind: "wave",
    theme: "mountain",
    x: 62,
    y: 31,
    reward: 42,
    crystals: 4,
    enemies: [enemy("flying", "Скибиди-Инженер", 2450, 22, 1.6, 64, 1.6, 0.87)],
  },
  {
    id: "act2-boss",
    act: 2,
    label: "G-MAN",
    kind: "boss",
    x: 42,
    y: 20,
    reward: 150,
    crystals: 15, // ФИНАЛЬНЫЙ БОСС G-MAN — джекпот кристаллов
    enemies: [enemy("boss", "Гигантский Скибиди-Туалет (G-MAN)", 4300, 24, 1.5, 200, 1.5, 0.96)],
  },
];

export const ALL_LEVELS: Level[] = [...ACT1_LEVELS, ...ACT2_LEVELS];

export function getLevel(id: string): Level | undefined {
  return ALL_LEVELS.find((l) => l.id === id);
}

/** Следующий уровень после победы (для авто-открытия). */
export function nextLevelId(id: string): string | null {
  const idx = ALL_LEVELS.findIndex((l) => l.id === id);
  if (idx === -1 || idx + 1 >= ALL_LEVELS.length) return null;
  return ALL_LEVELS[idx + 1].id;
}

/** Атаки игрока Тун Сахур. */
export type Attack = {
  id: string;
  name: string;
  damage: number;
  cooldown: number; // мс
  ranged: boolean;
  range: number;    // дальность удара, % ширины поля
  duration: number; // длительность анимации замаха, мс
};

export const ATTACKS: Attack[] = [
  // Удар 1 — широкий боковой взмах: дальше, чуть медленнее.
  { id: "bat",      name: "Удар катаной",   damage: 14, cooldown: 280, ranged: false, range: 32, duration: 360 },
  // Удар 2 — рубящий сверху: ближе, быстрее и сильнее.
  { id: "overhead", name: "Катана сверху",  damage: 28, cooldown: 650, ranged: false, range: 16, duration: 220 },
  // Удар 3 — «Вихрь Катаны»: мощный круговой удар, БЬЁТ НАВЕРНЯКА (враг не уклонится),
  // отбрасывает противника. Долгий откат — ультимативный приём игрока.
  { id: "whirl",    name: "Вихрь Катаны",   damage: 44, cooldown: 6500, ranged: false, range: 26, duration: 520 },
];
