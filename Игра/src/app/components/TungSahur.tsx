/** Персонаж игрока — Тун Сахур: Неоновый человек с катаной в киберпанк стиле. */
import type { SkinScheme, CharacterModel } from "../lib/shopData";
import { Brevno } from "./Brevno";
import { LionRabbit } from "./LionRabbit";
import { Pigeon } from "./Pigeon";
import { CrocPlane } from "./CrocPlane";

type Props = {
  className?: string;
  /** Тип активного удара: "bat" (боковой), "overhead" (сверху), null = покой. */
  attacking?: string | null;
  /** Получил урон (вспышка). */
  hurt?: boolean;
  /** Цветовая схема скина (по умолчанию — неон). */
  skin?: SkinScheme;
  /** Модель персонажа: "tung" (катана) или "brevno" (бита). */
  model?: CharacterModel;
};

const DEFAULT_SKIN: SkinScheme = {
  jacket1: "#1a1a2e",
  jacket2: "#2a1040",
  accent: "#ff5da8",
  glow: "#7dff6b",
  blade1: "#0e2a18",
  blade2: "#2f8f4a",
  skinTone: "#f5d5b5",
};

export function TungSahur({ className = "", attacking = null, hurt = false, skin, model = "tung" }: Props) {
  // Бревно — совершенно другая модель, рисуется отдельным компонентом.
  if (model === "brevno") {
    return <Brevno className={className} attacking={attacking} hurt={hurt} skin={skin} />;
  }
  // Кролик-Лев — своя модель с когтистыми лапами.
  if (model === "bunny") {
    return <LionRabbit className={className} attacking={attacking} hurt={hurt} skin={skin} />;
  }
  // Голубь-Чемпион — пухлый голубь с кубком.
  if (model === "pigeon") {
    return <Pigeon className={className} attacking={attacking} hurt={hurt} skin={skin} />;
  }
  // Крокосамолёт — крокодил с пропеллером и крыльями.
  if (model === "crocplane") {
    return <CrocPlane className={className} attacking={attacking} hurt={hurt} skin={skin} />;
  }

  const s = skin ?? DEFAULT_SKIN;
  const attackClass =
    attacking === "bat"
      ? "ts-attack-bat"
      : attacking === "overhead"
      ? "ts-attack-overhead"
      : "";

  return (
    <svg
      viewBox="0 0 160 260"
      className={`${className} ${attackClass}`}
      style={{
        overflow: "visible",
        filter: hurt
          ? "drop-shadow(0 0 15px #ff3b3b) brightness(1.8) saturate(0.5)"
          : `drop-shadow(0 0 12px ${s.glow})`,
        transition: "filter 0.15s ease-out",
      }}
    >
      <defs>
        <linearGradient id="neonJacket" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={s.jacket1} />
          <stop offset="100%" stopColor={s.jacket2} />
        </linearGradient>
        <linearGradient id="katanaBlade" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={s.blade1} />
          <stop offset="35%" stopColor={s.blade2} />
          <stop offset="55%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={s.blade2} />
        </linearGradient>
      </defs>

      {/* тень */}
      <ellipse cx="80" cy="250" rx="46" ry="8" fill="rgba(0,0,0,0.6)" />

      {/* ноги */}
      <path d="M55 170 L50 240 L70 240 L70 170 Z" fill="#111" />
      <path d="M90 170 L90 240 L110 240 L105 170 Z" fill="#111" />
      <rect x="45" y="235" width="28" height="12" rx="4" fill="#1a1a1a" stroke={s.glow} strokeWidth="2" />
      <rect x="87" y="235" width="28" height="12" rx="4" fill="#1a1a1a" stroke={s.glow} strokeWidth="2" />

      {/* тело */}
      <path d="M45 80 L115 80 L125 170 L35 170 Z" fill="url(#neonJacket)" stroke={s.glow} strokeWidth="3" strokeLinejoin="round" />
      <path d="M80 80 L80 170" stroke={s.glow} strokeWidth="2" opacity="0.8" />
      <path d="M50 110 L70 140" stroke={s.accent} strokeWidth="3" strokeLinecap="round" />
      <path d="M110 110 L90 140" stroke={s.accent} strokeWidth="3" strokeLinecap="round" />

      {/* шея */}
      <rect x="70" y="65" width="20" height="15" fill={s.skinTone} opacity="0.85" />

      {/* голова */}
      <rect x="55" y="20" width="50" height="55" rx="15" fill={s.skinTone} />
      <path d="M50 35 C50 10, 110 10, 110 35 C115 20, 45 20, 50 35 Z" fill="#111" />
      <path d="M60 20 L75 5 L85 20" fill={s.glow} opacity="0.8" />
      <rect x="52" y="38" width="56" height="16" rx="5" fill="#111" stroke={s.accent} strokeWidth="2" />
      <line x1="56" y1="46" x2="104" y2="46" stroke={s.accent} strokeWidth="4" />
      <path d="M70 62 Q80 68 90 60" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* левая рука */}
      <path d="M45 85 L25 140 L35 145 L50 95 Z" fill={s.jacket2} stroke={s.accent} strokeWidth="2" />
      <circle cx="30" cy="142" r="8" fill={s.skinTone} />

      {/* правая рука с катаной */}
      <g className="ts-arm" style={{ transformOrigin: "115px 90px" }}>
        <path d="M115 85 L145 130 L135 138 L110 95 Z" fill={s.jacket2} stroke={s.accent} strokeWidth="2" />
        <circle cx="140" cy="134" r="8" fill={s.skinTone} />

        {/* короткая катана */}
        <g transform="translate(140 134) rotate(42)" style={{ filter: `drop-shadow(0 0 7px ${s.glow})` }}>
          <path d="M -5 5 C -7 -20, -5 -52, 2 -68 C 6 -52, 6 -20, 5 5 Z" fill="url(#katanaBlade)" stroke="#0a2413" strokeWidth="1.5" />
          <path d="M 4 3 C 5 -20, 5 -50, 1 -66" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.95" />
          <path d="M -1 0 C -2 -20, -1 -46, 1 -60" fill="none" stroke="#eafff0" strokeWidth="1" opacity="0.5" />
          <rect x="-13" y="2" width="26" height="6" rx="3" fill="#0d0d0d" stroke={s.glow} strokeWidth="2" />
          <rect x="-5" y="8" width="10" height="28" rx="3" fill="#141414" stroke="#333" strokeWidth="1" />
          <path d="M -5 13 L 5 18 M -5 20 L 5 25 M -5 27 L 5 32" stroke={s.glow} strokeWidth="1.5" opacity="0.7" />
          <rect x="-5" y="34" width="10" height="5" rx="2.5" fill="#0d0d0d" stroke={s.glow} strokeWidth="1.5" />
        </g>
      </g>

      {/* VFX: след удара 1 — широкая горизонтальная дуга (bat) */}
      <path
        className="ts-slash-bat"
        d="M 118 110 Q 230 80 240 145 Q 220 118 118 128 Z"
        fill={s.glow}
        opacity="0"
        style={{ filter: `drop-shadow(0 0 8px ${s.glow})` }}
      />

      {/* VFX: след удара 2 — вертикальный рубящий росчерк (overhead) */}
      <path
        className="ts-slash-overhead"
        d="M 148 40 Q 185 105 162 175 Q 175 102 136 46 Z"
        fill="#eaffec"
        opacity="0"
        style={{ filter: `drop-shadow(0 0 8px ${s.glow})` }}
      />
    </svg>
  );
}
