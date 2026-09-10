/** Альтернативный герой — «Бревно»: деревянный чурбан с вырезанным лицом и бейсбольной битой. */
import type { SkinScheme } from "../lib/shopData";

type Props = {
  className?: string;
  /** Тип активного удара: "bat" (боковой), "overhead" (сверху), "whirl" (вихрь), null = покой. */
  attacking?: string | null;
  /** Получил урон (вспышка). */
  hurt?: boolean;
  /** Схема (для свечения обводки — у Бревна тёплое дерево). */
  skin?: SkinScheme;
};

const WOOD_GLOW = "#e0913c";

export function Brevno({ className = "", attacking = null, hurt = false, skin }: Props) {
  const glow = skin?.glow ?? WOOD_GLOW;
  const attackClass =
    attacking === "bat"
      ? "brv-attack-bat"
      : attacking === "overhead"
      ? "brv-attack-overhead"
      : attacking === "whirl"
      ? "brv-attack-whirl"
      : "";

  return (
    <svg
      viewBox="0 0 160 260"
      className={`${className} ${attackClass}`}
      style={{
        overflow: "visible",
        filter: hurt
          ? "drop-shadow(0 0 15px #ff3b3b) brightness(1.8) saturate(0.5)"
          : `drop-shadow(0 0 12px ${glow})`,
        transition: "filter 0.15s ease-out",
      }}
    >
      <defs>
        <linearGradient id="brvWood" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c8863f" />
          <stop offset="45%" stopColor="#a5652b" />
          <stop offset="100%" stopColor="#7a481c" />
        </linearGradient>
        <linearGradient id="brvBat" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#cf9a5a" />
          <stop offset="100%" stopColor="#8a5a26" />
        </linearGradient>
        <radialGradient id="brvEye" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e8e0d0" />
        </radialGradient>
      </defs>

      {/* тень */}
      <ellipse cx="80" cy="252" rx="44" ry="8" fill="rgba(0,0,0,0.6)" />

      {/* ноги — тонкие деревянные, босые ступни */}
      <path d="M68 182 L66 240 L74 240 L76 182 Z" fill="#8a5a26" stroke="#5f3c15" strokeWidth="1.5" />
      <path d="M90 182 L92 240 L100 240 L96 182 Z" fill="#8a5a26" stroke="#5f3c15" strokeWidth="1.5" />
      {/* ступни */}
      <path d="M58 240 Q56 250 66 250 L78 250 Q80 242 74 240 Z" fill="#a5652b" stroke="#5f3c15" strokeWidth="1.5" />
      <path d="M88 240 Q86 250 96 250 L108 250 Q110 242 100 240 Z" fill="#a5652b" stroke="#5f3c15" strokeWidth="1.5" />

      {/* левая рука-сучок у тела (дальняя) */}
      <path d="M104 110 Q124 128 118 158 Q116 130 100 122 Z" fill="#8a5a26" stroke="#5f3c15" strokeWidth="1.5" />

      {/* тело — деревянный чурбан */}
      <rect x="50" y="22" width="58" height="164" rx="26" fill="url(#brvWood)" stroke="#5f3c15" strokeWidth="3" />
      {/* прожилки древесины */}
      <path d="M62 40 Q58 110 64 180" fill="none" stroke="#5f3c15" strokeWidth="2" opacity="0.4" />
      <path d="M96 44 Q100 110 94 178" fill="none" stroke="#5f3c15" strokeWidth="2" opacity="0.35" />
      <ellipse cx="90" cy="150" rx="6" ry="9" fill="none" stroke="#5f3c15" strokeWidth="2" opacity="0.4" />

      {/* лицо, вырезанное в дереве */}
      {/* брови */}
      <path d="M60 62 Q68 58 76 62" fill="none" stroke="#4a2e10" strokeWidth="3" strokeLinecap="round" />
      <path d="M84 62 Q92 58 100 62" fill="none" stroke="#4a2e10" strokeWidth="3" strokeLinecap="round" />
      {/* глаза */}
      <ellipse cx="68" cy="74" rx="9" ry="11" fill="url(#brvEye)" stroke="#4a2e10" strokeWidth="1.5" />
      <ellipse cx="92" cy="74" rx="9" ry="11" fill="url(#brvEye)" stroke="#4a2e10" strokeWidth="1.5" />
      <circle cx="70" cy="76" r="4" fill="#2a1a0a" />
      <circle cx="90" cy="76" r="4" fill="#2a1a0a" />
      <circle cx="71.5" cy="74.5" r="1.3" fill="#fff" />
      <circle cx="91.5" cy="74.5" r="1.3" fill="#fff" />
      {/* нос — вырезан вдоль ствола */}
      <path d="M80 80 L74 108 Q80 114 86 108 Z" fill="#8a5a26" stroke="#4a2e10" strokeWidth="1.5" strokeLinejoin="round" />
      {/* улыбка */}
      <path d="M66 124 Q80 138 96 124" fill="none" stroke="#4a2e10" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M70 126 Q80 133 90 126" fill="#5f3c15" opacity="0.5" />

      {/* дальняя рука-сучок (правая, без биты) */}
      <g style={{ transformOrigin: "108px 118px" }}>
        <path d="M108 112 Q126 130 130 156 Q120 132 104 124 Z" fill="#8a5a26" stroke="#5f3c15" strokeWidth="1.5" />
        <circle cx="130" cy="155" r="6" fill="#a5652b" stroke="#5f3c15" strokeWidth="1.5" />
      </g>

      {/* ближняя рука-сучок с БИТОЙ */}
      <g className="brv-arm" style={{ transformOrigin: "52px 118px" }}>
        <path d="M52 112 Q34 130 30 156 Q40 132 56 124 Z" fill="#8a5a26" stroke="#5f3c15" strokeWidth="1.5" />
        {/* бейсбольная бита */}
        <g transform="translate(32 150) rotate(30)" style={{ filter: `drop-shadow(0 0 6px ${glow})` }}>
          <path d="M -6 -2 C -9 20, -9 62, -4 82 C 0 84, 4 84, 6 82 C 9 62, 5 20, 3 -2 Z" fill="url(#brvBat)" stroke="#5f3c15" strokeWidth="2" />
          {/* рукоять */}
          <rect x="-4" y="-14" width="8" height="14" rx="3" fill="#6f4620" stroke="#4a2e10" strokeWidth="1.5" />
          <path d="M -6 40 Q 0 44 6 40 M -7 54 Q 0 58 7 54 M -7 68 Q 0 72 7 68" fill="none" stroke="#5f3c15" strokeWidth="1.5" opacity="0.5" />
        </g>
      </g>

      {/* VFX: след удара 1 — деревянная дуга (bat) */}
      <path
        className="brv-slash-bat"
        d="M 30 150 Q -50 120 -60 185 Q -40 158 30 168 Z"
        fill={glow}
        opacity="0"
        style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
      />
      {/* VFX: след удара 2 — рубящий сверху (overhead) */}
      <path
        className="brv-slash-overhead"
        d="M 20 30 Q -18 100 6 172 Q -8 100 32 36 Z"
        fill="#ffe6b0"
        opacity="0"
        style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
      />
    </svg>
  );
}
