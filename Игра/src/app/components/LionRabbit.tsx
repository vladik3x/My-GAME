/** Альтернативный герой — «Кролик-Лев»: пушистый лайонхед-кролик с гривой и длинными ушами.
 *  Атакует взмахами когтистых лап; «Вихрь» — стремительный прыжок-кувырок. */
import type { SkinScheme } from "../lib/shopData";

type Props = {
  className?: string;
  /** Тип активного удара: "bat" (взмах лапой вбок), "overhead" (удар сверху), "whirl" (вихрь), null = покой. */
  attacking?: string | null;
  /** Получил урон (вспышка). */
  hurt?: boolean;
  /** Схема (для свечения обводки). */
  skin?: SkinScheme;
};

const FUR_GLOW = "#d9c6a8";

// Кольцо гривы вокруг мордочки — набор перекрывающихся «клочков» шерсти.
const MANE = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return { x: 80 + Math.cos(a) * 42, y: 104 + Math.sin(a) * 44, r: 16 + (i % 3) * 3 };
});

export function LionRabbit({ className = "", attacking = null, hurt = false, skin }: Props) {
  const glow = skin?.glow ?? FUR_GLOW;
  const attackClass =
    attacking === "bat"
      ? "bn-attack-bat"
      : attacking === "overhead"
      ? "bn-attack-overhead"
      : attacking === "whirl"
      ? "bn-attack-whirl"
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
        <linearGradient id="bnFur" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9c8b74" />
          <stop offset="55%" stopColor="#7d6d58" />
          <stop offset="100%" stopColor="#5f5142" />
        </linearGradient>
        <radialGradient id="bnFace" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#b6a488" />
          <stop offset="100%" stopColor="#8a7a64" />
        </radialGradient>
        <radialGradient id="bnEye" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#f2c46b" />
          <stop offset="70%" stopColor="#c8963c" />
          <stop offset="100%" stopColor="#8a5f1f" />
        </radialGradient>
      </defs>

      {/* тень */}
      <ellipse cx="80" cy="250" rx="48" ry="8" fill="rgba(0,0,0,0.6)" />

      {/* задние лапки */}
      <ellipse cx="58" cy="236" rx="16" ry="10" fill="#6b5d4c" stroke="#4a3f32" strokeWidth="2" />
      <ellipse cx="102" cy="236" rx="16" ry="10" fill="#6b5d4c" stroke="#4a3f32" strokeWidth="2" />

      {/* уши — длинные, торчат вверх */}
      <g style={{ transformOrigin: "80px 60px" }}>
        <path d="M62 66 C50 20, 54 -4, 66 2 C74 8, 74 44, 72 68 Z" fill="url(#bnFur)" stroke="#4a3f32" strokeWidth="2.5" />
        <path d="M63 58 C56 26, 58 8, 65 12 C69 18, 69 42, 68 60 Z" fill="#c9a3a3" opacity="0.7" />
        <path d="M98 66 C110 20, 106 -4, 94 2 C86 8, 86 44, 88 68 Z" fill="url(#bnFur)" stroke="#4a3f32" strokeWidth="2.5" />
        <path d="M97 58 C104 26, 102 8, 95 12 C91 18, 91 42, 92 60 Z" fill="#c9a3a3" opacity="0.7" />
      </g>

      {/* пушистое тело */}
      <ellipse cx="80" cy="176" rx="56" ry="66" fill="url(#bnFur)" stroke="#4a3f32" strokeWidth="3" />
      {/* клочки шерсти на теле */}
      <path d="M34 170 q-8 8 -2 18 M126 170 q8 8 2 18 M40 210 q-6 8 0 16 M120 210 q6 8 0 16"
        fill="none" stroke="#4a3f32" strokeWidth="2" opacity="0.4" strokeLinecap="round" />

      {/* грива вокруг мордочки */}
      {MANE.map((m, i) => (
        <circle key={i} cx={m.x} cy={m.y} r={m.r} fill="url(#bnFur)" stroke="#4a3f32" strokeWidth="1.5" />
      ))}

      {/* мордочка */}
      <ellipse cx="80" cy="106" rx="34" ry="37" fill="url(#bnFace)" stroke="#4a3f32" strokeWidth="2" />

      {/* глаза — янтарные */}
      <ellipse cx="67" cy="98" rx="9" ry="11" fill="url(#bnEye)" stroke="#4a3f32" strokeWidth="1.5" />
      <ellipse cx="93" cy="98" rx="9" ry="11" fill="url(#bnEye)" stroke="#4a3f32" strokeWidth="1.5" />
      <ellipse cx="67" cy="100" rx="3.5" ry="6" fill="#20140a" />
      <ellipse cx="93" cy="100" rx="3.5" ry="6" fill="#20140a" />
      <circle cx="68.5" cy="96" r="1.6" fill="#fff" />
      <circle cx="94.5" cy="96" r="1.6" fill="#fff" />

      {/* белая мордочка-щёки */}
      <ellipse cx="80" cy="122" rx="20" ry="15" fill="#f2ede2" opacity="0.95" />
      {/* нос */}
      <path d="M74 116 L86 116 L80 124 Z" fill="#c98b8b" stroke="#8a5a5a" strokeWidth="1" />
      {/* рот */}
      <path d="M80 124 L80 129 M80 129 Q73 133 69 129 M80 129 Q87 133 91 129" fill="none" stroke="#4a3f32" strokeWidth="1.8" strokeLinecap="round" />
      {/* усы */}
      <path d="M62 118 L38 112 M62 123 L38 124 M98 118 L122 112 M98 123 L122 124"
        fill="none" stroke="#ece3d2" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />

      {/* дальняя лапа у тела */}
      <g style={{ transformOrigin: "112px 150px" }}>
        <ellipse cx="116" cy="168" rx="13" ry="20" fill="url(#bnFur)" stroke="#4a3f32" strokeWidth="2" transform="rotate(18 116 168)" />
        <path d="M110 182 l3 8 M116 184 l1 9 M122 182 l-2 8" fill="none" stroke="#f2ede2" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* ближняя АТАКУЮЩАЯ лапа с когтями */}
      <g className="bn-arm" style={{ transformOrigin: "48px 150px" }}>
        <ellipse cx="44" cy="170" rx="13" ry="21" fill="url(#bnFur)" stroke="#4a3f32" strokeWidth="2" transform="rotate(-18 44 170)" />
        {/* когти */}
        <path d="M36 186 l-3 10 M43 189 l-1 11 M50 186 l3 10" fill="none" stroke="#f4efe4" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* VFX: след взмаха лапой вбок (bat) — три когтевые полосы */}
      <path
        className="bn-slash-bat"
        d="M 20 150 q -46 -8 -58 30 q 26 -18 60 -12 M 24 162 q -44 0 -54 36 q 26 -20 58 -18"
        fill="none"
        stroke={glow}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0"
        style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
      />
      {/* VFX: удар сверху (overhead) */}
      <path
        className="bn-slash-overhead"
        d="M 30 20 q -20 60 6 150 q -8 -90 26 -146"
        fill="#fff4dc"
        opacity="0"
        style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
      />
    </svg>
  );
}
