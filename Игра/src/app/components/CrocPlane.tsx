/** Персонаж «Крокосамолёт» — крокодил-самолёт с пропеллером и крыльями. */
import type { SkinScheme } from "../lib/shopData";

type Props = {
  className?: string;
  attacking?: string | null;
  hurt?: boolean;
  skin?: SkinScheme;
};

const GLOW = "#4ade80";

export function CrocPlane({ className = "", attacking = null, hurt = false, skin }: Props) {
  const glow = skin?.glow ?? GLOW;
  const attackClass =
    attacking === "bat"      ? "cp-attack-bat"      :
    attacking === "overhead" ? "cp-attack-overhead" :
    attacking === "whirl"    ? "cp-attack-whirl"    : "";

  return (
    <svg
      viewBox="0 0 160 260"
      className={`${className} ${attackClass}`}
      style={{
        overflow: "visible",
        filter: hurt
          ? "drop-shadow(0 0 15px #ff3b3b) brightness(1.8) saturate(0.5)"
          : `drop-shadow(0 0 14px ${glow})`,
        transition: "filter 0.15s ease-out",
      }}
    >
      <defs>
        <linearGradient id="cpScales" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4d9e60" />
          <stop offset="50%" stopColor="#2d7a40" />
          <stop offset="100%" stopColor="#1a5c2a" />
        </linearGradient>
        <linearGradient id="cpBelly" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c8e6b0" />
          <stop offset="100%" stopColor="#a0cc80" />
        </linearGradient>
        <linearGradient id="cpMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9ca3af" />
          <stop offset="100%" stopColor="#4b5563" />
        </linearGradient>
        <linearGradient id="cpWing" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#374151" />
          <stop offset="50%" stopColor="#6b7280" />
          <stop offset="100%" stopColor="#374151" />
        </linearGradient>
        <radialGradient id="cpEye" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="60%" stopColor="#ca8a04" />
          <stop offset="100%" stopColor="#78350f" />
        </radialGradient>
      </defs>

      {/* тень */}
      <ellipse cx="80" cy="253" rx="46" ry="7" fill="rgba(0,0,0,0.55)" />

      {/* хвост */}
      <path d="M80 218 Q50 230 34 222 Q48 212 78 208 Z"
        fill="url(#cpScales)" stroke="#1a5c2a" strokeWidth="2" />
      <path d="M76 215 Q52 225 38 220" fill="none" stroke="#4d9e60" strokeWidth="1.5" opacity="0.5" />
      {/* шипы на хвосте */}
      <path d="M74 210 L70 200 L66 210 M62 214 L58 204 L54 213 M50 218 L46 210 L43 218"
        fill="#2d7a40" stroke="#1a5c2a" strokeWidth="1.2" />

      {/* КРЫЛЬЯ-САМОЛЁТ дальнее (правое) */}
      <path d="M106 148 Q148 138 158 155 Q148 165 106 162 Z"
        fill="url(#cpWing)" stroke="#374151" strokeWidth="2" />
      <path d="M106 150 Q144 143 155 156" fill="none" stroke="#9ca3af" strokeWidth="1.5" opacity="0.6" />
      <path d="M108 158 Q140 156 153 160" fill="none" stroke="#9ca3af" strokeWidth="1" opacity="0.4" />
      {/* заклёпки */}
      {[118, 130, 142].map((x, i) => (
        <circle key={i} cx={x} cy={155} r={2} fill="#9ca3af" stroke="#6b7280" strokeWidth="0.8" />
      ))}

      {/* тело крокодила — вертикально */}
      <path d="M50 115 Q46 160 50 210 Q64 220 80 218 Q96 220 110 210 Q114 160 110 115 Z"
        fill="url(#cpScales)" stroke="#1a5c2a" strokeWidth="2.5" />
      {/* брюхо */}
      <path d="M60 120 Q56 165 60 205 Q70 214 80 214 Q90 214 100 205 Q104 165 100 120 Z"
        fill="url(#cpBelly)" stroke="#a0cc80" strokeWidth="1.5" />
      {/* чешуя на спине */}
      {[130, 150, 168, 186].map((y, i) => (
        <path key={i} d={`M106 ${y} L114 ${y - 7} L114 ${y}`} fill="#2d7a40" stroke="#1a5c2a" strokeWidth="1.2" />
      ))}

      {/* КРЫЛО ближнее (левое) — АТАКУЮЩЕЕ */}
      <g className="cp-arm" style={{ transformOrigin: "54px 152px" }}>
        <path d="M54 148 Q12 138 2 155 Q12 165 54 162 Z"
          fill="url(#cpWing)" stroke="#374151" strokeWidth="2" />
        <path d="M54 150 Q16 143 5 156" fill="none" stroke="#9ca3af" strokeWidth="1.5" opacity="0.6" />
        {[42, 30, 18].map((x, i) => (
          <circle key={i} cx={x} cy={155} r={2} fill="#9ca3af" stroke="#6b7280" strokeWidth="0.8" />
        ))}
        {/* бомба на крыле */}
        <ellipse cx="14" cy="162" rx="10" ry="6" fill="url(#cpMetal)" stroke="#374151" strokeWidth="1.5" />
        <path d="M20 162 L26 162" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 158 L10 152 L12 158" fill="#374151" />
      </g>

      {/* ГОЛОВА крокодила */}
      {/* нижняя челюсть */}
      <path d="M48 105 Q52 125 80 128 Q108 125 112 105 Q100 118 80 120 Q60 118 48 105 Z"
        fill="url(#cpScales)" stroke="#1a5c2a" strokeWidth="2" />
      {/* зубы нижние */}
      {[58, 68, 78, 88, 98].map((x, i) => (
        <path key={i} d={`M${x} 120 L${x + 3} 128 L${x + 6} 120`} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
      ))}

      {/* верхняя голова */}
      <path d="M44 68 Q48 48 80 44 Q112 48 116 68 Q118 90 112 105 Q96 115 80 116 Q64 115 48 105 Q42 90 44 68 Z"
        fill="url(#cpScales)" stroke="#1a5c2a" strokeWidth="2.5" />
      {/* ноздри на морде */}
      <ellipse cx="70" cy="72" rx="5" ry="3" fill="#1a5c2a" />
      <ellipse cx="90" cy="72" rx="5" ry="3" fill="#1a5c2a" />
      <circle cx="70" cy="72" r="2" fill="#0a3018" />
      <circle cx="90" cy="72" r="2" fill="#0a3018" />

      {/* глаза — выпуклые, жёлтые */}
      <circle cx="62" cy="62" r="13" fill="#2d7a40" stroke="#1a5c2a" strokeWidth="2" />
      <circle cx="98" cy="62" r="13" fill="#2d7a40" stroke="#1a5c2a" strokeWidth="2" />
      <circle cx="62" cy="62" r="10" fill="url(#cpEye)" />
      <circle cx="98" cy="62" r="10" fill="url(#cpEye)" />
      <ellipse cx="62" cy="63" rx="4" ry="7" fill="#1a0e00" />
      <ellipse cx="98" cy="63" rx="4" ry="7" fill="#1a0e00" />
      <circle cx="60" cy="59" r="2.5" fill="#fff" opacity="0.9" />
      <circle cx="96" cy="59" r="2.5" fill="#fff" opacity="0.9" />

      {/* зубы верхние */}
      {[56, 66, 76, 86, 96].map((x, i) => (
        <path key={i} d={`M${x} 108 L${x + 3} 118 L${x + 6} 108`} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
      ))}
      {/* шипы на голове */}
      <path d="M56 50 L52 38 L60 48 M72 46 L70 32 L78 44 M88 46 L90 32 L96 44 M104 50 L108 38 L100 48"
        fill="#2d7a40" stroke="#1a5c2a" strokeWidth="1.5" strokeLinejoin="round" />

      {/* ПРОПЕЛЛЕР на голове */}
      <g className="cp-propeller" style={{ transformOrigin: "80px 28px" }}>
        {/* ось */}
        <circle cx="80" cy="28" r="6" fill="url(#cpMetal)" stroke="#374151" strokeWidth="2" />
        {/* лопасти */}
        <path d="M80 28 L56 14 Q52 10 56 7 Q60 4 64 10 L80 28 Z"
          fill="url(#cpMetal)" stroke="#374151" strokeWidth="1.5" />
        <path d="M80 28 L104 14 Q108 10 104 7 Q100 4 96 10 L80 28 Z"
          fill="#6b7280" stroke="#374151" strokeWidth="1.5" />
        <path d="M80 28 L80 4 Q80 0 84 2 Q88 4 86 8 L80 28 Z"
          fill="url(#cpMetal)" stroke="#374151" strokeWidth="1.5" />
        <path d="M80 28 L80 52 Q80 56 76 54 Q72 52 74 48 L80 28 Z"
          fill="#6b7280" stroke="#374151" strokeWidth="1.5" />
        {/* центральная шестерня */}
        <circle cx="80" cy="28" r="4" fill="#374151" stroke="#9ca3af" strokeWidth="1.5" />
        <circle cx="80" cy="28" r="2" fill={glow} />
      </g>

      {/* VFX: след крылом/бомбой вбок */}
      <path
        className="cp-slash-bat"
        d="M 4 150 Q -52 122 -60 172 Q -36 148 6 165 Z"
        fill={glow}
        opacity="0"
        style={{ filter: `drop-shadow(0 0 10px ${glow})` }}
      />
      {/* VFX: удар пикированием сверху */}
      <path
        className="cp-slash-overhead"
        d="M 12 28 Q -14 100 4 185 Q -6 100 26 34 Z"
        fill="#a7f3d0"
        opacity="0"
        style={{ filter: `drop-shadow(0 0 10px ${glow})` }}
      />
    </svg>
  );
}
