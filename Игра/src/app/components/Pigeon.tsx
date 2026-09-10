/** Персонаж «Голубь-Чемпион» — пухлый голубь с огромной головой и золотым кубком. */
import type { SkinScheme } from "../lib/shopData";

type Props = {
  className?: string;
  attacking?: string | null;
  hurt?: boolean;
  skin?: SkinScheme;
};

const GLOW = "#ffd700";

export function Pigeon({ className = "", attacking = null, hurt = false, skin }: Props) {
  const glow = skin?.glow ?? GLOW;
  const attackClass =
    attacking === "bat"      ? "pg-attack-bat"      :
    attacking === "overhead" ? "pg-attack-overhead" :
    attacking === "whirl"    ? "pg-attack-whirl"    : "";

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
        <radialGradient id="pgBody" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#b0b8c8" />
          <stop offset="60%" stopColor="#8a94a6" />
          <stop offset="100%" stopColor="#636e82" />
        </radialGradient>
        <radialGradient id="pgHead" cx="45%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#e8c9a0" />
          <stop offset="70%" stopColor="#c9a57a" />
          <stop offset="100%" stopColor="#a07850" />
        </radialGradient>
        <linearGradient id="pgTrophy" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffe066" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id="pgEye" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#6b4c2a" />
          <stop offset="100%" stopColor="#2a1a08" />
        </radialGradient>
      </defs>

      {/* тень */}
      <ellipse cx="80" cy="252" rx="44" ry="7" fill="rgba(0,0,0,0.55)" />

      {/* лапки */}
      <path d="M65 220 L60 242 M60 242 L52 248 M60 242 L60 250 M60 242 L68 248"
        fill="none" stroke="#e07830" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M90 220 L94 242 M94 242 L86 248 M94 242 L94 250 M94 242 L102 248"
        fill="none" stroke="#e07830" strokeWidth="3.5" strokeLinecap="round" />

      {/* хвост */}
      <path d="M40 175 Q20 195 26 215 Q44 190 80 185 Z" fill="#636e82" stroke="#4a5568" strokeWidth="2" />
      <path d="M42 178 Q24 196 30 212" fill="none" stroke="#8a94a6" strokeWidth="1.5" opacity="0.7" />
      <path d="M48 176 Q32 198 38 214" fill="none" stroke="#8a94a6" strokeWidth="1.5" opacity="0.7" />

      {/* тело — пухлый голубь */}
      <ellipse cx="82" cy="186" rx="54" ry="52" fill="url(#pgBody)" stroke="#4a5568" strokeWidth="2.5" />

      {/* перья на груди */}
      <path d="M60 185 Q68 195 76 185 M72 198 Q80 208 88 198 M84 185 Q92 195 100 185"
        fill="none" stroke="#4a5568" strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
      <path d="M66 172 Q74 180 82 172 M78 185 Q86 193 94 185"
        fill="none" stroke="#9aa5b8" strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />

      {/* крыло дальнее */}
      <path d="M126 175 Q148 165 152 190 Q140 188 120 196 Z"
        fill="#7a8499" stroke="#4a5568" strokeWidth="2" />
      <path d="M128 178 Q146 170 150 188" fill="none" stroke="#9aa5b8" strokeWidth="1.5" opacity="0.6" />

      {/* крыло ближнее — АТАКУЮЩЕЕ с кубком */}
      <g className="pg-arm" style={{ transformOrigin: "42px 185px" }}>
        <path d="M42 180 Q18 168 12 192 Q28 190 50 200 Z"
          fill="#8a94a6" stroke="#4a5568" strokeWidth="2" />

        {/* золотой кубок */}
        <g className="pg-trophy" style={{ transformOrigin: "20px 195px" }}>
          {/* чаша */}
          <path d="M10 178 Q4 182 6 192 Q10 198 20 200 Q30 198 34 192 Q36 182 30 178 Z"
            fill="url(#pgTrophy)" stroke="#92400e" strokeWidth="1.5" />
          {/* ручки */}
          <path d="M6 183 Q0 183 2 190 Q4 194 6 192" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M34 183 Q40 183 38 190 Q36 194 34 192" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
          {/* ножка */}
          <rect x="17" y="200" width="6" height="10" rx="2" fill="url(#pgTrophy)" stroke="#92400e" strokeWidth="1.5" />
          {/* основание */}
          <rect x="13" y="208" width="14" height="5" rx="2" fill="url(#pgTrophy)" stroke="#92400e" strokeWidth="1.5" />
          {/* блик */}
          <path d="M10 182 Q16 179 22 181" fill="none" stroke="#fff9c4" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
          {/* звезда наверху кубка */}
          <path d="M20 175 L21.5 179 L26 179 L22.5 181.5 L24 186 L20 183.5 L16 186 L17.5 181.5 L14 179 L18.5 179 Z"
            fill="#ffe066" stroke="#fbbf24" strokeWidth="0.8" style={{ filter: `drop-shadow(0 0 5px ${glow})` }} />
        </g>
      </g>

      {/* шея */}
      <ellipse cx="82" cy="136" rx="20" ry="16" fill="url(#pgBody)" stroke="#4a5568" strokeWidth="2" />
      {/* переливы шеи */}
      <path d="M68 132 Q82 126 96 132" fill="none" stroke="#7b68ee" strokeWidth="3" opacity="0.35" strokeLinecap="round" />
      <path d="M70 140 Q82 134 94 140" fill="none" stroke="#48c774" strokeWidth="2" opacity="0.25" strokeLinecap="round" />

      {/* ОГРОМНАЯ ГОЛОВА */}
      <ellipse cx="82" cy="92" rx="46" ry="52" fill="url(#pgHead)" stroke="#8a6040" strokeWidth="2.5" />

      {/* волосы — короткие тёмные */}
      <path d="M36 82 Q40 36 82 30 Q124 36 128 82 Q110 52 82 50 Q54 52 36 82 Z"
        fill="#2a1a0a" stroke="#1a0e04" strokeWidth="1.5" />
      <path d="M58 46 Q68 38 82 36 Q96 38 106 46" fill="none" stroke="#3d2810" strokeWidth="2" strokeLinecap="round" />

      {/* брови */}
      <path d="M56 72 Q66 66 76 70" fill="none" stroke="#2a1a0a" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M88 70 Q98 66 108 72" fill="none" stroke="#2a1a0a" strokeWidth="3.5" strokeLinecap="round" />

      {/* глаза */}
      <ellipse cx="66" cy="84" rx="10" ry="11" fill="white" stroke="#2a1a0a" strokeWidth="1.5" />
      <ellipse cx="98" cy="84" rx="10" ry="11" fill="white" stroke="#2a1a0a" strokeWidth="1.5" />
      <ellipse cx="67" cy="86" rx="6" ry="7" fill="url(#pgEye)" />
      <ellipse cx="99" cy="86" rx="6" ry="7" fill="url(#pgEye)" />
      <circle cx="65.5" cy="83" r="2" fill="#2a1a0a" />
      <circle cx="97.5" cy="83" r="2" fill="#2a1a0a" />
      <circle cx="63.5" cy="81" r="1.4" fill="#fff" />
      <circle cx="95.5" cy="81" r="1.4" fill="#fff" />

      {/* нос — широкий орлиный */}
      <path d="M78 94 Q82 88 86 94 Q84 100 80 101 Q76 100 78 94 Z"
        fill="#b07840" stroke="#8a5a28" strokeWidth="1.5" />

      {/* рот */}
      <path d="M70 108 Q82 116 94 108" fill="none" stroke="#6b3a20" strokeWidth="2.5" strokeLinecap="round" />

      {/* щёки румяные */}
      <ellipse cx="56" cy="100" rx="9" ry="6" fill="#e07060" opacity="0.3" />
      <ellipse cx="108" cy="100" rx="9" ry="6" fill="#e07060" opacity="0.3" />

      {/* VFX: след кубком вбок */}
      <path
        className="pg-slash-bat"
        d="M 8 185 Q -55 155 -65 210 Q -38 175 10 200 Z"
        fill={glow}
        opacity="0"
        style={{ filter: `drop-shadow(0 0 10px ${glow})` }}
      />
      {/* VFX: удар кубком сверху */}
      <path
        className="pg-slash-overhead"
        d="M 18 40 Q -10 110 8 195 Q -2 108 28 46 Z"
        fill="#fffde7"
        opacity="0"
        style={{ filter: `drop-shadow(0 0 10px ${glow})` }}
      />
    </svg>
  );
}
