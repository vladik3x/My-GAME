/** Профиль игрока: имя, ранг, характеристики и выбор скина. */
import { useState } from "react";
import { motion } from "motion/react";
import { X, Coins, Gem, Sword, Heart, Check, Pencil, Trophy, Star } from "lucide-react";
import { TungSahur } from "./TungSahur";
import type { PlayerProgress } from "../lib/yandexSDK";
import { SKINS, computeMaxHp, computeDamageMult } from "../lib/shopData";
import { ALL_LEVELS } from "../lib/gameData";

type Props = {
  progress: PlayerProgress;
  onClose: () => void;
  onEquipSkin: (id: string) => void;
  onRename: (name: string) => void;
};

// Ранги воина по числу пройденных боёв — своя «карьерная лестница».
const RANKS = [
  { min: 0, name: "Новобранец", color: "#94a3b8" },
  { min: 1, name: "Боец улиц", color: "#7dff6b" },
  { min: 2, name: "Охотник", color: "#67e8f9" },
  { min: 3, name: "Клинок", color: "#38bdf8" },
  { min: 4, name: "Мастер катаны", color: "#a855f7" },
  { min: 6, name: "Гроза Скибиди", color: "#f472b6" },
  { min: 7, name: "Легенда", color: "#fbbf24" },
];

function rankFor(cleared: number) {
  return [...RANKS].reverse().find((r) => cleared >= r.min) ?? RANKS[0];
}

export function Profile({ progress, onClose, onEquipSkin, onRename }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(progress.name ?? "Воин");

  // «Пройдено» = число открытых боевых уровней минус текущий рубеж (грубая оценка).
  const battleLevels = ALL_LEVELS.filter((l) => l.kind !== "pvp");
  const clearedCount = battleLevels.filter((l) => progress.unlockedLevels.includes(l.id)).length;
  const totalCount = battleLevels.length;
  const rank = rankFor(clearedCount);
  const activeSkin = SKINS.find((s) => s.id === progress.activeSkin) ?? SKINS[0];

  const commitName = () => {
    const clean = draft.trim().slice(0, 16) || "Воин";
    onRename(clean);
    setDraft(clean);
    setEditing(false);
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden flex flex-col"
      style={{
        background:
          "radial-gradient(circle at 50% 0%, #1d5c7e 0%, transparent 50%), linear-gradient(180deg,#07101a 0%,#0a1a2e 55%,#06040c 100%)",
      }}
    >
      {/* хедер */}
      <div className="shrink-0 flex items-center justify-between gap-3 p-4 z-20">
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10 border-2 border-white/20 text-white backdrop-blur-sm"
            aria-label="Закрыть"
          >
            <X size={20} />
          </motion.button>
          <span className="text-white font-black tracking-widest text-xl" style={{ textShadow: "0 0 16px #38bdf8" }}>
            ПРОФИЛЬ
          </span>
        </div>
        <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-md">
          <span className="flex items-center gap-1.5 text-yellow-300 px-2 py-0.5 rounded-full bg-yellow-400/10" style={{ textShadow: "0 0 10px rgba(253,224,71,0.6)" }}>
            <Coins size={16} />
            <span className="font-black tabular-nums">{progress.coins}</span>
          </span>
          <span className="flex items-center gap-1.5 text-cyan-300 px-2 py-0.5 rounded-full bg-cyan-400/10" style={{ textShadow: "0 0 10px rgba(103,232,249,0.6)" }}>
            <Gem size={16} />
            <span className="font-black tabular-nums">{progress.crystals}</span>
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6 z-10">
        <div className="max-w-md mx-auto flex flex-col gap-4">
          {/* карточка героя */}
          <div
            className="rounded-3xl border-2 p-4 flex items-center gap-4"
            style={{
              borderColor: `${activeSkin.scheme.glow}66`,
              background: `radial-gradient(circle at 30% 20%, ${activeSkin.scheme.glow}22, transparent 60%), rgba(255,255,255,0.04)`,
              boxShadow: `0 0 26px ${activeSkin.scheme.glow}33`,
            }}
          >
            <div className="w-24 h-28 flex items-end justify-center shrink-0">
              <TungSahur className="w-20" skin={activeSkin.scheme} model={activeSkin.model} />
            </div>
            <div className="flex-1 min-w-0">
              {/* имя */}
              {editing ? (
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    value={draft}
                    maxLength={16}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && commitName()}
                    className="min-w-0 flex-1 bg-black/40 border border-white/25 rounded-lg px-2 py-1 text-white font-bold outline-none focus:border-cyan-400"
                  />
                  <button onClick={commitName} className="px-3 py-1 rounded-lg bg-cyan-500 text-black font-bold text-sm">OK</button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-white font-black text-xl truncate" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>
                    {progress.name ?? "Воин"}
                  </span>
                  <button onClick={() => { setDraft(progress.name ?? "Воин"); setEditing(true); }} className="text-white/50 hover:text-white shrink-0" aria-label="Изменить имя">
                    <Pencil size={15} />
                  </button>
                </div>
              )}
              {/* ранг */}
              <div className="flex items-center gap-1.5 mt-1">
                <Trophy size={14} style={{ color: rank.color }} />
                <span className="font-bold text-sm" style={{ color: rank.color, textShadow: `0 0 8px ${rank.color}77` }}>
                  {rank.name}
                </span>
              </div>
              {/* прогресс кампании */}
            </div>
          </div>

          {/* характеристики */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#4ade8022", border: "1px solid #4ade80", color: "#4ade80" }}>
                <Heart size={20} />
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-white/50">Здоровье</div>
                <div className="font-black text-xl text-green-400">{computeMaxHp(progress)}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#fb923c22", border: "1px solid #fb923c", color: "#fb923c" }}>
                <Sword size={20} />
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-white/50">Урон</div>
                <div className="font-black text-xl text-orange-400">×{computeDamageMult(progress).toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* выбор скина */}
          <div className="flex items-center gap-2 mt-1">
            <Star size={16} className="text-cyan-300" />
            <span className="text-white font-bold uppercase tracking-wider text-sm">Облик героя</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {SKINS.filter((skin) => ["neon", "brevno", "lionrabbit", "pigeon", "crocplane"].includes(skin.id) && progress.ownedSkins.includes(skin.id)).map((skin) => {
              const active = progress.activeSkin === skin.id;
              return (
                <motion.button
                  key={skin.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onEquipSkin(skin.id)}
                  className="rounded-2xl border-2 p-2 flex flex-col items-center gap-1 relative"
                  style={{
                    borderColor: active ? skin.scheme.glow : "rgba(255,255,255,0.12)",
                    background: "rgba(255,255,255,0.04)",
                    boxShadow: active ? `0 0 18px ${skin.scheme.glow}66` : "none",
                  }}
                >
                  <div className="h-20 flex items-end justify-center">
                    <TungSahur className="w-12" skin={skin.scheme} model={skin.model} />
                  </div>
                  <span className="text-white text-[11px] font-bold tracking-wide">{skin.name}</span>
                  {active && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-black" style={{ background: skin.scheme.glow }}>
                      <Check size={13} />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
          <div className="text-center text-white/40 text-xs mt-1">
            Новые облики покупаются в магазине за алмазы.
          </div>
        </div>
      </div>
    </div>
  );
}
