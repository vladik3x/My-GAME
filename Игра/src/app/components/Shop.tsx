/** Магазин: улучшения героя за монеты и покупка скинов за алмазы. */
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Coins, Gem, X, Sword, Heart, ArrowUp, Check, Lock } from "lucide-react";
import type { PlayerProgress } from "../lib/yandexSDK";
import { TungSahur } from "./TungSahur";
import {
  upgradeCost,
  healthBonus,
  powerBonus,
  computeMaxHp,
  computeDamageMult,
  MAX_UPGRADE,
  SKINS,
  type Skin,
} from "../lib/shopData";

type Props = {
  progress: PlayerProgress;
  onClose: () => void;
  onUpgrade: (kind: "power" | "health") => void;
  onBuySkin: (id: string) => void;
  onEquipSkin: (id: string) => void;
};

type Tab = "upgrades" | "skins";

export function Shop({ progress, onClose, onUpgrade, onBuySkin, onEquipSkin }: Props) {
  const [tab, setTab] = useState<Tab>("upgrades");

  return (
    <div
      className="relative w-full h-full overflow-hidden flex flex-col"
      style={{
        background:
          "radial-gradient(circle at 50% 0%, #3b1d6e 0%, transparent 50%), linear-gradient(180deg,#0a0720 0%,#150a30 60%,#06040c 100%)",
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
          <span className="text-white font-black tracking-widest text-xl" style={{ textShadow: "0 0 16px #a855f7" }}>
            МАГАЗИН
          </span>
        </div>
        {/* балансы */}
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

      {/* вкладки */}
      <div className="shrink-0 flex justify-center gap-2 px-4 pb-3 z-20">
        {([
          { id: "upgrades" as const, label: "УЛУЧШЕНИЯ", icon: <Sword size={16} /> },
          { id: "skins" as const, label: "СКИНЫ", icon: <Gem size={16} /> },
        ]).map((t) => (
          <motion.button
            key={t.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-2 px-5 py-2 rounded-xl font-bold uppercase tracking-wider text-sm border-2 transition-all"
            style={{
              background: tab === t.id ? "linear-gradient(180deg,#a855f7,#6d28d9)" : "rgba(255,255,255,0.06)",
              borderColor: tab === t.id ? "#c4b5fd" : "rgba(255,255,255,0.15)",
              color: "#fff",
              boxShadow: tab === t.id ? "0 0 18px rgba(168,85,247,0.5)" : "none",
            }}
          >
            {t.icon}
            {t.label}
          </motion.button>
        ))}
      </div>

      {/* контент */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 z-10">
        <AnimatePresence mode="wait">
          {tab === "upgrades" ? (
            <motion.div
              key="upgrades"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="max-w-md mx-auto flex flex-col gap-4"
            >
              {/* сводка текущих характеристик */}
              <div className="flex justify-center gap-3 text-white/90">
                <div className="flex-1 text-center rounded-xl bg-white/5 border border-white/10 py-2">
                  <div className="text-xs uppercase tracking-wider text-white/50">Здоровье</div>
                  <div className="font-black text-2xl text-green-400">{computeMaxHp(progress)}</div>
                </div>
                <div className="flex-1 text-center rounded-xl bg-white/5 border border-white/10 py-2">
                  <div className="text-xs uppercase tracking-wider text-white/50">Урон</div>
                  <div className="font-black text-2xl text-orange-400">×{computeDamageMult(progress).toFixed(2)}</div>
                </div>
              </div>

              <UpgradeCard
                kind="power"
                title="Сила"
                desc="Увеличивает урон всех атак"
                icon={<Sword size={22} />}
                color="#fb923c"
                level={progress.powerLevel}
                nextBonusText={`+${Math.round(powerBonus(progress.powerLevel + 1) * 100)}% урона`}
                cost={upgradeCost(progress.powerLevel)}
                coins={progress.coins}
                onBuy={() => onUpgrade("power")}
              />
              <UpgradeCard
                kind="health"
                title="Здоровье"
                desc="Увеличивает запас здоровья"
                icon={<Heart size={22} />}
                color="#4ade80"
                level={progress.healthLevel}
                nextBonusText={`+${healthBonus(1)} HP`}
                cost={upgradeCost(progress.healthLevel)}
                coins={progress.coins}
                onBuy={() => onUpgrade("health")}
              />
            </motion.div>
          ) : (
            <motion.div
              key="skins"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-md mx-auto grid grid-cols-2 gap-3"
            >
              {SKINS.filter((skin) => ["brevno", "lionrabbit", "pigeon", "crocplane"].includes(skin.id)).map((skin) => (
                <SkinCard
                  key={skin.id}
                  skin={skin}
                  owned={progress.ownedSkins.includes(skin.id)}
                  active={progress.activeSkin === skin.id}
                  crystals={progress.crystals}
                  onBuy={() => onBuySkin(skin.id)}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SkinCard({
  skin,
  owned,
  active,
  crystals,
  onBuy,
}: {
  skin: Skin;
  owned: boolean;
  active: boolean;
  crystals: number;
  onBuy: () => void;
}) {
  const affordable = crystals >= skin.cost;
  const glow = skin.scheme.glow;
  return (
    <div
      className="rounded-2xl border-2 p-3 flex flex-col items-center gap-2 relative"
      style={{
        borderColor: owned ? glow : "rgba(255,255,255,0.12)",
        background: `radial-gradient(circle at 50% 15%, ${glow}18, transparent 60%), rgba(255,255,255,0.04)`,
        boxShadow: owned ? `0 0 18px ${glow}66` : "none",
      }}
    >
      {owned && (
        <span className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-black z-10" style={{ background: glow }}>
          <Check size={13} />
        </span>
      )}
      <div className="h-24 flex items-end justify-center">
        <TungSahur className="w-14" skin={skin.scheme} model={skin.model} />
      </div>
      <div className="text-white font-bold tracking-wide text-sm">{skin.name}</div>
      <div className="text-white/50 text-[11px] text-center leading-tight min-h-[28px]">{skin.desc}</div>

      {owned ? (
        <div />
      ) : (
        <motion.button
          whileTap={affordable ? { scale: 0.95 } : {}}
          onClick={() => affordable && onBuy()}
          disabled={!affordable}
          className="w-full py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 border-2 disabled:opacity-40"
          style={{
            background: affordable ? "linear-gradient(180deg,#22d3ee,#0891b2)" : "rgba(255,255,255,0.05)",
            borderColor: affordable ? "#a5f3fc" : "rgba(255,255,255,0.15)",
            color: affordable ? "#06202a" : "#fff",
          }}
        >
          {affordable ? <Gem size={15} /> : <Lock size={14} />}
          {skin.cost === 0 ? "Бесплатно" : skin.cost}
        </motion.button>
      )}
    </div>
  );
}

function UpgradeCard({
  title,
  desc,
  icon,
  color,
  level,
  nextBonusText,
  cost,
  coins,
  onBuy,
}: {
  kind: "power" | "health";
  title: string;
  desc: string;
  icon: React.ReactNode;
  color: string;
  level: number;
  nextBonusText: string;
  cost: number;
  coins: number;
  onBuy: () => void;
}) {
  const maxed = level >= MAX_UPGRADE;
  const affordable = coins >= cost;
  return (
    <div className="rounded-2xl border-2 border-white/12 bg-white/5 p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}22`, border: `1px solid ${color}`, color }}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-white font-bold tracking-wide">{title}</div>
          <div className="text-white/50 text-xs">{desc}</div>
        </div>
      </div>
      {/* индикатор уровней */}
      <div className="flex gap-1">
        {Array.from({ length: MAX_UPGRADE }, (_, i) => (
          <div
            key={i}
            className="flex-1 h-2 rounded-full"
            style={{ background: i < level ? color : "rgba(255,255,255,0.12)", boxShadow: i < level ? `0 0 8px ${color}` : "none" }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs text-white/60">
          Ур. <span className="font-black text-white">{level}</span>/{MAX_UPGRADE}
          {!maxed && <span className="ml-2" style={{ color }}>{nextBonusText}</span>}
        </div>
        {maxed ? (
          <div className="px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider bg-white/10 text-white/60">МАКС</div>
        ) : (
          <motion.button
            whileTap={affordable ? { scale: 0.95 } : {}}
            onClick={() => affordable && onBuy()}
            disabled={!affordable}
            className="px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1.5 border-2 disabled:opacity-40"
            style={{
              background: affordable ? `linear-gradient(180deg,${color},${color}99)` : "rgba(255,255,255,0.05)",
              borderColor: affordable ? "#ffffff55" : "rgba(255,255,255,0.15)",
              color: affordable ? "#1a1a1a" : "#fff",
            }}
          >
            <ArrowUp size={15} />
            <Coins size={15} />
            {cost}
          </motion.button>
        )}
      </div>
    </div>
  );
}
