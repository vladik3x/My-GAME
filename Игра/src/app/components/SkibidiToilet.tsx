/** SVG-модель врага «Скибиди-туалет» по референс-фото — злая, агрессивная версия. */

type Props = {
  className?: string;
  /** Цвет свечения глаз/угрозы. */
  glow?: string;
  /** Замахивается оружием (вантузом) для удара. */
  attacking?: boolean;
  /** Показывать ли оружие (вантуз). */
  weapon?: boolean;
  style?: React.CSSProperties;
};

export function SkibidiToilet({ className = "", glow = "#ff2b2b", attacking = false, weapon = true, style }: Props) {
  return (
    <svg
      viewBox="0 0 200 280"
      className={`${className} ${attacking ? "en-weapon-attack" : ""}`}
      style={{ overflow: "visible", ...style }}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="porcelain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c4ccd6" />
        </linearGradient>
        <linearGradient id="plungerStick" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a4a24" />
          <stop offset="0.5" stopColor="#b07838" />
          <stop offset="1" stopColor="#7a4a24" />
        </linearGradient>
        <radialGradient id="plungerCup" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#c0342b" />
          <stop offset="1" stopColor="#6e130d" />
        </radialGradient>
        <radialGradient id="bowlDark" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#1a1420" />
          <stop offset="1" stopColor="#050308" />
        </radialGradient>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e7a878" />
          <stop offset="1" stopColor="#b9754a" />
        </linearGradient>
        <radialGradient id="eyeGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={glow} />
          <stop offset="1" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>

      {/* Тень на полу */}
      <ellipse cx="100" cy="270" rx="66" ry="10" fill="rgba(0,0,0,0.45)" />

      {/* Основание-пьедестал */}
      <path d="M78 250 h44 l8 16 h-60 z" fill="url(#porcelain)" stroke="#8a94a1" strokeWidth="2" />
      <rect x="72" y="238" width="56" height="18" rx="6" fill="url(#porcelain)" stroke="#8a94a1" strokeWidth="2" />

      {/* Сливной бачок сзади */}
      <rect x="46" y="70" width="108" height="72" rx="12" fill="url(#porcelain)" stroke="#8a94a1" strokeWidth="2.5" />
      <rect x="58" y="60" width="84" height="18" rx="6" fill="url(#porcelain)" stroke="#8a94a1" strokeWidth="2" />

      {/* Поднятая крышка за головой */}
      <ellipse cx="100" cy="96" rx="58" ry="66" fill="url(#porcelain)" stroke="#8a94a1" strokeWidth="2.5" />
      <ellipse cx="100" cy="96" rx="42" ry="50" fill="#aeb7c2" />
      {/* болты крепления крышки */}
      <circle cx="66" cy="150" r="5" fill="#9aa3af" stroke="#767f8b" strokeWidth="1.5" />
      <circle cx="134" cy="150" r="5" fill="#9aa3af" stroke="#767f8b" strokeWidth="1.5" />

      {/* Чаша унитаза */}
      <path
        d="M40 168 q60 40 120 0 q-6 60 -60 62 q-54 -2 -60 -62 z"
        fill="url(#porcelain)"
        stroke="#8a94a1"
        strokeWidth="2.5"
      />
      {/* Обод сиденья */}
      <ellipse cx="100" cy="170" rx="72" ry="26" fill="url(#porcelain)" stroke="#8a94a1" strokeWidth="3" />
      <ellipse cx="100" cy="170" rx="52" ry="16" fill="url(#bowlDark)" />

      {/* ===== ЗЛАЯ ГОЛОВА ===== */}
      <g>
        {/* аура угрозы вокруг головы */}
        <circle cx="100" cy="120" r="52" fill="url(#eyeGlow)" opacity="0.25" />

        {/* шея, уходящая в чашу */}
        <path d="M82 158 q18 16 36 0 l-2 18 q-16 10 -32 0 z" fill="url(#skin)" />
        {/* лицо */}
        <path
          d="M70 118 q0 -46 30 -46 q30 0 30 46 q0 34 -30 44 q-30 -10 -30 -44 z"
          fill="url(#skin)"
          stroke="#8a5230"
          strokeWidth="2"
        />
        {/* волосы */}
        <path d="M68 96 q4 -34 32 -34 q28 0 32 34 q-14 -14 -32 -12 q-18 -2 -32 12 z" fill="#2a1c14" />
        <path d="M70 92 q10 -8 30 -8 q20 0 30 8" stroke="#1a110c" strokeWidth="2" fill="none" />

        {/* злые сдвинутые брови */}
        <path d="M74 100 L96 110" stroke="#2a1810" strokeWidth="6" strokeLinecap="round" />
        <path d="M126 100 L104 110" stroke="#2a1810" strokeWidth="6" strokeLinecap="round" />

        {/* прищуренные светящиеся глаза */}
        <path d="M78 112 q10 -6 20 2 q-10 6 -20 -2 z" fill="#fff" />
        <path d="M122 112 q-10 -6 -20 2 q10 6 20 -2 z" fill="#fff" />
        <circle cx="88" cy="113" r="4.5" fill={glow} />
        <circle cx="112" cy="113" r="4.5" fill={glow} />
        <circle cx="88" cy="113" r="2" fill="#3a0000" />
        <circle cx="112" cy="113" r="2" fill="#3a0000" />

        {/* морщины ярости на переносице */}
        <path d="M98 106 L100 116 M102 106 L100 116" stroke="#8a5230" strokeWidth="1.5" strokeLinecap="round" />

        {/* оскал с зубами */}
        <path d="M82 132 q18 20 36 0 q-18 -8 -36 0 z" fill="#3a0d0d" stroke="#5a1414" strokeWidth="1.5" />
        <g fill="#f5efe0">
          <rect x="86" y="131" width="5" height="7" rx="1" />
          <rect x="93" y="132" width="5" height="8" rx="1" />
          <rect x="101" y="132" width="5" height="8" rx="1" />
          <rect x="108" y="131" width="5" height="7" rx="1" />
        </g>
        {/* нижние клыки */}
        <path d="M90 139 l2 5 l2 -5 z M106 139 l2 5 l2 -5 z" fill="#f5efe0" />
      </g>

      {/* ===== РУКА С ВАНТУЗОМ (оружие врага) ===== */}
      {weapon && (
      <g className="en-weapon" style={{ transformOrigin: "150px 175px" }}>
        {/* плечо-рука тянется из чаши */}
        <path d="M132 172 q28 -6 46 -34 l12 10 q-20 32 -52 40 z" fill="url(#skin)" stroke="#8a5230" strokeWidth="2" />
        {/* кисть */}
        <circle cx="182" cy="140" r="11" fill="url(#skin)" stroke="#8a5230" strokeWidth="2" />
        {/* деревянная рукоять вантуза */}
        <rect
          x="178"
          y="70"
          width="9"
          height="74"
          rx="4"
          fill="url(#plungerStick)"
          stroke="#5a3417"
          strokeWidth="1.5"
          transform="rotate(18 182 110)"
        />
        {/* резиновая присоска */}
        <g transform="rotate(18 182 110)">
          <path d="M168 66 q14 -20 28 0 q-2 16 -14 16 q-12 0 -14 -16 z" fill="url(#plungerCup)" stroke="#4a0d09" strokeWidth="2" />
          <ellipse cx="182" cy="66" rx="16" ry="5" fill="#8a1a12" stroke="#4a0d09" strokeWidth="1.5" />
        </g>
      </g>
      )}

      {/* капли/грязь на фарфоре для «злого» вида */}
      <circle cx="150" cy="120" r="3" fill="rgba(80,110,90,0.5)" />
      <circle cx="52" cy="132" r="2.5" fill="rgba(80,110,90,0.5)" />
      <path d="M156 128 q2 10 -2 18" stroke="rgba(80,110,90,0.4)" strokeWidth="2" fill="none" />
    </svg>
  );
}
