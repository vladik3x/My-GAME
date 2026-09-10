/** Боевой экран: дуэль Тун Сахур против волн Скибиди-туалетов. */
import { useEffect, useRef, useState, useCallback, memo } from "react";
import { ATTACKS, type Attack, type Level, type LevelTheme, type EnemyType } from "../lib/gameData";
import type { SkinScheme, CharacterModel, SpecialAttack } from "../lib/shopData";
import { TungSahur } from "./TungSahur";
import { SkibidiEnemy } from "./SkibidiEnemy";
import { useIsTouch } from "../lib/useIsTouch";
import { AbandonedToilet } from "./AbandonedToilet";
import { Swords, ArrowUpToLine, ArrowUp, Sparkles, Send, Pause, Play, Flame, ChevronLeft, ChevronRight, Tornado, Zap, Star, Crosshair, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";

type Props = {
  level: Level;
  paused: boolean; // внешняя пауза (потеря фокуса / реклама)
  hasNext: boolean; // существует ли следующий уровень
  onWin: (reward: number, goNext: boolean) => void;
  onExit: () => void;
  playerMaxHp?: number; // итоговое здоровье героя с учётом улучшений
  damageMult?: number;  // множитель урона героя с учётом улучшений
  skin?: SkinScheme;    // активный скин героя
  model?: CharacterModel; // модель героя (катана / бита)
  specialAttack?: SpecialAttack; // кастомный третий удар скина
  playerName?: string;  // ник игрока из профиля
};

const BASE_PLAYER_MAX_HP = 100;

/** Осколки, на которые «распадается» враг при гибели (детерминированный разлёт). */
const DEATH_SHARDS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 2 ? 0.3 : 0);
  return {
    angle,
    dist: 70 + (i % 5) * 26,
    size: 6 + (i % 4) * 4,
    spin: (i % 2 ? 1 : -1) * (180 + (i % 3) * 140),
    dur: 0.7 + (i % 4) * 0.18,
  };
});

const ATTACK_ICONS: Record<string, React.ReactNode> = {
  bat:      <Swords size={20} />,
  overhead: <ArrowUpToLine size={20} />,
  whirl:    <Tornado size={20} />,
  magic:    <Sparkles size={20} />,
  throw:    <Send size={20} />,
  homerun:  <Zap size={20} />,        // Хоум Ран (Бревно)
  roar:     <Flame size={20} />,      // Львиный Рёв (Черемша)
  trophy:   <Star size={20} />,       // Кубок Чемпиона (Голубь)
  bomb:     <Crosshair size={20} />,  // Авиабомба (Крокодило)
};

// Клавиши для управления с клавиатуры (ПК): по порядку способностей.
const ATTACK_KEYS = ["1", "2", "3", "4"];

/** Тип негативного эффекта, накладываемого ультой врага на героя. */
type UltKind = "freeze" | "root" | "stun" | "burn" | "wave";

type EnemyUlt = {
  name: string;
  kind: UltKind;
  glow: string;
  rgb: string;
  dmg: number;      // мгновенный урон при касте
  duration: number; // длительность статуса, мс
};

/** Уникальная «ульта» врага для каждой темы уровня. */
const ENEMY_ULTS: Record<LevelTheme, EnemyUlt> = {
  forest:   { name: "Хватка Корней",  kind: "root",   glow: "#7dff6b", rgb: "125,255,107", dmg: 6,  duration: 2200 },
  frost:    { name: "Заморозка",       kind: "freeze", glow: "#8ff0ff", rgb: "143,240,255", dmg: 4,  duration: 1900 },
  flame:    { name: "Поджог",          kind: "burn",   glow: "#ff7a1a", rgb: "255,122,26",  dmg: 4,  duration: 2500 },
  storm:    { name: "Разряд",          kind: "stun",   glow: "#c77dff", rgb: "199,125,255", dmg: 12, duration: 1300 },
  water:    { name: "Приливная Волна", kind: "wave",   glow: "#38bdf8", rgb: "56,189,248",  dmg: 10, duration: 400 },
  mountain: { name: "Обвал",           kind: "stun",   glow: "#fbbf24", rgb: "251,191,36",  dmg: 16, duration: 1000 },
};

/** Подпись статуса на бейдже над героем. */
const ULT_LABEL: Record<UltKind, string> = {
  freeze: "ЗАМОРОЗКА",
  root: "КОРНИ",
  stun: "ОГЛУШЕНИЕ",
  burn: "ГОРИТ",
  wave: "ОТБРОШЕН",
};

/** Что блокирует каждый статус: движение / прыжок / атаку. */
const BLOCKS: Record<UltKind, { move: boolean; jump: boolean; attack: boolean }> = {
  freeze: { move: true,  jump: true,  attack: true },
  stun:   { move: true,  jump: true,  attack: true },
  root:   { move: true,  jump: true,  attack: false },
  burn:   { move: false, jump: false, attack: false },
  wave:   { move: false, jump: false, attack: false },
};

/** Цвет свечения статуса на герое. */
const STATUS_GLOW: Record<UltKind, string> = {
  freeze: "#8ff0ff",
  root: "#7dff6b",
  stun: "#c77dff",
  burn: "#ff7a1a",
  wave: "#38bdf8",
};

/** Шанс врага увернуться от удара по типу. */
const DODGE_CHANCE: Record<EnemyType, number> = {
  normal: 0.1,
  fast: 0.28,
  flying: 0.22,
  skuf: 0.12,
  boss: 0.34, // босс постоянно пытается избежать урона
};

/** Шанс проактивного отступления/прыжка врага (в тик ИИ). Босс уходит чаще всех. */
const AVOID_CHANCE: Record<EnemyType, number> = {
  normal: 0.02,
  fast: 0.05,
  flying: 0.045,
  skuf: 0.025,
  boss: 0.08,
};

export function BattleScreen({ level, paused, hasNext, onWin, onExit, playerMaxHp, damageMult = 1, skin, model = "tung", specialAttack, playerName }: Props) {
  const PLAYER_MAX_HP = playerMaxHp ?? BASE_PLAYER_MAX_HP;
  const [playerHp, setPlayerHp] = useState(PLAYER_MAX_HP);
  const [enemyIdx] = useState(0); // всегда один враг на уровень
  const [enemyHp, setEnemyHp] = useState(level.enemies[0].hp);
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({});
  const cooldownsRef = useRef(cooldowns);
  cooldownsRef.current = cooldowns;
  const [attackType, setAttackType] = useState<string | null>(null);
  const playerAttacking = attackType !== null;
  const [playerHurt, setPlayerHurt] = useState(false);
  const [enemyHurt, setEnemyHurt] = useState(false);
  const [enemyAttacking, setEnemyAttacking] = useState(false);
  const [result, setResult] = useState<"none" | "win" | "lose">("none");
  const [selfPaused, setSelfPaused] = useState(false);
  const [floaters, setFloaters] = useState<{ id: number; dmg: number; enemy: boolean; crit: boolean; miss?: boolean; dodge?: boolean }[]>([]);
  const [combo, setCombo] = useState(0);
  const [playerX, setPlayerX] = useState(24); // позиция героя по арене, % ширины
  const [enemyX, setEnemyX] = useState(74); // позиция врага по арене, % ширины
  const [facingRight, setFacingRight] = useState(true); // куда смотрит герой
  const [playerY, setPlayerY] = useState(0); // высота прыжка героя, px
  const [isMoving, setIsMoving] = useState(false); // идёт ли герой (для анимации шага)
  const jumpVelRef = useRef(0); // вертикальная скорость прыжка
  const isJumpingRef = useRef(false); // в прыжке ли герой
  const moveDir = useRef(0); // -1 влево, 1 вправо, 0 стоп (для удержания кнопок)
  const isMovingRef = useRef(false); // избегаем лишнего setState для isMoving
  const playerXRef = useRef(playerX); // актуальная позиция героя для ИИ врага
  playerXRef.current = playerX;
  const playerYRef = useRef(playerY); // высота прыжка героя (для уклонения от атак врага)
  playerYRef.current = playerY;
  const [enemyStrike, setEnemyStrike] = useState<number | null>(null); // X-позиция вспышки удара врага
  const enemyXRef = useRef(enemyX); // актуальная позиция врага для проверки дистанции удара
  enemyXRef.current = enemyX;
  const [enemyY, setEnemyY] = useState(0); // высота прыжка врага, px
  const enemyJumpVel = useRef(0);
  const enemyJumping = useRef(false);
  const retreatUntil = useRef(0); // до какого времени враг отступает
  const lastCloseRef = useRef(Date.now()); // когда враг последний раз был близко к герою (анти-кайт)
  const lungeUntil = useRef(0); // до какого времени враг совершает рывок-сближение
  const enemyStunUntil = useRef(0); // до какого времени враг подброшен «Вихрем» и беспомощен
  const [enemyLaunched, setEnemyLaunched] = useState(false);  // neon: парит в воздухе
  const [enemyShaking, setEnemyShaking] = useState(false);    // bunny: трясётся от рёва
  const [explosionFx, setExplosionFx] = useState<{ x: number } | null>(null); // crocplane: взрыв
  const [teleFx, setTeleFx] = useState<{ from: number; to: number } | null>(null); // вспышки телепорта

  const isTouch = useIsTouch();
  // Узкий экран (телефон/узкое окно): показываем компактные тач-кнопки,
  // даже если сенсор ещё не определился (частый случай в webview Яндекс Игр).
  const [isNarrow, setIsNarrow] = useState(
    typeof window !== "undefined" ? window.matchMedia("(max-width: 640px)").matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  const useMobileControls = isTouch || isNarrow;
  // Границы перемещения по всей ширине поля (в % от ширины).
  const FIELD_MIN = 4;
  const FIELD_MAX = 96;
  const FLOOR_BOTTOM = "29%"; // уровень пола — ноги бойцов стоят на нём
  // Враг смотрит в сторону героя, герой — по направлению движения.
  const enemyFacingRight = playerX > enemyX;
  const currentEnemy = level.enemies[enemyIdx];
  const enemyMaxHp = currentEnemy.hp;
  // Цвет разлетающихся осколков при гибели — под тему уровня (босс — фиолетовый).
  const deathColor = level.theme ? ENEMY_ULTS[level.theme].glow : "#c77dff";
  const isPaused = paused || selfPaused || result !== "none";
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const floaterId = useRef(0);
  // useCallback чтобы не пересоздавать на каждом ре-рендере.
  const addFloater = useCallback((dmg: number, enemy: boolean, crit = false, miss = false, dodge = false) => {
    const id = floaterId.current++;
    setFloaters((f) => [...f, { id, dmg, enemy, crit, miss, dodge }]);
    setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 820);
  }, []);

  // Ульта текущего врага (по теме уровня) и статус-эффект на герое.
  const enemyUlt = level.theme ? ENEMY_ULTS[level.theme] : null;
  const [status, setStatus] = useState<{ kind: UltKind } | null>(null);
  const statusRef = useRef<{ kind: UltKind } | null>(null);
  statusRef.current = status;
  const [enemyUltFx, setEnemyUltFx] = useState<EnemyUlt | null>(null);
  const lastUltRef = useRef(0);   // время, до которого ульта на кулдауне
  const burnRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Цикл атак врага: замахивается, только когда РЯДОМ с героем, и наносит урон
  // лишь если реально задевает его в момент удара (герой может уйти/подпрыгнуть).
  useEffect(() => {
    if (result !== "none") return;
    const MELEE = currentEnemy.type === "boss" ? 22 : 17; // дистанция ближнего боя, %
    const inReach = () =>
      Math.abs(enemyXRef.current - playerXRef.current) <= MELEE && playerYRef.current < 70;
    const interval = setInterval(() => {
      if (isPausedRef.current) return;
      // Подброшен «Вихрем» — не может атаковать.
      if (Date.now() < enemyStunUntil.current) return;
      // Далеко — враг не бьёт (сначала должен догнать героя).
      if (!inReach()) return;
      // Замах.
      setEnemyAttacking(true);
      setTimeout(() => setEnemyAttacking(false), 320);
      // Урон — в момент «касания», через задержку на замах.
      setTimeout(() => {
        if (isPausedRef.current || result !== "none") return;
        // Проверяем ещё раз: герой мог отбежать, телепортироваться или подпрыгнуть.
        if (!inReach()) {
          addFloater(0, false, false, true); // «мимо!»
          return;
        }
        const dmg = currentEnemy.damage + Math.floor(Math.random() * 4);
        setPlayerHurt(true);
        setTimeout(() => setPlayerHurt(false), 150);
        setCombo(0); // получил урон — комбо сбрасывается
        addFloater(dmg, false);
        setPlayerHp((hp) => Math.max(0, hp - dmg));
        // Вспышка удара на месте попадания.
        setEnemyStrike(playerXRef.current);
        setTimeout(() => setEnemyStrike(null), 260);
      }, 190);
    }, Math.max(620, (1800 / currentEnemy.speed) * (1 - (currentEnemy.aggro ?? 0.4) * 0.3)));
    return () => clearInterval(interval);
  }, [enemyIdx, currentEnemy, result]);

  // Детект победы/поражения — надёжно, вне апдейтеров состояния.
  useEffect(() => {
    if (result !== "none") return;
    if (enemyHp <= 0) {
      setResult("win");
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#7dff6b", "#ff5da8", "#fde047"],
      });
    } else if (playerHp <= 0) {
      setResult("lose");
    }
  }, [enemyHp, playerHp, result]);

  // Тик кулдаунов.
  useEffect(() => {
    const t = setInterval(() => {
      setCooldowns((cd) => {
        if (Object.keys(cd).length === 0) return cd;
        const next: Record<string, number> = {};
        for (const k in cd) {
          const v = cd[k] - 100;
          if (v > 0) next[k] = v;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(t);
  }, []);

  const doAttack = useCallback(
    (atk: Attack) => {
      if (isPaused || cooldowns[atk.id]) return;
      // Статус (заморозка/оглушение) может блокировать атаку.
      if (statusRef.current && BLOCKS[statusRef.current.kind].attack) return;
      setCooldowns((cd) => ({ ...cd, [atk.id]: atk.cooldown }));
      // Поворачиваемся лицом к врагу и делаем замах.
      setFacingRight(enemyXRef.current >= playerXRef.current);
      setAttackType(atk.id);
      setTimeout(() => setAttackType(t => t === atk.id ? null : t), atk.duration);

      const dist = Math.abs(playerXRef.current - enemyXRef.current);
      if (dist > atk.range) {
        setCombo(0); // промах сбрасывает комбо
        addFloater(0, true, false, true);
        return;
      }

      // «Вихрь Катаны» бьёт наверняка — обычные удары враг может увернуть.
      if (atk.id !== "whirl" && Math.random() < (DODGE_CHANCE[currentEnemy.type] ?? 0.1)) {
        setCombo(0);
        addFloater(0, true, false, false, true);
        // враг уходит в сторону, а летающие/босс ещё и подпрыгивают
        setEnemyX((e) => {
          const away = e < playerXRef.current ? -11 : 11;
          return Math.max(FIELD_MIN, Math.min(FIELD_MAX, e + away));
        });
        if (currentEnemy.type === "boss" || currentEnemy.type === "flying") enemyJump();
        return;
      }

      // Комбо повышает урон: +8% за каждый удар подряд (макс. +80%).
      setCombo((c) => c + 1);
      const comboMult = 1 + Math.min(combo, 10) * 0.08;
      const crit = Math.random() < 0.15; // 15% шанс крит. удара ×2
      const base = atk.damage + Math.floor(Math.random() * 5);
      const dmg = Math.round(base * comboMult * damageMult * (crit ? 2 : 1));
      setEnemyHurt(true);
      setTimeout(() => setEnemyHurt(false), 150);
      addFloater(dmg, true, crit);
      // Просто наносим урон. Победа определяется отдельным эффектом ниже.
      setEnemyHp((hp) => Math.max(0, hp - dmg));
      if (atk.id === "whirl") {
        enemyJumping.current = false;
        enemyJumpVel.current = 0;

        if (model === "tung" || !model) {
          // ── НЕОН: Вихрь Катаны ── подбрасывает врага в воздух на 2 сек
          setEnemyX((e) => Math.max(FIELD_MIN, Math.min(FIELD_MAX, e + (e < playerXRef.current ? -14 : 14))));
          enemyStunUntil.current = Date.now() + 2000;
          setEnemyLaunched(true);
          setEnemyY(180);
          window.setTimeout(() => { enemyStunUntil.current = 0; setEnemyLaunched(false); setEnemyY(0); }, 2000);

        } else if (model === "brevno") {
          // ── БРЕВНО: Хоум Ран ── враг улетает на другой конец арены (горизонтально)
          const targetX = enemyXRef.current < playerXRef.current ? FIELD_MAX : FIELD_MIN;
          setEnemyX(targetX);
          enemyStunUntil.current = Date.now() + 700;
          // маленький подброс от удара
          setEnemyY(40);
          window.setTimeout(() => { setEnemyY(0); }, 300);
          window.setTimeout(() => { enemyStunUntil.current = 0; }, 700);
          // дополнительный урон от отскока о стену
          window.setTimeout(() => {
            setEnemyHurt(true);
            addFloater(18, true, false);
            setEnemyHp((hp) => Math.max(0, hp - 18));
            window.setTimeout(() => setEnemyHurt(false), 150);
          }, 280);

        } else if (model === "bunny") {
          // ── ЧЕРЕМША: Львиный Рёв ── враг отлетает назад и трясётся от страха
          setEnemyX((e) => Math.max(FIELD_MIN, Math.min(FIELD_MAX, e + (e < playerXRef.current ? -20 : 20))));
          enemyStunUntil.current = Date.now() + 1200;
          setEnemyShaking(true);
          // урон от рёва (3 тика по 8)
          [0, 300, 600].forEach((delay) => {
            window.setTimeout(() => {
              if (enemyStunUntil.current > Date.now()) {
                addFloater(8, true, false);
                setEnemyHp((hp) => Math.max(0, hp - 8));
              }
            }, delay + 100);
          });
          window.setTimeout(() => { enemyStunUntil.current = 0; setEnemyShaking(false); }, 1200);

        } else if (model === "pigeon") {
          // ── ГОЛУБЬ: Кубок Чемпиона ── удар кубком, враг взлетает невысоко
          setEnemyX((e) => Math.max(FIELD_MIN, Math.min(FIELD_MAX, e + (e < playerXRef.current ? -10 : 10))));
          enemyStunUntil.current = Date.now() + 900;
          setEnemyLaunched(true);
          setEnemyY(80);
          // доп. урон при приземлении
          window.setTimeout(() => {
            addFloater(22, true, false);
            setEnemyHp((hp) => Math.max(0, hp - 22));
            setEnemyHurt(true);
            window.setTimeout(() => setEnemyHurt(false), 150);
          }, 600);
          window.setTimeout(() => { enemyStunUntil.current = 0; setEnemyLaunched(false); setEnemyY(0); }, 900);

        } else if (model === "crocplane") {
          // ── КРОКОДИЛО: Авиабомба ── взрыв на месте, враг подпрыгивает
          setExplosionFx({ x: enemyXRef.current });
          window.setTimeout(() => setExplosionFx(null), 900);
          setEnemyX((e) => Math.max(FIELD_MIN, Math.min(FIELD_MAX, e + (e < playerXRef.current ? -16 : 16))));
          enemyStunUntil.current = Date.now() + 800;
          setEnemyY(60);
          // 2 тика взрывного урона
          [0, 300].forEach((delay) => {
            window.setTimeout(() => {
              addFloater(16, true, false);
              setEnemyHp((hp) => Math.max(0, hp - 16));
              setEnemyHurt(true);
              window.setTimeout(() => setEnemyHurt(false), 120);
            }, delay + 150);
          });
          window.setTimeout(() => { enemyStunUntil.current = 0; setEnemyY(0); }, 800);
        }
      }
    },
    [isPaused, cooldowns, combo, currentEnemy, damageMult]
  );

  // Плавное перемещение героя: вызываем setState только при реальном изменении.
  useEffect(() => {
    const t = setInterval(() => {
      const blocked = isPausedRef.current || moveDir.current === 0 || !!(statusRef.current && BLOCKS[statusRef.current.kind].move);
      if (blocked) {
        if (isMovingRef.current) { isMovingRef.current = false; setIsMoving(false); }
        return;
      }
      if (!isMovingRef.current) { isMovingRef.current = true; setIsMoving(true); }
      setPlayerX((p) => {
        const next = p + moveDir.current * 1.4;
        return Math.max(FIELD_MIN, Math.min(FIELD_MAX, next));
      });
    }, 30);
    return () => clearInterval(t);
  }, []);

  // Прыжок героя.
  const doJump = useCallback(() => {
    if (isPausedRef.current || isJumpingRef.current) return;
    if (statusRef.current && BLOCKS[statusRef.current.kind].jump) return;
    isJumpingRef.current = true;
    jumpVelRef.current = 15; // начальный импульс вверх
  }, []);

  // Единый физический тик: прыжок героя + прыжок врага (один интервал вместо двух).
  useEffect(() => {
    const G_PLAYER = 0.8;
    const G_ENEMY = 0.75;
    const t = setInterval(() => {
      if (isJumpingRef.current) {
        setPlayerY((y) => {
          const next = y + jumpVelRef.current;
          jumpVelRef.current -= G_PLAYER;
          if (next <= 0) { isJumpingRef.current = false; jumpVelRef.current = 0; return 0; }
          return next;
        });
      }
      if (enemyJumping.current) {
        setEnemyY((y) => {
          const next = y + enemyJumpVel.current;
          enemyJumpVel.current -= G_ENEMY;
          if (next <= 0) { enemyJumping.current = false; enemyJumpVel.current = 0; return 0; }
          return next;
        });
      }
    }, 16);
    return () => clearInterval(t);
  }, []);

  // Прыжок врага.
  const enemyJump = useCallback(() => {
    if (enemyJumping.current || enemyStunUntil.current > Date.now()) return;
    enemyJumping.current = true;
    enemyJumpVel.current = 13;
  }, []);

  // Телепорт героя на противоположную сторону арены (свой откат).
  // Стабильная функция на рефах — гарантированно срабатывает по кнопке E.
  const doTeleport = useCallback(() => {
    if (isPausedRef.current || cooldownsRef.current["blink"]) return;
    if (statusRef.current && BLOCKS[statusRef.current.kind].move) return;
    const from = playerXRef.current;
    // Бросок на дальний край арены — всегда заметное перемещение «на другую сторону».
    const mid = (FIELD_MIN + FIELD_MAX) / 2;
    const to = from < mid ? FIELD_MAX : FIELD_MIN;
    setCooldowns((cd) => ({ ...cd, blink: 3200 }));
    setTeleFx({ from, to });
    setTimeout(() => setTeleFx(null), 450);
    setFacingRight(enemyXRef.current >= to);
    setPlayerX(to);
  }, []);

  // Каст ульты врага: наносит урон и накладывает тематический статус.
  const castEnemyUlt = useCallback(() => {
    if (!enemyUlt || isPausedRef.current || statusRef.current) return;
    setEnemyUltFx(enemyUlt);
    setTimeout(() => setEnemyUltFx(null), 850);
    // визуальный рывок врага
    setEnemyAttacking(true);
    setTimeout(() => setEnemyAttacking(false), 350);
    // мгновенный урон
    setPlayerHurt(true);
    setTimeout(() => setPlayerHurt(false), 160);
    setCombo(0);
    addFloater(enemyUlt.dmg, false);
    setPlayerHp((hp) => Math.max(0, hp - enemyUlt.dmg));

    if (enemyUlt.kind === "wave") {
      // Отбрасывание героя прочь от врага.
      setPlayerX((px) => {
        const away = px < enemyXRef.current ? -18 : 18;
        return Math.max(FIELD_MIN, Math.min(FIELD_MAX, px + away));
      });
    } else if (enemyUlt.kind === "burn") {
      // Поджог: урон по времени.
      setStatus({ kind: "burn" });
      if (burnRef.current) clearInterval(burnRef.current);
      let ticks = 0;
      burnRef.current = setInterval(() => {
        if (isPausedRef.current) return;
        ticks++;
        setPlayerHurt(true);
        setTimeout(() => setPlayerHurt(false), 100);
        addFloater(4, false);
        setPlayerHp((hp) => Math.max(0, hp - 4));
        if (ticks >= 4) {
          if (burnRef.current) clearInterval(burnRef.current);
          burnRef.current = null;
          setStatus((s) => (s && s.kind === "burn" ? null : s));
        }
      }, 500);
    } else {
      // Блокирующий статус (корни / заморозка / оглушение).
      setStatus({ kind: enemyUlt.kind });
      setTimeout(
        () => setStatus((s) => (s && s.kind === enemyUlt.kind ? null : s)),
        enemyUlt.duration
      );
    }
  }, [enemyUlt]);

  // Периодически враг применяет свою ульту (изредка).
  useEffect(() => {
    if (!enemyUlt || result !== "none") return;
    lastUltRef.current = Date.now() + 5000; // пауза перед первой ультой
    const t = setInterval(() => {
      if (isPausedRef.current || statusRef.current) return;
      // Подброшен «Вихрем» — не может кастовать ульту.
      if (Date.now() < enemyStunUntil.current) return;
      const now = Date.now();
      if (now < lastUltRef.current) return;
      if (Math.random() < 0.55) {
        castEnemyUlt();
        lastUltRef.current = now + 7000 + Math.random() * 3500; // кулдаун ульты
      } else {
        lastUltRef.current = now + 1500; // попробуем позже
      }
    }, 1200);
    return () => clearInterval(t);
  }, [enemyUlt, result, castEnemyUlt]);

  // Чистим таймер поджога при размонтировании.
  useEffect(() => () => { if (burnRef.current) clearInterval(burnRef.current); }, []);

  // ИИ передвижения врага: преследует героя, держит дистанцию, но периодически
  // ОТБЕГАЕТ и ПРЫГАЕТ, уклоняясь от возможного урона. Босс уходит особенно активно,
  // при этом продолжая атаковать по своему циклу.
  useEffect(() => {
    if (result !== "none") return;
    const aggro = currentEnemy.aggro ?? 0.4;
    // Агрессивный враг подходит ближе (меньше GAP) и отступает реже/короче.
    const GAP = 15 - aggro * 6; // желаемая дистанция: 9..15%
    const speed = 0.55 + currentEnemy.speed * 0.5; // шаг за тик, %
    // Уклонение реже у агрессивных врагов.
    const avoid = (AVOID_CHANCE[currentEnemy.type] ?? 0.03) * (1 - aggro * 0.6);
    // Анти-кайт: если герой убегает и держится вне досягаемости дольше порога —
    // враг совершает РЫВОК на сближение. Чем агрессивнее, тем быстрее реагирует.
    const kiteThreshold = 1300 - aggro * 800; // 500..1300 мс
    const MELEE = currentEnemy.type === "boss" ? 22 : 17;
    const t = setInterval(() => {
      if (isPausedRef.current) return;
      // Подброшен «Вихрем» — не двигается.
      if (Date.now() < enemyStunUntil.current) return;
      const now = Date.now();
      const px = playerXRef.current;
      const dist = Math.abs(px - enemyXRef.current);

      // Фиксируем, когда враг в зоне ближнего боя (сброс анти-кайт таймера).
      if (dist <= MELEE + 2) lastCloseRef.current = now;

      // Запуск рывка-сближения при затянувшемся кайте.
      if (now > lungeUntil.current && now - lastCloseRef.current > kiteThreshold) {
        lungeUntil.current = now + 360 + aggro * 220;
        retreatUntil.current = 0; // рывок отменяет отступление
        if (Math.random() < 0.5) enemyJump(); // прыжок-рывок для эффектности
      }
      const lunging = now < lungeUntil.current;

      // Решение уклониться: чаще, когда герой вплотную (готов бить). Не во время рывка.
      if (!lunging && now > retreatUntil.current) {
        const danger = dist < 20 ? 2.2 : 1; // рядом — опаснее, уходим охотнее
        if (Math.random() < avoid * danger) {
          // Агрессивные отступают короче.
          retreatUntil.current = now + (360 + Math.random() * 560) * (1 - aggro * 0.5);
          if (Math.random() < 0.55) enemyJump(); // порой отпрыгивает
        }
      }
      const retreating = now < retreatUntil.current;

      setEnemyX((e) => {
        let target: number;
        let step: number;
        if (lunging) {
          // Рывок прямо на героя, вплотную — кайтить бесполезно.
          target = px;
          step = speed * (2.4 + aggro); // существенно быстрее обычного шага
        } else if (retreating) {
          // Отбегаем прочь от героя к своему краю арены.
          target = e < px ? FIELD_MIN : FIELD_MAX;
          step = speed * 1.6;
        } else {
          // Держим дистанцию GAP со своей стороны.
          target = px > e ? px - GAP : px + GAP;
          step = speed;
        }
        const diff = target - e;
        if (Math.abs(diff) < step) return e;
        const next = Math.max(FIELD_MIN, Math.min(FIELD_MAX, e + Math.sign(diff) * step));
        // Не вызываем ре-рендер если позиция почти не изменилась.
        if (Math.abs(next - e) < 0.15) return e;
        return next;
      });
    }, 50);
    return () => clearInterval(t);
  }, [result, currentEnemy, enemyJump]);

  // Управление с клавиатуры (ПК). Определяем клавишу по ФИЗИЧЕСКОМУ коду (e.code),
  // а не по символу (e.key) — тогда W/A/S/D и E работают и на русской раскладке
  // (где те же клавиши дают ц/ф/в/е). Стрелки и цифры остаются на e.code тоже.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const c = e.code;
      // Прыжок — пробел, W или стрелка вверх.
      if (c === "Space" || c === "KeyW" || c === "ArrowUp") {
        e.preventDefault();
        doJump();
        return;
      }
      // Пауза — P или Escape.
      if (c === "KeyP" || c === "Escape") {
        setSelfPaused((p) => !p);
        return;
      }
      // Телепорт — E.
      if (c === "KeyE") {
        e.preventDefault();
        doTeleport();
        return;
      }
      if (c === "ArrowLeft" || c === "KeyA") {
        moveDir.current = -1;
        setFacingRight(false);
        return;
      }
      if (c === "ArrowRight" || c === "KeyD") {
        moveDir.current = 1;
        setFacingRight(true);
        return;
      }
      // Атаки — цифры 1..N (Digit1/Digit2/... не зависят от раскладки).
      const idx = c.startsWith("Digit") ? Number(c.slice(5)) - 1 : ATTACK_KEYS.indexOf(e.key);
      if (idx >= 0 && idx < ATTACKS.length) doAttack(ATTACKS[idx]);
    };
    const up = (e: KeyboardEvent) => {
      const c = e.code;
      if ((c === "ArrowLeft" || c === "KeyA") && moveDir.current === -1) moveDir.current = 0;
      if ((c === "ArrowRight" || c === "KeyD") && moveDir.current === 1) moveDir.current = 0;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [doAttack, doJump, doTeleport]);

  const bg =
    level.act === 1
      ? "radial-gradient(circle at 50% 10%, #562794 0%, transparent 45%), linear-gradient(180deg, #0b041a 0%, #220b4a 35%, #141026 70%, #06040c 100%)"
      : "radial-gradient(circle at 50% 10%, #23544c 0%, transparent 45%), linear-gradient(180deg, #061210 0%, #143630 35%, #0f1c1a 70%, #040807 100%)"; // грязный кафель заброшенного туалета

  return (
    <motion.div 
      className="relative w-full h-full overflow-hidden select-none" 
      style={{ background: bg }}
      animate={playerHurt ? { x: [-10, 10, -10, 10, 0], y: [-5, 5, -5, 5, 0] } : {}}
      transition={{ duration: 0.2 }}
    >
      {/* декорации заброшенного туалета (Акт 2) */}
      {level.act === 2 && <AbandonedToilet />}

      {/* пол/сцена */}
      <div className="absolute bottom-0 inset-x-0 h-1/3" style={{ background: "linear-gradient(180deg,transparent,rgba(0,0,0,0.8))" }} />
      <div
        className="absolute bottom-[30%] inset-x-0 h-px"
        style={{ boxShadow: `0 0 20px ${level.act === 1 ? "#7dff6b" : "#ff5da8"}`, background: level.act === 1 ? "#7dff6b" : "#ff5da8", opacity: 0.7 }}
      />
      {/* Сетка на полу для кибер-эффекта */}
      <div className="absolute bottom-0 inset-x-0 h-[30%] opacity-20 pointer-events-none"
           style={{
             backgroundImage: `linear-gradient(${level.act === 1 ? "#7dff6b" : "#ff5da8"} 1px, transparent 1px), linear-gradient(90deg, ${level.act === 1 ? "#7dff6b" : "#ff5da8"} 1px, transparent 1px)`,
             backgroundSize: "40px 20px",
             transform: "perspective(500px) rotateX(60deg)",
             transformOrigin: "top center"
           }}
      />

      {/* хедер: полосы здоровья */}
      <div className="absolute top-0 inset-x-0 flex items-start justify-between gap-2 sm:gap-3 p-2 sm:p-4 z-30">
        <HealthBar label={playerName ? playerName.toUpperCase() : "ТУН САХУР"} hp={playerHp} max={PLAYER_MAX_HP} color="#4ade80" />
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setSelfPaused((p) => !p)}
          className="mt-1 shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-white/10 border-2 border-white/20 text-white backdrop-blur-sm"
          aria-label="Пауза"
        >
          {selfPaused ? <Play size={18} /> : <Pause size={18} fill="currentColor" />}
        </motion.button>
        <HealthBar
          label={level.kind === "boss" ? "БОСС: " + currentEnemy.name : currentEnemy.name}
          hp={enemyHp}
          max={enemyMaxHp}
          color="#ef4444"
          reverse
        />
      </div>

      {/* бойцы — оба стоят ногами на полу и свободно перемещаются по всей арене */}
      {/* тень героя (уменьшается в прыжке) */}
      <motion.div
        className="absolute z-[9] rounded-full bg-black/50 blur-md pointer-events-none"
        style={{
          bottom: FLOOR_BOTTOM,
          left: `${playerX}%`,
          x: "-50%",
          width: `${Math.max(2.5, 6 - playerY / 30)}rem`,
          height: "0.6rem",
          opacity: Math.max(0.2, 0.55 - playerY / 300),
        }}
      />
      {/* герой */}
      <motion.div
        className="absolute w-24 sm:w-36 z-10"
        style={{
          bottom: `calc(${FLOOR_BOTTOM} + ${playerY}px)`,
          left: `${playerX}%`,
          x: "-50%",
          transformOrigin: "bottom",
          willChange: "left, bottom",
        }}
        animate={{ left: `${playerX}%` }}
        transition={{ type: "tween", duration: 0.12, ease: "linear" }}
      >
        {/* бейдж статуса над героем */}
        <AnimatePresence>
          {status && (
            <motion.div
              key={status.kind}
              initial={{ opacity: 0, y: 6, scale: 0.7 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="absolute left-1/2 -translate-x-1/2 -top-2 z-20 px-2 py-0.5 rounded-full font-black text-[10px] uppercase tracking-wider whitespace-nowrap"
              style={{
                color: "#fff",
                background: `rgba(${enemyUlt ? enemyUlt.rgb : "255,255,255"},0.25)`,
                border: `1px solid ${STATUS_GLOW[status.kind]}`,
                boxShadow: `0 0 12px ${STATUS_GLOW[status.kind]}`,
                textShadow: `0 0 8px ${STATUS_GLOW[status.kind]}`,
              }}
            >
              {ULT_LABEL[status.kind]}
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          className="origin-bottom"
          style={{
            scaleX: facingRight ? 1 : -1,
            filter: status ? `drop-shadow(0 0 14px ${STATUS_GLOW[status.kind]})` : undefined,
          }}
          animate={
            status && (status.kind === "freeze" || status.kind === "stun")
              ? { rotate: [0, -3, 3, -3, 0] } // дрожь при заморозке/оглушении
              : attackType === "bat"
              ? { x: [0, 52, 0], scale: [1, 1.08, 1], rotate: [0, 8, 0] }
              : attackType === "overhead"
              ? { x: [0, 18, 0], y: [0, -16, 6, 0], rotate: [0, -18, 4, 0] }
              : isJumpingRef.current || playerY > 0
              ? { rotate: -8, scaleY: 1.06 } // поза в прыжке — вытянут
              : isMoving
              ? { rotate: [0, 4, 0, -4, 0], y: [0, -3, 0, -3, 0] } // покачивание при беге
              : { scaleY: [1, 1.02, 1] } // спокойное дыхание
          }
          transition={
            status && (status.kind === "freeze" || status.kind === "stun")
              ? { duration: 0.3, repeat: Infinity, ease: "easeInOut" }
              : attackType
              ? { duration: attackType === "bat" ? 0.36 : 0.22, ease: "easeOut" }
              : isMoving
              ? { duration: 0.4, repeat: Infinity, ease: "easeInOut" }
              : { duration: 2, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <TungSahur className="w-full" attacking={attackType} hurt={playerHurt} skin={skin} model={model} />
        </motion.div>
      </motion.div>

      {/* тень врага (уменьшается в прыжке) */}
      <motion.div
        className="absolute z-[9] rounded-full bg-black/50 blur-md pointer-events-none"
        style={{
          bottom: FLOOR_BOTTOM,
          left: `${enemyX}%`,
          x: "-50%",
          width: `${Math.max(2.5, (currentEnemy.type === "boss" ? 8 : 6) - enemyY / 30)}rem`,
          height: "0.6rem",
          opacity: Math.max(0.2, 0.55 - enemyY / 300),
        }}
      />
      {/* враг */}
      <motion.div
        key={`enemy-${enemyIdx}`}
        className={`absolute z-10 ${currentEnemy.type === "boss" ? "w-36 sm:w-48" : "w-24 sm:w-36"}`}
        style={{ bottom: `calc(${FLOOR_BOTTOM} + ${enemyY}px)`, left: `${enemyX}%`, x: "-50%", transformOrigin: "bottom", willChange: "left, bottom", transition: enemyLaunched ? "bottom 0.4s cubic-bezier(.2,.8,.3,1)" : "bottom 0.35s ease-in" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, left: `${enemyX}%` }}
        transition={{ opacity: { duration: 0.4 }, left: { type: "tween", duration: 0.12, ease: "linear" } }}
      >
        <motion.div
          className="origin-bottom"
          style={{ scaleX: (enemyFacingRight ? 1 : -1) * currentEnemy.scale, scaleY: currentEnemy.scale }}
          animate={
            result === "win"
              ? { // ГИБЕЛЬ: содрогается, заваливается набок и растворяется
                  opacity: [1, 1, 0],
                  rotate: [0, -8, 82],
                  y: [0, -6, 46],
                  scale: [1, 1.12, 0.55],
                  filter: [
                    "brightness(1) blur(0px)",
                    "brightness(2.2) blur(0px)",
                    "brightness(0.6) blur(6px)",
                  ],
                }
              : enemyLaunched
              ? { x: [0, 5, -5, 3, -3, 0], rotate: [0, 2, -2, 1, 0] } // висит в воздухе
              : enemyShaking
              ? { x: [0, -14, 14, -10, 10, -6, 6, 0], rotate: [0, -4, 4, -3, 3, 0], scale: [1, 0.96, 1.02, 0.98, 1] } // трясётся от рёва
              : enemyHurt
              ? { x: [0, -18, 0], rotate: [0, 6, 0] } // отскок назад от удара
              : enemyAttacking
              ? {
                  // замах назад → резкий бросок вперёд с наклоном-укусом
                  x: [0, -14, 62, 30],
                  y: [0, -10, 14, 0],
                  rotate: [0, 10, -22, 0],
                } // агрессивный выпад-укус
              : { y: [0, -6, 0], rotate: [0, 1.5, 0, -1.5, 0] } // зловещее покачивание в покое
          }
          transition={
            result === "win"
              ? { duration: 0.9, ease: "easeIn", times: [0, 0.25, 1] }
              : enemyLaunched
              ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
              : enemyShaking
              ? { duration: 0.18, repeat: 6, ease: "easeInOut" }
              : enemyHurt
              ? { duration: 0.18, ease: "easeOut" }
              : enemyAttacking
              ? { duration: 0.34, ease: "easeOut", times: [0, 0.35, 0.6, 1] }
              : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <SkibidiEnemy type={currentEnemy.type} theme={level.theme} className="w-full" attacking={enemyAttacking} hurt={enemyHurt} />
        </motion.div>
      </motion.div>

      {/* ВОСХОДЯЩИЙ ВИХРЬ «Вихря»: поток ветра поднимает врага вверх */}
      <AnimatePresence>
        {enemyLaunched && (
          <motion.div
            key="whirl-updraft"
            className="absolute z-[9] pointer-events-none"
            style={{
              left: `${enemyX}%`,
              bottom: FLOOR_BOTTOM,
              x: "-50%",
              width: "9rem",
              height: "15rem",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {/* мягкое свечение потока снизу вверх */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(0deg, rgba(125,230,255,0.28) 0%, rgba(180,240,255,0.12) 45%, transparent 80%)",
                clipPath: "polygon(34% 100%, 66% 100%, 90% 0, 10% 0)",
                filter: "blur(4px)",
              }}
            />
            {/* восходящие струи ветра */}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const left = 20 + i * 12; // распределение по ширине
              const drift = i % 2 === 0 ? 10 : -10;
              return (
                <motion.span
                  key={`streak-${i}`}
                  className="absolute rounded-full"
                  style={{
                    left: `${left}%`,
                    bottom: 0,
                    width: 3,
                    height: 34 + (i % 3) * 12,
                    background:
                      "linear-gradient(0deg, transparent, rgba(210,245,255,0.9), transparent)",
                    boxShadow: "0 0 8px rgba(150,230,255,0.8)",
                  }}
                  initial={{ y: 40, x: 0, opacity: 0, scaleY: 0.6 }}
                  animate={{ y: -190, x: drift, opacity: [0, 1, 0], scaleY: [0.6, 1.1, 0.7] }}
                  transition={{
                    duration: 0.85,
                    repeat: Infinity,
                    ease: "easeIn",
                    delay: i * 0.13,
                  }}
                />
              );
            })}
            {/* лёгкие пылинки, уносимые вверх */}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <motion.span
                key={`dust-${i}`}
                className="absolute rounded-full bg-white"
                style={{
                  left: `${28 + (i * 7) % 46}%`,
                  bottom: 0,
                  width: 4,
                  height: 4,
                  boxShadow: "0 0 6px rgba(200,245,255,0.9)",
                }}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: -200, x: i % 2 ? 18 : -18, opacity: [0, 1, 0] }}
                transition={{ duration: 1.05, repeat: Infinity, ease: "easeIn", delay: i * 0.12 }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ВЗРЫВ АВИАБОМБЫ (Крокосамолёт) */}
      <AnimatePresence>
        {explosionFx && (
          <motion.div
            key="explosion"
            className="absolute z-[16] pointer-events-none"
            style={{ left: `${explosionFx.x}%`, bottom: FLOOR_BOTTOM, x: "-50%" }}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* центральная вспышка */}
            <motion.div
              className="absolute rounded-full"
              style={{ width: 140, height: 140, left: -70, top: -70, background: "radial-gradient(circle, #fff9c4 0%, #fbbf24 35%, #ef4444 65%, transparent 80%)" }}
              initial={{ scale: 0.1, opacity: 1 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            />
            {/* дым */}
            <motion.div
              className="absolute rounded-full"
              style={{ width: 100, height: 100, left: -50, top: -80, background: "radial-gradient(circle, rgba(100,100,100,0.7) 0%, transparent 70%)" }}
              initial={{ scale: 0.2, opacity: 0.9, y: 0 }}
              animate={{ scale: 2.5, opacity: 0, y: -60 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
            {/* осколки взрыва */}
            {[0,1,2,3,4,5,6,7].map((i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <motion.div key={i} className="absolute w-3 h-3 rounded-sm"
                  style={{ left: -6, top: -6, background: i % 2 ? "#fbbf24" : "#ef4444", boxShadow: "0 0 8px #fbbf24" }}
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{ x: Math.cos(a) * (60 + i * 10), y: Math.sin(a) * (60 + i * 10) - 20, opacity: 0, rotate: i * 90 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* РЁВ ЛЬВА (Черемша) — ударная волна от рёва */}
      <AnimatePresence>
        {enemyShaking && (
          <motion.div
            key="roar-wave"
            className="absolute z-[8] pointer-events-none"
            style={{ left: `${enemyX}%`, bottom: `calc(${FLOOR_BOTTOM} + 2rem)`, x: "-50%" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {[0, 1, 2].map((i) => (
              <motion.div key={i} className="absolute rounded-full border-4"
                style={{ borderColor: "#d9c6a8", left: "50%", top: "50%", x: "-50%", y: "-50%",
                  boxShadow: "0 0 20px #d9c6a8" }}
                initial={{ width: 10, height: 10, opacity: 0.9 }}
                animate={{ width: 160 + i * 60, height: 160 + i * 60, opacity: 0 }}
                transition={{ duration: 0.7, delay: i * 0.15, ease: "easeOut" }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ГИБЕЛЬ ВРАГА: разлёт осколков + ударная вспышка */}
      <AnimatePresence>
        {result === "win" && (
          <div
            key="enemy-death-fx"
            className="absolute z-[14] pointer-events-none"
            style={{ left: `${enemyX}%`, bottom: `calc(${FLOOR_BOTTOM} + 4rem)`, x: "-50%" }}
          >
            {/* ударная вспышка */}
            <motion.div
              className="absolute rounded-full"
              style={{
                width: 120,
                height: 120,
                left: -60,
                top: -60,
                background: `radial-gradient(circle, ${deathColor} 0%, transparent 70%)`,
              }}
              initial={{ opacity: 0.9, scale: 0.2 }}
              animate={{ opacity: 0, scale: 2.6 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
            {/* осколки */}
            {DEATH_SHARDS.map((sh, i) => (
              <motion.div
                key={i}
                className="absolute rounded-sm"
                style={{
                  width: sh.size,
                  height: sh.size,
                  left: -sh.size / 2,
                  top: -sh.size / 2,
                  background: i % 2 === 0 ? deathColor : "#ffffff",
                  boxShadow: `0 0 8px ${deathColor}`,
                }}
                initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                animate={{
                  opacity: 0,
                  x: Math.cos(sh.angle) * sh.dist,
                  y: Math.sin(sh.angle) * sh.dist - 20,
                  rotate: sh.spin,
                  scale: 0.3,
                }}
                transition={{ duration: sh.dur, ease: "easeOut", delay: 0.1 }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* вспышка попадания удара врага по герою */}
      <AnimatePresence>
        {enemyStrike !== null && (
          <motion.div
            key="enemy-strike"
            className="absolute z-[15] pointer-events-none"
            style={{ left: `${enemyStrike}%`, bottom: `calc(${FLOOR_BOTTOM} + 3.5rem)`, x: "-50%", y: "50%" }}
            initial={{ opacity: 1, scale: 0.5 }}
            animate={{ opacity: 0, scale: 1.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: "easeOut" }}
          >
            {/* импульс-вспышка */}
            <div
              className="w-16 h-16 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(255,80,80,0.9), transparent 65%)" }}
            />
            {/* косые линии-порезы */}
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="absolute top-1/2 left-1/2 h-0.5 w-12 rounded-full"
                style={{
                  background: "linear-gradient(90deg, transparent, #fff, transparent)",
                  transform: `translate(-50%,-50%) rotate(${-30 + i * 30}deg)`,
                  boxShadow: "0 0 8px #ff5050",
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* всплывающий урон */}
      <AnimatePresence>
        {floaters.map((f) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 1, y: 0, scale: 0.5 }}
            animate={{ opacity: 0, y: -100, scale: f.crit ? 2.2 : 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute z-40 pointer-events-none font-black flex flex-col items-center"
            style={{
              left: `calc(${f.enemy ? enemyX : playerX}% - 1rem)`,
              bottom: "45%",
              fontSize: f.miss || f.dodge ? "1.5rem" : f.crit ? "3.5rem" : "2.25rem",
              color: f.dodge ? "#67e8f9" : f.miss ? "#94a3b8" : f.crit ? "#fb923c" : f.enemy ? "#fde047" : "#f87171",
              WebkitTextStroke: "1px #000",
              textShadow: `0 4px 10px rgba(0,0,0,0.8)${f.crit ? ", 0 0 25px #fb923c" : f.dodge ? ", 0 0 16px #67e8f9" : ""}`,
            }}
          >
            {f.dodge ? (
              <span className="uppercase tracking-widest">уворот!</span>
            ) : f.miss ? (
              <span className="uppercase tracking-widest">мимо!</span>
            ) : (
              <>
                {f.crit && <span className="text-sm tracking-widest">КРИТ!</span>}
                -{f.dmg}
              </>
            )}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* вспышка ульты противника: тематическая заливка экрана + название способности */}
      <AnimatePresence>
        {enemyUltFx && (
          <motion.div
            key="enemy-ult-fx"
            className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* радиальная вспышка от врага */}
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.9, 0.35] }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={{
                background: `radial-gradient(circle at ${enemyX}% 55%, rgba(${enemyUltFx.rgb},0.55), transparent 55%)`,
              }}
            />
            {/* разлетающиеся тематические осколки */}
            {Array.from({ length: 10 }, (_, i) => {
              const ang = (i / 10) * Math.PI * 2;
              return (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    left: `${enemyX}%`,
                    top: "55%",
                    width: 10,
                    height: 10,
                    background: enemyUltFx.glow,
                    boxShadow: `0 0 12px ${enemyUltFx.glow}`,
                  }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: Math.cos(ang) * 160,
                    y: Math.sin(ang) * 160,
                    opacity: 0,
                    scale: 0.3,
                  }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              );
            })}
            {/* название способности */}
            <motion.div
              className="relative font-black uppercase tracking-widest text-center"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.5, 1.15, 1], opacity: [0, 1, 1] }}
              exit={{ opacity: 0, scale: 1.3 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={{
                fontSize: "2.5rem",
                color: "#fff",
                WebkitTextStroke: "1px #000",
                textShadow: `0 0 24px ${enemyUltFx.glow}, 0 4px 10px rgba(0,0,0,0.9)`,
              }}
            >
              {enemyUltFx.name}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* вспышки телепорта: кольцо на месте исчезновения и появления */}
      <AnimatePresence>
        {teleFx && (
          <>
            {([teleFx.from, teleFx.to] as const).map((pos, i) => (
              <motion.div
                key={`tele-${i}`}
                className="absolute z-[11] rounded-full pointer-events-none"
                style={{
                  left: `${pos}%`,
                  bottom: `calc(${FLOOR_BOTTOM} + 3rem)`,
                  x: "-50%",
                  y: "50%",
                  width: "5rem",
                  height: "5rem",
                  border: "3px solid #67e8f9",
                  boxShadow: "0 0 24px #22d3ee, inset 0 0 20px #22d3ee",
                }}
                initial={{ scale: i === 0 ? 1 : 0.2, opacity: 0.9 }}
                animate={{ scale: i === 0 ? 1.8 : 1.4, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.42, ease: "easeOut" }}
              />
            ))}
          </>
        )}
      </AnimatePresence>


      {/* панель управления: тач-кнопки на телефоне/узком экране / клавиши-подсказки на ПК */}
      {useMobileControls ? (
        <div className="absolute bottom-0 inset-x-0 flex items-end justify-between gap-1.5 px-2 pb-2 pt-6 z-30 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
          {/* Движение (слева): кнопки-стрелки */}
          <div className="flex items-end gap-1.5 shrink-0">
            {([-1, 1] as const).map((dir) => (
              <motion.button
                key={dir}
                whileTap={{ scale: 0.9 }}
                onPointerDown={() => {
                  moveDir.current = dir;
                  setFacingRight(dir === 1);
                }}
                onPointerUp={() => (moveDir.current = 0)}
                onPointerLeave={() => (moveDir.current = 0)}
                onPointerCancel={() => (moveDir.current = 0)}
                disabled={isPaused}
                className="w-[52px] h-[52px] rounded-2xl flex items-center justify-center border-2 border-white/25 text-white bg-white/10 backdrop-blur-md disabled:opacity-40 active:bg-white/30"
                aria-label={dir === -1 ? "Влево" : "Вправо"}
              >
                {dir === -1 ? <ChevronLeft size={28} /> : <ChevronRight size={28} />}
              </motion.button>
            ))}
          </div>

          {/* Действия (справа): верхняя строка — прыжок и телепорт, нижняя — атаки */}
          <div className="flex flex-col items-end gap-1.5 min-w-0">
            <div className="flex gap-1.5">
              {/* Прыжок */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onPointerDown={doJump}
                disabled={isPaused}
                className="w-[52px] h-10 rounded-xl flex flex-col items-center justify-center border-2 text-white backdrop-blur-md disabled:opacity-40 active:brightness-125"
                style={{
                  background: "linear-gradient(180deg,rgba(125,255,107,0.3),rgba(15,30,15,0.9))",
                  borderColor: "rgba(125,255,107,0.6)",
                  boxShadow: "0 4px 15px rgba(125,255,107,0.3)",
                }}
                aria-label="Прыжок"
              >
                <ArrowUp size={16} />
                <span className="text-[8px] font-bold uppercase tracking-wide leading-none">Прыжок</span>
              </motion.button>
              {/* Телепорт */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onPointerDown={doTeleport}
                disabled={isPaused || !!cooldowns["blink"]}
                className="relative overflow-hidden w-[52px] h-10 rounded-xl flex flex-col items-center justify-center border-2 text-white backdrop-blur-md disabled:opacity-40 active:brightness-125"
                style={{
                  background: "linear-gradient(180deg,rgba(34,211,238,0.3),rgba(8,20,30,0.9))",
                  borderColor: "rgba(103,232,249,0.6)",
                  boxShadow: "0 4px 15px rgba(34,211,238,0.3)",
                }}
                aria-label="Телепорт"
              >
                <Zap size={15} />
                <span className="text-[8px] font-bold uppercase tracking-wide leading-none">Телепорт</span>
                {!!cooldowns["blink"] && (
                  <motion.div
                    className="absolute bottom-0 left-0 h-full bg-black/60"
                    initial={{ width: "100%" }}
                    animate={{ width: `${(cooldowns["blink"] / 3200) * 100}%` }}
                    transition={{ duration: 0.1, ease: "linear" }}
                  />
                )}
              </motion.button>
            </div>
            {/* Атаки */}
            <div className="flex gap-1.5">
              {ATTACKS.map((atk, i) => {
                const cd = cooldowns[atk.id] || 0;
                const pct = cd > 0 ? (cd / atk.cooldown) * 100 : 0;
                const accent = level.act === 1 ? "125,255,107" : "255,93,168";
                return (
                  <motion.button
                    key={atk.id}
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                    whileTap={cd === 0 && !isPaused ? { scale: 0.95 } : {}}
                    onClick={() => doAttack(atk)}
                    disabled={cd > 0 || isPaused}
                    className="relative overflow-hidden rounded-2xl w-[52px] h-[52px] flex flex-col items-center justify-center gap-0.5 border-2 text-white transition-all disabled:opacity-50 disabled:grayscale"
                    style={{
                      background: "linear-gradient(180deg,rgba(40,45,70,0.8),rgba(15,15,30,0.95))",
                      borderColor: `rgba(${accent},0.5)`,
                      boxShadow: cd > 0 ? "none" : `0 4px 15px rgba(${accent},0.3)`,
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    <div className="text-white/90 drop-shadow-md">{atk.id === "whirl" && specialAttack ? ATTACK_ICONS[specialAttack.icon] ?? ATTACK_ICONS.whirl : ATTACK_ICONS[atk.id]}</div>
                    <span className="text-[7px] font-bold leading-tight text-center uppercase tracking-wide px-0.5">{atk.id === "whirl" && specialAttack ? specialAttack.name : atk.name}</span>
                    {cd > 0 && (
                      <motion.div
                        className="absolute bottom-0 left-0 h-full bg-black/60 backdrop-blur-[2px]"
                        initial={{ width: "100%" }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.1, ease: "linear" }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-4 inset-x-0 flex justify-center gap-3 z-30"
        >
          {ATTACKS.map((atk, i) => {
            const cd = cooldowns[atk.id] || 0;
            const pct = cd > 0 ? (cd / atk.cooldown) * 100 : 0;
            const accent = level.act === 1 ? "125,255,107" : "255,93,168";
            return (
              <motion.button
                key={atk.id}
                whileHover={cd === 0 && !isPaused ? { scale: 1.06, y: -2 } : {}}
                whileTap={cd === 0 && !isPaused ? { scale: 0.96 } : {}}
                onClick={() => doAttack(atk)}
                disabled={cd > 0 || isPaused}
                className="group relative overflow-hidden flex items-center gap-2.5 rounded-xl pl-2 pr-3.5 py-2 border text-white transition-all disabled:opacity-40 disabled:grayscale"
                style={{
                  background: "linear-gradient(180deg,rgba(30,34,55,0.85),rgba(12,12,26,0.95))",
                  borderColor: `rgba(${accent},0.45)`,
                  boxShadow: cd > 0 ? "none" : `0 4px 14px rgba(${accent},0.25)`,
                  backdropFilter: "blur(10px)",
                }}
              >
                {/* бейдж клавиши */}
                <span
                  className="flex items-center justify-center w-6 h-6 rounded-md font-black text-sm shrink-0"
                  style={{ background: `rgba(${accent},0.18)`, border: `1px solid rgba(${accent},0.5)`, color: `rgb(${accent})` }}
                >
                  {ATTACK_KEYS[i]}
                </span>
                <div className="text-white/90">{atk.id === "whirl" && specialAttack ? ATTACK_ICONS[specialAttack.icon] ?? ATTACK_ICONS.whirl : ATTACK_ICONS[atk.id]}</div>
                <span className="text-xs font-bold uppercase tracking-wider whitespace-nowrap">{atk.id === "whirl" && specialAttack ? specialAttack.name : atk.name}</span>
                {/* затемнение на время кулдауна */}
                {cd > 0 && (
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
                )}
                {/* полоска восстановления снизу вверх */}
                {cd > 0 && (
                  <motion.div
                    className="absolute bottom-0 left-0 w-full"
                    style={{
                      background: `linear-gradient(to top, rgba(${accent},0.5), rgba(${accent},0.1))`,
                    }}
                    initial={{ height: "0%" }}
                    animate={{ height: `${100 - pct}%` }}
                    transition={{ duration: 0.15, ease: "linear" }}
                  />
                )}
              </motion.button>
            );
          })}
          {/* Телепорт (клавиша E) */}
          <motion.button
            whileHover={!cooldowns["blink"] && !isPaused ? { scale: 1.06, y: -2 } : {}}
            whileTap={!cooldowns["blink"] && !isPaused ? { scale: 0.96 } : {}}
            onClick={doTeleport}
            disabled={!!cooldowns["blink"] || isPaused}
            className="group relative overflow-hidden flex items-center gap-2.5 rounded-xl pl-2 pr-3.5 py-2 border text-white transition-all disabled:opacity-40 disabled:grayscale"
            style={{
              background: "linear-gradient(180deg,rgba(8,40,55,0.85),rgba(6,16,26,0.95))",
              borderColor: "rgba(103,232,249,0.45)",
              boxShadow: cooldowns["blink"] ? "none" : "0 4px 14px rgba(34,211,238,0.25)",
              backdropFilter: "blur(10px)",
            }}
          >
            <span
              className="flex items-center justify-center w-6 h-6 rounded-md font-black text-sm shrink-0"
              style={{ background: "rgba(103,232,249,0.18)", border: "1px solid rgba(103,232,249,0.5)", color: "#67e8f9" }}
            >
              E
            </span>
            <div className="text-white/90"><Zap size={20} /></div>
            <span className="text-xs font-bold uppercase tracking-wider whitespace-nowrap">Телепорт</span>
            {!!cooldowns["blink"] && <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />}
            {!!cooldowns["blink"] && (
              <motion.div
                className="absolute bottom-0 left-0 w-full"
                style={{ background: "linear-gradient(to top, rgba(34,211,238,0.5), rgba(34,211,238,0.1))" }}
                initial={{ height: "0%" }}
                animate={{ height: `${100 - (cooldowns["blink"] / 3200) * 100}%` }}
                transition={{ duration: 0.15, ease: "linear" }}
              />
            )}
          </motion.button>
        </motion.div>
      )}

      {/* оверлей паузы */}
      <AnimatePresence>
        {(paused || selfPaused) && result === "none" && (
          <motion.div 
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(5px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/60"
          >
            <span className="text-white font-black tracking-[0.4em] text-4xl" style={{ textShadow: "0 0 20px #fff" }}>ПАУЗА</span>
            {selfPaused && (
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelfPaused(false)} 
                className="px-8 py-3 rounded-2xl bg-green-500 font-bold text-white shadow-[0_0_20px_#22c55e]"
              >
                ПРОДОЛЖИТЬ
              </motion.button>
            )}
            {paused && <span className="text-white/70 tracking-widest uppercase">Игра приостановлена (нет фокуса)</span>}
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onExit} 
              className="px-8 py-3 rounded-2xl bg-white/10 border-2 border-white/20 text-white hover:bg-white/20"
            >
              В МЕНЮ
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* результат */}
      <AnimatePresence>
        {result !== "none" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.span
              initial={{ y: -50 }}
              animate={{ y: 0 }}
              className="font-black tracking-[0.3em] text-5xl"
              style={{ color: result === "win" ? "#4ade80" : "#f87171", textShadow: `0 0 30px ${result === "win" ? "#4ade80" : "#f87171"}` }}
            >
              {result === "win" ? "ПОБЕДА!" : "ПОРАЖЕНИЕ"}
            </motion.span>
            {result === "win" && (
              <motion.span 
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="text-yellow-300 font-bold text-2xl flex items-center gap-2"
              >
                +{level.reward} МОНЕТ
              </motion.span>
            )}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="flex flex-col sm:flex-row gap-3 mt-4 w-full max-w-xs px-6"
            >
              {result === "win" ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onWin(level.reward, false)}
                  className="w-full px-10 py-4 rounded-2xl text-white font-bold tracking-widest"
                  style={{ background: "linear-gradient(180deg,#4ade80,#16a34a)", boxShadow: "0 0 20px #22c55e", border: "2px solid #86efac" }}
                >
                  В МЕНЮ
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onExit}
                  className="w-full px-10 py-4 rounded-2xl text-white font-bold tracking-widest"
                  style={{ background: "linear-gradient(180deg,#f472b6,#db2777)", boxShadow: "0 0 20px #ec4899", border: "2px solid #f9a8d4" }}
                >
                  В МЕНЮ
                </motion.button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// memo: HealthBar не должен ре-рендерится при каждом движении героя/врага.
const HealthBar = memo(function HealthBar({
  label,
  hp,
  max,
  color,
  reverse = false,
}: {
  label: string;
  hp: number;
  max: number;
  color: string;
  reverse?: boolean;
}) {
  const pct = Math.max(0, (hp / max) * 100);
  return (
    <div className={`flex-1 max-w-[40%] ${reverse ? "text-right" : ""}`}>
      <div className="text-white font-bold tracking-wide text-xs sm:text-sm mb-1.5 truncate" style={{ textShadow: "0 2px 4px #000" }}>
        {label}
      </div>
      <div
        className="h-4 sm:h-5 rounded-full overflow-hidden bg-black/60 border-2 border-white/20 p-0.5 backdrop-blur-sm shadow-inner"
        style={{ direction: reverse ? "rtl" : "ltr" }}
      >
        <motion.div
          className="h-full rounded-full relative overflow-hidden"
          initial={{ width: "100%" }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
          style={{ background: color, boxShadow: `0 0 10px ${color}` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
        </motion.div>
      </div>
    </div>
  );
});
