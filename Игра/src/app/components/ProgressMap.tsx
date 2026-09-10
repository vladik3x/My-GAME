/** Карта прогресса — единый акт со всеми уровнями. */
import { ALL_LEVELS, type Level } from "../lib/gameData";
import { SkibidiEnemy } from "./SkibidiEnemy";
import { useState, useEffect } from "react";
import { Lock, Coins, Gem, Trees, Mountain, Flame, Snowflake, Droplet, Skull, Zap, Swords, ShoppingBag, User } from "lucide-react";
import { motion } from "motion/react";

// Тематические стили иконок уровней: свой неон и глиф на каждый.
const LEVEL_THEMES = [
  { c1: "#7dff6b", c2: "#22c55e", glow: "125,255,107", Icon: Trees },
  { c1: "#67e8f9", c2: "#0ea5e9", glow: "103,232,249", Icon: Snowflake },
  { c1: "#ff6b6b", c2: "#e11d48", glow: "255,107,107", Icon: Flame },
  { c1: "#a855f7", c2: "#7c3aed", glow: "168,85,247", Icon: Zap },
  { c1: "#38bdf8", c2: "#2563eb", glow: "56,189,248", Icon: Droplet },
  { c1: "#fbbf24", c2: "#f59e0b", glow: "251,191,36", Icon: Mountain },
  { c1: "#f472b6", c2: "#db2777", glow: "244,114,182", Icon: Swords },
  { c1: "#c084fc", c2: "#9333ea", glow: "192,132,252", Icon: Skull },
] as const;
const HEX_CLIP = "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)";

// Десктопная раскладка: широкая горизонтальная «змейка» слева направо.
const DESKTOP_POS: Record<string, { x: number; y: number }> = {
  "act1-2": { x: 9, y: 58 },
  "act1-3": { x: 23, y: 40 },
  "act1-4": { x: 37, y: 62 },
  "act1-5": { x: 51, y: 40 },
  "act2-1": { x: 65, y: 62 },
  "act2-2": { x: 79, y: 40 },
  "act2-boss": { x: 92, y: 30 },
};

type Props = {
  unlocked: string[];
  coins: number;
  crystals: number;
  onSelectLevel: (level: Level) => void;
  onStart: () => void;
  onShop: () => void;
  onProfile: () => void;
};

export function ProgressMap({ unlocked, coins, crystals, onSelectLevel, onStart, onShop, onProfile }: Props) {
  // Показываем все уровни кроме PVP-зоны.
  const levels = ALL_LEVELS.filter((l) => l.kind !== "pvp");

  const isUnlocked = (id: string) => unlocked.includes(id);

  // Отслеживаем ширину экрана: на телефоне змейка узкая, на десктопе широкая.
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.matchMedia("(min-width: 640px)").matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const onChange = () => setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Позиция уровня: десктоп — широкая горизонтальная раскладка, телефон — узкая вертикальная змейка (сжата к центру).
  const posOf = (l: Level) => {
    if (isDesktop) return DESKTOP_POS[l.id] ?? { x: l.x, y: l.y };
    return { x: 50 + (l.x - 50) * 0.52 + 7, y: l.y };
  };

  // Плавная кривая через точки уровней (сглаживание Catmull-Rom → Bézier).
  const smoothPath = (() => {
    const p = levels.map((l) => { const q = posOf(l); return [q.x, q.y] as const; });
    if (p.length < 2) return "";
    let d = `M ${p[0][0]},${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i];
      const p1 = p[i];
      const p2 = p[i + 1];
      const p3 = p[i + 2] || p2;
      const t = 0.18; // натяжение
      const c1x = p1[0] + (p2[0] - p0[0]) * t;
      const c1y = p1[1] + (p2[1] - p0[1]) * t;
      const c2x = p2[0] - (p3[0] - p1[0]) * t;
      const c2y = p2[1] - (p3[1] - p1[1]) * t;
      d += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
    }
    return d;
  })();

  // Детерминированные «звёзды» на заднем плане.
  const stars = Array.from({ length: 46 }, (_, i) => ({
    id: i,
    left: (i * 37.7) % 100,
    top: (i * 53.3) % 62,
    size: 0.6 + ((i * 7) % 5) * 0.4,
    delay: (i % 10) * 0.4,
    dur: 2.5 + (i % 5),
  }));

  // Дрейфующие светлячки-споры в нижней «пещере».
  const fireflies = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    left: 6 + ((i * 41) % 88),
    top: 55 + ((i * 23) % 42),
    delay: (i % 7) * 0.9,
    dur: 6 + (i % 5),
    hue: i % 2 === 0 ? "rgba(125,255,107,0.9)" : "rgba(103,232,249,0.85)",
  }));

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
        style={{
          background: "radial-gradient(circle at 50% 8%, #6a34b8 0%, transparent 42%), radial-gradient(circle at 80% 85%, #1d5c4a 0%, transparent 40%), linear-gradient(180deg, #0b041a 0%, #220b4a 32%, #141026 62%, #0a1512 82%, #06040c 100%)",
        }}
    >
      {/* CSS-анимации: дешевле framer-motion для множества частиц */}
      <style>{`
        @keyframes pm-twinkle { 0%,100%{opacity:.12} 50%{opacity:.88} }
        @keyframes pm-fly { 0%,100%{transform:translate(0,0);opacity:0} 20%{opacity:1} 80%{opacity:.8} 50%{transform:translate(6px,-18px)} }
        @keyframes pm-nebula { 0%,100%{opacity:.6;transform:scale(1)} 50%{opacity:.88;transform:scale(1.12)} }
        @keyframes pm-fog { 0%,100%{opacity:.48} 50%{opacity:.82} }
      `}</style>

      {/* Звёздное небо — CSS вместо 46 motion.span */}
      <div className="absolute inset-0 pointer-events-none z-0" aria-hidden="true">
        {stars.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full bg-white"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              animation: `pm-twinkle ${s.dur}s ${s.delay}s ease-in-out infinite`,
              willChange: "opacity",
            }}
          />
        ))}
      </div>

      {/* Дальние туманности — статичные, без JS-анимации */}
      <div
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl pointer-events-none"
        style={{ background: "rgba(168,85,247,0.18)", animation: "pm-nebula 9s ease-in-out infinite", willChange: "opacity,transform" }}
      />
      <div
        className="absolute -bottom-32 -right-20 w-[28rem] h-[28rem] rounded-full blur-3xl pointer-events-none"
        style={{ background: "rgba(80,150,255,0.12)", animation: "pm-nebula 11s 2s ease-in-out infinite", willChange: "opacity,transform" }}
      />

      {/* Туман */}
      <div
        className="absolute bottom-0 inset-x-0 h-1/3 blur-2xl pointer-events-none z-0"
        style={{ background: "linear-gradient(0deg, rgba(29,92,74,0.35), transparent)", animation: "pm-fog 7s ease-in-out infinite", willChange: "opacity" }}
      />

      {/* Дрейфующие светлячки — CSS вместо 14 motion.span */}
      <div className="absolute inset-0 pointer-events-none z-0" aria-hidden="true">
        {fireflies.map((f) => (
          <span
            key={f.id}
            className="absolute rounded-full"
            style={{
              left: `${f.left}%`,
              top: `${f.top}%`,
              width: 3,
              height: 3,
              background: f.hue,
              boxShadow: `0 0 8px ${f.hue}`,
              filter: "blur(1px)",
              animation: `pm-fly ${f.dur}s ${f.delay}s ease-in-out infinite`,
              willChange: "transform,opacity",
            }}
          />
        ))}
      </div>


      {/* кнопка профиля — верхний левый угол */}
      <motion.button
        onClick={onProfile}
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="absolute top-4 left-4 z-40 flex items-center gap-1.5 bg-black/40 border border-cyan-400/40 rounded-full pl-2 pr-3 py-1.5 backdrop-blur-md text-cyan-200"
        style={{ textShadow: "0 0 10px rgba(103,232,249,0.7)" }}
        aria-label="Профиль"
      >
        <span className="w-6 h-6 rounded-full bg-cyan-500/25 flex items-center justify-center">
          <User size={15} />
        </span>
        <span className="font-bold uppercase tracking-wider text-xs hidden sm:inline">Профиль</span>
      </motion.button>

      {/* счётчик валют по центру сверху */}
      <motion.div
        className="absolute top-4 inset-x-0 flex justify-center z-30 pointer-events-none"
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-md shadow-lg pointer-events-auto">
          <motion.span
            key={`coins-${coins}`}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1.5 text-yellow-300 px-3 py-1 rounded-full bg-yellow-400/10"
            style={{ textShadow: "0 0 10px rgba(253,224,71,0.6)" }}
          >
            <Coins size={16} />
            <span className="font-black tabular-nums">{coins}</span>
          </motion.span>
          <span className="w-px h-5 bg-white/15" />
          <motion.span
            key={`crystals-${crystals}`}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1.5 text-cyan-300 px-3 py-1 rounded-full bg-cyan-400/10"
            style={{ textShadow: "0 0 10px rgba(103,232,249,0.6)" }}
          >
            <Gem size={16} />
            <span className="font-black tabular-nums">{crystals}</span>
          </motion.span>
          <span className="w-px h-5 bg-white/15" />
          {/* кнопка магазина */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onShop}
            className="flex items-center gap-1.5 text-purple-200 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40"
            style={{ textShadow: "0 0 10px rgba(168,85,247,0.7)" }}
            aria-label="Магазин"
          >
            <ShoppingBag size={16} />
            <span className="font-bold uppercase tracking-wider text-xs hidden sm:inline">Магазин</span>
          </motion.button>
        </div>
      </motion.div>

      {/* SVG-маршрут — светящиеся потоки магической энергии */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full z-0">
        <defs>
          <linearGradient id="energyStream" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7dff6b" />
            <stop offset="50%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        {/* Широкое мягкое сияние-аура под потоком */}
        <path
          d={smoothPath}
          fill="none"
          stroke="url(#energyStream)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.15"
          style={{ filter: "blur(2px)" }}
        />
        {/* Основной энергетический поток (рисуется при загрузке) */}
        <motion.path
          d={smoothPath}
          fill="none"
          stroke="url(#energyStream)"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.85"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, ease: "easeInOut" }}
          style={{ filter: "drop-shadow(0 0 2px #7dff6b)" }}
        />
        {/* Текущие искры энергии вдоль потока */}
        <motion.path
          d={smoothPath}
          fill="none"
          stroke="#ffffff"
          strokeWidth="0.55"
          strokeLinecap="round"
          strokeDasharray="0.4 7"
          opacity="0.9"
          animate={{ strokeDashoffset: [0, -14.8] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
          style={{ filter: "drop-shadow(0 0 2px #fff)" }}
        />
        {/* Более медленный встречный слой — эффект живого потока */}
        <motion.path
          d={smoothPath}
          fill="none"
          stroke="#67e8f9"
          strokeWidth="0.4"
          strokeLinecap="round"
          strokeDasharray="0.3 11"
          opacity="0.7"
          animate={{ strokeDashoffset: [0, 22.6] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
        />
      </svg>

      {/* точки уровней */}
      {levels.map((lvl, i) => {
        const unlockedLvl = isUnlocked(lvl.id);
        const isBoss = lvl.kind === "boss";
        const isNextLvl = unlockedLvl && !isUnlocked(levels[i + 1]?.id || "none") && !isBoss;
        const isGman = lvl.id === "act2-boss";

        return (
          <motion.button
            key={lvl.id}
            onClick={() => unlockedLvl && onSelectLevel(lvl)}
            disabled={!unlockedLvl}
            initial={{ scale: 0.4, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.12, type: "spring", stiffness: 260, damping: 20 }}
            whileHover={unlockedLvl ? { scale: 1.12, y: -3 } : {}}
            whileTap={unlockedLvl ? { scale: 0.92 } : {}}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 disabled:cursor-not-allowed group"
            style={{ left: `${posOf(lvl).x}%`, top: `${posOf(lvl).y}%` }}
          >
            {isGman ? (
              <motion.div
                className="w-20 h-20 sm:w-24 sm:h-24 relative"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="absolute inset-0 bg-red-500/20 rounded-full blur-xl animate-pulse" />
                <SkibidiEnemy type="boss" weapon={false} className="w-full h-full relative z-10" />
              </motion.div>
            ) : (() => {
              const theme = LEVEL_THEMES[i % LEVEL_THEMES.length];
              const ThemeIcon = theme.Icon;
              return (
              <div className="relative w-14 h-14 sm:w-16 sm:h-16">
                {/* Базовый гранёный ободок-подложка */}
                <div
                  className="absolute -inset-1 pointer-events-none"
                  style={{ clipPath: HEX_CLIP, background: "rgba(255,255,255,0.14)" }}
                />
                {/* Внешнее вращающееся гранёное кольцо (только у разблокированных) */}
                {unlockedLvl && (
                  <motion.div
                    className="absolute -inset-1 pointer-events-none"
                    style={{
                      clipPath: HEX_CLIP,
                      background: `conic-gradient(from 0deg, ${theme.c1}, transparent 30%, ${theme.c2} 55%, transparent 80%, ${theme.c1})`,
                      opacity: 0.9,
                    }}
                    animate={{ rotate: isNextLvl ? 360 : 0 }}
                    transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                  />
                )}

                {/* Пульсирующая аура активного уровня */}
                {isNextLvl && (
                  <motion.div
                    className="absolute -inset-2 pointer-events-none"
                    style={{ clipPath: HEX_CLIP, background: `rgba(${theme.glow},0.5)`, filter: "blur(6px)" }}
                    animate={{ opacity: [0.4, 0.9, 0.4], scale: [0.92, 1.05, 0.92] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}

                {/* Гранёное тело медальона */}
                <motion.div
                  className="absolute inset-0 flex items-center justify-center overflow-hidden"
                  animate={unlockedLvl ? { y: [0, -2, 0] } : {}}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
                  style={{
                    clipPath: HEX_CLIP,
                    background: unlockedLvl
                      ? `radial-gradient(circle at 50% 25%, rgba(${theme.glow},0.35), transparent 60%), linear-gradient(160deg, #1a1030 0%, #0c0718 100%)`
                      : "linear-gradient(160deg, #201f2b 0%, #0f0e16 100%)",
                    boxShadow: unlockedLvl
                      ? `0 0 14px rgba(${theme.glow},0.5), inset 0 0 12px rgba(0,0,0,0.7)`
                      : "inset 0 0 12px rgba(0,0,0,0.8)",
                  }}
                >
                  {/* Грани: диагональные блики */}
                  <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(115deg, rgba(255,255,255,0.14) 0%, transparent 40%, transparent 60%, rgba(255,255,255,0.06) 100%)" }} />

                  {!unlockedLvl ? (
                    <Lock size={17} className="text-white/35 relative z-10" />
                  ) : (
                    <div className="relative z-10 flex flex-col items-center leading-none">
                      <ThemeIcon
                        size={19}
                        strokeWidth={2.4}
                        style={{ color: theme.c1, filter: `drop-shadow(0 0 4px rgba(${theme.glow},0.9))` }}
                      />
                      <span
                        className="text-white font-black text-[11px] sm:text-xs mt-0.5"
                        style={{ textShadow: `0 0 6px rgba(${theme.glow},0.8), 0 1px 2px rgba(0,0,0,0.9)` }}
                      >
                        {i + 1}
                      </span>
                    </div>
                  )}
                </motion.div>
              </div>
              );
            })()}
            {!isGman && (
              <span
                className="text-white/90 whitespace-nowrap px-2 py-0.5 rounded-md font-medium text-[10px] sm:text-xs mt-1 transition-colors group-hover:bg-white/10"
                style={{ textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}
              >
                {`Уровень ${i + 1}`}
              </span>
            )}
          </motion.button>
        );
      })}

      {/* нижние кнопки */}
      <motion.div
        className="absolute bottom-5 inset-x-0 flex flex-col items-center gap-4 z-20 px-4"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
      >
        <motion.button
          onClick={onStart}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="px-14 py-3.5 rounded-2xl text-white tracking-[0.2em] font-black uppercase text-sm sm:text-base relative overflow-hidden group"
          style={{
            background: "linear-gradient(180deg,#4ade80,#16a34a)",
            boxShadow: "0 0 25px #22c55e, inset 0 2px 4px rgba(255,255,255,0.4)",
            border: "2px solid #86efac",
          }}
        >
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform" />
          <span className="relative z-10">НАЧАТЬ ПУТЬ</span>
        </motion.button>
      </motion.div>
    </div>
  );
}
