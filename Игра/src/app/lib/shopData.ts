/** Данные магазина: скины (за алмазы) и улучшения героя (за монеты). */
import type { PlayerProgress } from "./yandexSDK";

/** Цветовая схема скина для перекраски героя Тун Сахур. */
export type SkinScheme = {
  jacket1: string; // верхний цвет градиента куртки
  jacket2: string; // нижний цвет градиента куртки
  accent: string;  // акценты (розовые полосы в оригинале)
  glow: string;    // свечение и обводки
  blade1: string;  // тёмный край клинка
  blade2: string;  // светлый край клинка
  skinTone: string; // цвет кожи/лица
};

/** Модель персонажа: "tung" — Тун Сахур (катана), "brevno" — Бревно (бита),
 *  "bunny" — Кролик-Лев (когтистые лапы). */
export type CharacterModel = "tung" | "brevno" | "bunny" | "pigeon" | "crocplane";

/** Уникальный третий удар персонажа (заменяет «Вихрь» у базового героя). */
export type SpecialAttack = {
  name: string;   // название на кнопке
  icon: string;   // ключ иконки (из ATTACK_ICONS в BattleScreen)
  desc: string;   // подсказка/описание
};

export type Skin = {
  id: string;
  name: string;
  desc: string;
  cost: number; // стоимость в алмазах (0 = стартовый)
  scheme: SkinScheme;
  model?: CharacterModel; // какой моделью отрисовывается герой (по умолчанию "tung")
  special?: SpecialAttack; // кастомный третий удар (по умолчанию — «Вихрь Катаны»)
};

export const SKINS: Skin[] = [
  {
    id: "neon",
    name: "Неон",
    desc: "Классический зелёный неон-самурай.",
    cost: 0,
    scheme: { jacket1: "#1a1a2e", jacket2: "#2a1040", accent: "#ff5da8", glow: "#7dff6b", blade1: "#0e2a18", blade2: "#2f8f4a", skinTone: "#f5d5b5" },
    special: { name: "Вихрь Катаны", icon: "whirl", desc: "Мощный круговой удар — враг не уклонится" },
  },
  {
    id: "inferno",
    name: "Инферно",
    desc: "Пламенный алый воин преисподней.",
    cost: 8,
    scheme: { jacket1: "#2a0d0d", jacket2: "#401010", accent: "#ffb020", glow: "#ff5a3c", blade1: "#2a0e0e", blade2: "#ff7a1a", skinTone: "#f5d5b5" },
  },
  {
    id: "frost",
    name: "Мороз",
    desc: "Ледяной клинок вечной зимы.",
    cost: 12,
    scheme: { jacket1: "#0d1f2a", jacket2: "#10303f", accent: "#a5f3fc", glow: "#38bdf8", blade1: "#0e2430", blade2: "#67e8f9", skinTone: "#eaf6ff" },
  },
  {
    id: "void",
    name: "Пустота",
    desc: "Фиолетовая бездна космоса.",
    cost: 16,
    scheme: { jacket1: "#1a0d2a", jacket2: "#2a1040", accent: "#f0abfc", glow: "#a855f7", blade1: "#1a0e2a", blade2: "#c77dff", skinTone: "#ecd9ff" },
  },
  {
    id: "gold",
    name: "Золото",
    desc: "Легендарный золотой сёгун.",
    cost: 25,
    scheme: { jacket1: "#2a220d", jacket2: "#402f10", accent: "#fff1a8", glow: "#fbbf24", blade1: "#2a240e", blade2: "#ffd94a", skinTone: "#f7e6c0" },
  },
  {
    id: "brevno",
    name: "Тун Тун Тун Сахур",
    desc: "Ожившее бревно с бейсбольной битой. Медленно, но сокрушительно.",
    cost: 20,
    model: "brevno",
    scheme: { jacket1: "#a5652b", jacket2: "#7a481c", accent: "#4a2e10", glow: "#e0913c", blade1: "#8a5a26", blade2: "#cf9a5a", skinTone: "#c8863f" },
    special: { name: "Хоум Ран", icon: "homerun", desc: "Сокрушительный удар битой — враг летит на другой конец арены" },
  },
  {
    id: "lionrabbit",
    name: "Черемша",
    desc: "Пушистый кролик с гривой льва. Стремительный и когтистый.",
    cost: 30,
    model: "bunny",
    scheme: { jacket1: "#7d6d58", jacket2: "#5f5142", accent: "#c9a3a3", glow: "#d9c6a8", blade1: "#6b5d4c", blade2: "#b6a488", skinTone: "#b6a488" },
    special: { name: "Львиный Рёв", icon: "roar", desc: "Оглушительный рёв льва — враг застывает на месте" },
  },
  {
    id: "pigeon",
    name: "Голубь-Чемпион",
    desc: "Пухлый голубь с огромной головой и золотым кубком. Бьёт как чемпион.",
    cost: 45,
    model: "pigeon",
    scheme: { jacket1: "#8a94a6", jacket2: "#636e82", accent: "#ffd700", glow: "#ffd700", blade1: "#b45309", blade2: "#fbbf24", skinTone: "#c9a57a" },
    special: { name: "Кубок Чемпиона", icon: "trophy", desc: "Бьёт кубком по голове — золотой оглушающий удар" },
  },
  {
    id: "crocplane",
    name: "Бомбордиро Крокодило",
    desc: "Крокодил с пропеллером, крыльями и бомбой. Атакует с воздуха.",
    cost: 60,
    model: "crocplane",
    scheme: { jacket1: "#4d9e60", jacket2: "#1a5c2a", accent: "#4ade80", glow: "#4ade80", blade1: "#374151", blade2: "#9ca3af", skinTone: "#c8e6b0" },
    special: { name: "Авиабомба", icon: "bomb", desc: "Сбрасывает бомбу с воздуха — взрыв на всю арену" },
  },
];

export function getSkin(id: string): Skin {
  return SKINS.find((s) => s.id === id) ?? SKINS[0];
}

/* ------------------------- Улучшения героя ------------------------- */

export const BASE_HP = 100;      // базовое здоровье
export const MAX_UPGRADE = 8;    // максимальный уровень улучшения

/** Прибавка здоровья за каждый уровень улучшения. */
export function healthBonus(level: number): number {
  return level * 25;
}

/** Прибавка урона (множитель) за каждый уровень улучшения силы. */
export function powerBonus(level: number): number {
  return level * 0.15; // +15% урона за уровень
}

/** Стоимость следующего уровня улучшения (в монетах), растёт с уровнем. */
export function upgradeCost(currentLevel: number): number {
  return 22 + currentLevel * 18;
}

/** Итоговое максимальное здоровье героя с учётом улучшений. */
export function computeMaxHp(p: PlayerProgress): number {
  return BASE_HP + healthBonus(p.healthLevel ?? 0);
}

/** Итоговый множитель урона героя с учётом улучшений. */
export function computeDamageMult(p: PlayerProgress): number {
  return 1 + powerBonus(p.powerLevel ?? 0);
}
