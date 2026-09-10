import { useEffect, useRef, useState } from "react";
import { ProgressMap } from "./components/ProgressMap";
import { BattleScreen } from "./components/BattleScreen";
import { Shop } from "./components/Shop";
import { Profile } from "./components/Profile";
import { getLevel, nextLevelId, ALL_LEVELS, type Level } from "./lib/gameData";
import {
  getSkin,
  computeMaxHp,
  computeDamageMult,
  upgradeCost,
  MAX_UPGRADE,
} from "./lib/shopData";
import { AnimatePresence, motion } from "motion/react";
import {
  initSDK,
  gameReady,
  gameplayStart,
  gameplayStop,
  loadProgress,
  saveProgress,
  getLanguage,
  onPause,
  showFullscreenAd,
  showStickyBanner,
  hideStickyBanner,
  type PlayerProgress,
} from "./lib/yandexSDK";

type Screen = "loading" | "map" | "battle" | "shop" | "profile";

export default function App() {
  const [screen, setScreen] = useState<Screen>("loading");
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [activeLevel, setActiveLevel] = useState<Level | null>(null);
  const [battlePaused, setBattlePaused] = useState(false);
  const [lang, setLang] = useState("ru");

  // Простой звуковой движок (WebAudio). Ставится на паузу при потере фокуса/рекламе.
  const audioCtxRef = useRef<AudioContext | null>(null);

  const ensureAudio = () => {
    if (!audioCtxRef.current) {
      try {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch {
        /* аудио недоступно */
      }
    }
  };
  const suspendAudio = () => audioCtxRef.current?.suspend().catch(() => {});
  const resumeAudio = () => audioCtxRef.current?.resume().catch(() => {});

  // Инициализация SDK + загрузка прогресса.
  useEffect(() => {
    (async () => {
      await initSDK();
      setLang(getLanguage());
      const p = await loadProgress();
      setProgress(p);
      setScreen("map");
      gameReady(); // сигнал Game Ready
    })();
  }, []);

  // Системные события паузы Яндекс SDK (реклама, сворачивание) — глушим звук и бой (1.3, 1.19.4).
  useEffect(() => {
    const off = onPause((paused) => {
      if (paused) {
        suspendAudio();
        setBattlePaused(true);
      } else {
        resumeAudio();
        setBattlePaused(false);
      }
    });
    return off;
  }, []);

  // Sticky-баннер показываем только вне боя (карта/магазин/профиль), в бою скрываем.
  useEffect(() => {
    if (screen === "battle" || screen === "loading") {
      hideStickyBanner();
    } else {
      showStickyBanner();
    }
  }, [screen]);

  // Отключение системного контекстного меню (правый клик).
  useEffect(() => {
    const block = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", block);
    return () => document.removeEventListener("contextmenu", block);
  }, []);

  // Пауза звука/боя при потере фокуса вкладки.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        suspendAudio();
        setBattlePaused(true);
      } else {
        resumeAudio();
        setBattlePaused(false);
      }
    };
    window.addEventListener("blur", () => setBattlePaused(true));
    window.addEventListener("focus", () => setBattlePaused(false));
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Сохранение прогресса при изменениях.
  useEffect(() => {
    if (progress) saveProgress(progress);
  }, [progress]);

  const startLevel = (level: Level) => {
    ensureAudio();
    resumeAudio();
    setActiveLevel(level);
    setBattlePaused(false);
    setScreen("battle");
    gameplayStart();
  };

  const handleWin = (reward: number, _goNext: boolean) => {
    // Сохраняем прогресс если есть данные, но переход на карту происходит всегда.
    if (activeLevel && progress) {
      const nxt = nextLevelId(activeLevel.id);
      setProgress((prev) => {
        if (!prev) return prev;
        const unlocked = new Set(prev.unlockedLevels);
        unlocked.add(activeLevel.id);
        if (nxt) unlocked.add(nxt);
        return {
          ...prev,
          coins: prev.coins + reward,
          crystals: prev.crystals + (activeLevel.crystals ?? 0),
          unlockedLevels: Array.from(unlocked),
        };
      });
    }
    gameplayStop();
    setActiveLevel(null);
    setScreen("map");
    // Межстраничная реклама между уровнями (1.12). Звук/бой ставятся на паузу внутри SDK.
    showFullscreenAd();
  };

  // Запуск с последнего открытого, ещё не пройденного уровня («НАЧАТЬ ПУТЬ»).
  const startJourney = () => {
    // Находим последний открытый уровень (граница прогресса).
    const frontier =
      ALL_LEVELS.find(
        (l) =>
          progress.unlockedLevels.includes(l.id) &&
          !progress.unlockedLevels.includes(nextLevelId(l.id) || "none")
      ) || ALL_LEVELS.find((l) => progress.unlockedLevels.includes(l.id));
    if (frontier) startLevel(frontier);
  };

  const exitBattle = () => {
    gameplayStop();
    setScreen("map");
    setActiveLevel(null);
  };

  // Покупка улучшения (за монеты).
  const buyUpgrade = (kind: "power" | "health") => {
    setProgress((prev) => {
      if (!prev) return prev;
      const level = kind === "power" ? prev.powerLevel : prev.healthLevel;
      if (level >= MAX_UPGRADE) return prev;
      const cost = upgradeCost(level);
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        powerLevel: kind === "power" ? prev.powerLevel + 1 : prev.powerLevel,
        healthLevel: kind === "health" ? prev.healthLevel + 1 : prev.healthLevel,
      };
    });
  };

  // Покупка скина (за алмазы) — сразу надевается.
  const buySkin = (id: string) => {
    setProgress((prev) => {
      if (!prev || prev.ownedSkins.includes(id)) return prev;
      const skin = getSkin(id);
      if (prev.crystals < skin.cost) return prev;
      return {
        ...prev,
        crystals: prev.crystals - skin.cost,
        ownedSkins: [...prev.ownedSkins, id],
        activeSkin: id,
      };
    });
  };

  // Надеть уже купленный скин.
  const equipSkin = (id: string) => {
    setProgress((prev) => (prev && prev.ownedSkins.includes(id) ? { ...prev, activeSkin: id } : prev));
  };

  // Переименование игрока (профиль).
  const renamePlayer = (name: string) => {
    setProgress((prev) => (prev ? { ...prev, name } : prev));
  };

  if (screen === "loading" || !progress) {
    return (
      <div className="w-full h-full flex items-center justify-center" style={{ background: "#0a0720" }}>
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
        >
          <div className="text-[#7dff6b] font-black tracking-widest text-3xl mb-3" style={{ textShadow: "0 0 16px #7dff6b" }}>
            ТУН САХУР
          </div>
          <div className="text-white/60 uppercase tracking-widest text-sm animate-pulse">Загрузка...</div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-hidden bg-[#0a0720]" data-lang={lang}>
      <AnimatePresence mode="wait">
        {screen === "map" && (
          <motion.div
            key="map"
            className="w-full h-full absolute inset-0"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.4 }}
          >
            <ProgressMap
              unlocked={progress.unlockedLevels}
              coins={progress.coins}
              crystals={progress.crystals}
              onSelectLevel={startLevel}
              onStart={startJourney}
              onShop={() => setScreen("shop")}
              onProfile={() => setScreen("profile")}
            />
          </motion.div>
        )}

        {screen === "profile" && (
          <motion.div
            key="profile"
            className="w-full h-full absolute inset-0"
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ duration: 0.4, type: "spring", bounce: 0.15 }}
          >
            <Profile
              progress={progress}
              onClose={() => setScreen("map")}
              onEquipSkin={equipSkin}
              onRename={renamePlayer}
            />
          </motion.div>
        )}

        {screen === "shop" && (
          <motion.div
            key="shop"
            className="w-full h-full absolute inset-0"
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ duration: 0.4, type: "spring", bounce: 0.15 }}
          >
            <Shop
              progress={progress}
              onClose={() => setScreen("map")}
              onUpgrade={buyUpgrade}
              onBuySkin={buySkin}
              onEquipSkin={equipSkin}
            />
          </motion.div>
        )}

        {screen === "battle" && activeLevel && (
          <motion.div
            key={`battle-${activeLevel.id}`}
            className="w-full h-full absolute inset-0"
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.5, type: "spring", bounce: 0.2 }}
          >
            <BattleScreen
              level={activeLevel}
              paused={battlePaused}
              hasNext={!!nextLevelId(activeLevel.id)}
              onWin={handleWin}
              onExit={exitBattle}
              playerMaxHp={computeMaxHp(progress)}
              damageMult={computeDamageMult(progress)}
              skin={getSkin(progress.activeSkin).scheme}
              model={getSkin(progress.activeSkin).model}
              specialAttack={getSkin(progress.activeSkin).special}
              playerName={progress.name}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
