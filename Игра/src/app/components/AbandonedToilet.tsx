/** Декоративный фон Акта 2: интерьер заброшенного туалета с кафелем, кабинками и грязью. */
import { motion } from "motion/react";

export function AbandonedToilet() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Кафельная стена (верхние 2/3) */}
      <div
        className="absolute inset-x-0 top-0 h-[70%] opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(120,160,150,0.25) 2px, transparent 2px), linear-gradient(90deg, rgba(120,160,150,0.25) 2px, transparent 2px)",
          backgroundSize: "56px 56px",
        }}
      />
      {/* Грязь и потёки на стене */}
      <div
        className="absolute inset-x-0 top-0 h-[70%]"
        style={{
          background:
            "radial-gradient(60% 40% at 20% 10%, rgba(60,80,50,0.5), transparent 70%), radial-gradient(50% 50% at 85% 20%, rgba(40,60,45,0.6), transparent 70%), linear-gradient(180deg, transparent 40%, rgba(20,35,30,0.7))",
        }}
      />

      {/* Ряд туалетных кабинок вдалеке */}
      <div className="absolute bottom-[30%] inset-x-0 flex justify-around items-end h-[42%] opacity-55">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="w-[20%] h-full mx-1 rounded-t-md"
            style={{
              background: "linear-gradient(180deg, rgba(35,55,50,0.9), rgba(15,28,25,0.95))",
              borderLeft: "2px solid rgba(90,120,110,0.4)",
              borderRight: "2px solid rgba(10,20,18,0.8)",
              // одна дверь распахнута для «заброшенности»
              transform: i === 1 ? "perspective(400px) rotateY(-35deg)" : "none",
              transformOrigin: "left",
            }}
          >
            {/* тёмный дверной проём */}
            <div className="w-full h-full rounded-t-md" style={{ boxShadow: "inset 0 0 40px rgba(0,0,0,0.8)" }} />
          </div>
        ))}
      </div>

      {/* Мигающая аварийная лампа */}
      <motion.div
        className="absolute top-6 left-[15%] w-40 h-40 rounded-full blur-3xl"
        style={{ background: "rgba(120,200,160,0.35)" }}
        animate={{ opacity: [0.5, 0.15, 0.6, 0.2, 0.5] }}
        transition={{ duration: 3.5, repeat: Infinity, times: [0, 0.1, 0.2, 0.5, 1] }}
      />

      {/* Трещины на кафеле */}
      <svg className="absolute top-0 right-[10%] w-40 h-56 opacity-30" viewBox="0 0 100 140" fill="none">
        <path d="M50 0 L45 40 L60 55 L40 80 L55 100 L48 140" stroke="rgba(10,20,18,0.9)" strokeWidth="1.5" />
        <path d="M45 40 L25 50 M60 55 L80 60 M40 80 L20 95" stroke="rgba(10,20,18,0.8)" strokeWidth="1" />
      </svg>

      {/* Капающая вода */}
      {[25, 68].map((left) => (
        <motion.div
          key={left}
          className="absolute w-1 rounded-full"
          style={{ left: `${left}%`, top: "18%", background: "rgba(140,200,180,0.7)" }}
          animate={{ height: [0, 14, 14], y: [0, 0, 120], opacity: [0.9, 0.9, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: left * 0.03, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}
