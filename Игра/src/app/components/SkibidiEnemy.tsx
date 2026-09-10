/** Спрайты врагов — Скибиди-туалеты разных типов + боссы. */
import type { EnemyType, LevelTheme } from "../lib/gameData";
import { SkibidiToilet } from "./SkibidiToilet";
import { motion } from "motion/react";

type Props = {
  type: EnemyType;
  className?: string;
  attacking?: boolean;
  hurt?: boolean;
  /** Показывать ли оружие (вантуз) у туалета. */
  weapon?: boolean;
  /** Тематическое оформление врага под иконку уровня. */
  theme?: LevelTheme;
};

/** Конфигурация тем: тонировка порцелана, свечение глаз, аура и вид частиц. */
type ThemeCfg = {
  tint: string;
  glow: string;
  aura: string;
  /** Направление частиц: "up" — восходят, "down" — падают. */
  dir: "up" | "down";
  /** Отрисовка одной частицы. */
  particle: (key: number) => React.ReactNode;
};

const THEMES: Record<LevelTheme, ThemeCfg> = {
  forest: {
    tint: "sepia(0.5) hue-rotate(55deg) saturate(1.7) brightness(0.95)",
    glow: "#7dff6b",
    aura: "rgba(125,255,107,0.55)",
    dir: "down",
    // падающие листья
    particle: (k) => (
      <div key={k} className="w-2.5 h-2.5 rounded-[60%_0_60%_0]" style={{ background: k % 2 ? "#3bc04f" : "#8bd45a" }} />
    ),
  },
  frost: {
    tint: "hue-rotate(165deg) saturate(1.4) brightness(1.15)",
    glow: "#8ff0ff",
    aura: "rgba(120,220,255,0.6)",
    dir: "down",
    // падающие снежинки
    particle: (k) => (
      <div className="text-cyan-100" key={k} style={{ fontSize: 12, textShadow: "0 0 6px #8ff0ff" }}>❄</div>
    ),
  },
  flame: {
    tint: "sepia(0.6) hue-rotate(-25deg) saturate(2)",
    glow: "#ff7a1a",
    aura: "rgba(255,120,30,0.6)",
    dir: "up",
    // восходящие угольки
    particle: (k) => (
      <div key={k} className="w-2 h-2 rounded-full" style={{ background: k % 2 ? "#ff4d00" : "#ffb020", boxShadow: "0 0 8px #ff6a00" }} />
    ),
  },
  storm: {
    tint: "hue-rotate(255deg) saturate(1.6) brightness(1.05)",
    glow: "#c77dff",
    aura: "rgba(168,85,247,0.6)",
    dir: "up",
    // мерцающие искры-молнии
    particle: (k) => (
      <div key={k} className="w-0 h-0" style={{ borderLeft: "3px solid transparent", borderRight: "3px solid transparent", borderBottom: "9px solid #d8b4fe", filter: "drop-shadow(0 0 5px #a855f7)" }} />
    ),
  },
  water: {
    tint: "hue-rotate(185deg) saturate(1.5) brightness(1.05)",
    glow: "#38bdf8",
    aura: "rgba(56,189,248,0.6)",
    dir: "up",
    // всплывающие пузыри
    particle: (k) => (
      <div key={k} className="rounded-full border" style={{ width: 8, height: 8, borderColor: "rgba(186,230,253,0.9)", background: "rgba(56,189,248,0.25)" }} />
    ),
  },
  mountain: {
    tint: "sepia(0.55) hue-rotate(-8deg) saturate(1.3) brightness(1.05)",
    glow: "#fbbf24",
    aura: "rgba(251,191,36,0.55)",
    dir: "up",
    // парящая пыль/камешки
    particle: (k) => (
      <div key={k} className="rounded-[40%]" style={{ width: k % 2 ? 5 : 3, height: k % 2 ? 4 : 3, background: k % 2 ? "#a8703a" : "#d9b26a" }} />
    ),
  },
};

/** Слой тематических частиц вокруг врага. */
function ThemeFx({ cfg }: { cfg: ThemeCfg }) {
  const parts = Array.from({ length: 12 }, (_, i) => i);
  return (
    <div className="absolute inset-0 -z-0 pointer-events-none overflow-visible">
      {/* тематическая аура */}
      <div className="absolute inset-[18%] rounded-full blur-2xl" style={{ background: cfg.aura, opacity: 0.5 }} />
      {parts.map((i) => {
        const left = (i * 37) % 100;
        const startY = cfg.dir === "up" ? 90 : -10;
        const endY = cfg.dir === "up" ? -15 : 105;
        const dur = 2.6 + (i % 5) * 0.7;
        return (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: `${left}%`, top: 0 }}
            initial={{ y: `${startY}%`, opacity: 0, rotate: 0 }}
            animate={{ y: [`${startY}%`, `${endY}%`], opacity: [0, 1, 1, 0], rotate: cfg.dir === "down" ? [0, 180] : [0, 0], x: [0, i % 2 ? 8 : -8, 0] }}
            transition={{ duration: dur, delay: (i % 6) * 0.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {cfg.particle(i)}
          </motion.div>
        );
      })}
    </div>
  );
}

/** Цветовой акцент по типу врага. */
const ACCENTS: Record<EnemyType, string> = {
  normal: "rgba(120,180,255,0.5)",
  fast: "rgba(255,210,80,0.6)",
  flying: "rgba(120,255,220,0.6)",
  skuf: "rgba(120,255,120,0.6)",
  boss: "rgba(255,70,70,0.7)",
};

/** Цвет свечения злых глаз по типу врага. */
const EYE_GLOW: Record<EnemyType, string> = {
  normal: "#ff2b2b",
  fast: "#ffb020",
  flying: "#25f0c8",
  skuf: "#6dff6d",
  boss: "#ff1414",
};

export function SkibidiEnemy({ type, className = "", attacking = false, hurt = false, weapon = true, theme }: Props) {
  const themeCfg = theme ? THEMES[theme] : null;
  const auraColor = themeCfg ? themeCfg.aura : ACCENTS[type];
  const baseStyle: React.CSSProperties = {
    filter: hurt
      ? "drop-shadow(0 0 10px #ff3b3b) brightness(1.7)"
      : `drop-shadow(0 0 14px ${auraColor})`,
    transition: "filter 0.1s, transform 0.15s",
  };

  // "Жирный Скуф" — зелёный качок-босс (нарисован SVG).
  if (type === "skuf") {
    return (
      <svg viewBox="0 0 200 260" className={`${className} ${attacking ? "en-attack" : ""}`} style={baseStyle}>
        <ellipse cx="100" cy="250" rx="70" ry="9" fill="rgba(0,0,0,0.4)" />
        {/* тело */}
        <ellipse cx="100" cy="160" rx="72" ry="80" fill="#3fae4a" stroke="#1f6b28" strokeWidth="5" />
        {/* майка */}
        <path d="M50 150 q50 40 100 0 l0 70 q-50 20 -100 0 Z" fill="#1c1c1c" opacity="0.85" />
        {/* голова */}
        <circle cx="100" cy="66" r="40" fill="#48c255" stroke="#1f6b28" strokeWidth="5" />
        {/* глаза */}
        <circle cx="86" cy="60" r="7" fill="#fff" />
        <circle cx="114" cy="60" r="7" fill="#fff" />
        <circle cx="87" cy="62" r="3.5" fill="#111" />
        <circle cx="115" cy="62" r="3.5" fill="#111" />
        <path d="M82 84 q18 14 36 0" stroke="#0d3d14" strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* руки */}
        <ellipse cx="34" cy="150" rx="20" ry="34" fill="#3fae4a" stroke="#1f6b28" strokeWidth="4" />
        <ellipse cx="166" cy="150" rx="20" ry="34" fill="#3fae4a" stroke="#1f6b28" strokeWidth="4" />
      </svg>
    );
  }

  // Гигантский Скибиди-туалет / Лидер (босс) — максимально страшный.
  if (type === "boss") {
    return (
      <div
        className={`relative ${className} ${attacking ? "en-attack" : ""}`}
        style={{ ...baseStyle, filter: hurt ? baseStyle.filter : "drop-shadow(0 0 34px rgba(255,20,20,0.95))" }}
      >

        {/* тёмные рога-шипы за головой */}
        <svg
          viewBox="0 0 200 200"
          className="absolute -top-[12%] inset-x-0 mx-auto w-2/3 pointer-events-none"
          style={{ filter: "drop-shadow(0 0 6px rgba(255,0,0,0.7))" }}
        >
          <g fill="#1a0505" stroke="#ff2b2b" strokeWidth="3">
            <path d="M60 120 L38 30 L78 100 Z" />
            <path d="M140 120 L162 30 L122 100 Z" />
            <path d="M100 110 L100 12 L120 95 Z" />
            <path d="M100 110 L100 12 L80 95 Z" />
          </g>
        </svg>

        {/* сам монстр — крупный, с самым ярким кроваво-красным свечением */}
        <div className="relative w-full">
          <SkibidiToilet
            glow={EYE_GLOW.boss}
            attacking={attacking}
            weapon={weapon}
            className="w-full"
            style={{ filter: "saturate(1.4) contrast(1.15)" }}
          />
        </div>
      </div>
    );
  }

  // Обычный / быстрый / летающий — SVG-модель скибиди-туалета с тонировкой.
  return (
    <div className={`relative ${className} ${attacking ? "en-attack" : ""} ${type === "flying" ? "en-fly" : ""}`} style={baseStyle}>
      {themeCfg && <ThemeFx cfg={themeCfg} />}
      <SkibidiToilet
        glow={themeCfg ? themeCfg.glow : EYE_GLOW[type]}
        attacking={attacking}
        weapon={weapon}
        className="w-full relative z-10"
        style={{
          filter: themeCfg
            ? themeCfg.tint
            : type === "fast"
              ? "hue-rotate(-25deg) saturate(1.3)"
              : type === "flying"
              ? "hue-rotate(120deg) saturate(1.4)"
              : "none",
        }}
      />
      {type === "flying" && (
        // маленькие "крылья" для летающего
        <div className="absolute inset-x-0 top-1/3 -z-10 flex justify-between px-[-10%]">
          <span className="block w-8 h-3 rounded-full bg-cyan-300/70 blur-[2px] -translate-x-4 en-wing" />
          <span className="block w-8 h-3 rounded-full bg-cyan-300/70 blur-[2px] translate-x-4 en-wing" />
        </div>
      )}
    </div>
  );
}
