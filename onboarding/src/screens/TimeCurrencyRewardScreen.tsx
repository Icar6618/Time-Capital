import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface TimeCurrencyRewardScreenProps {
  lang: AppLanguage;
  onContinue: () => void;
}

const FLYING_COINS = [
  { id: 1, delay: 0.25, startX: -20, startY: 20 },
  { id: 2, delay: 0.38, startX: 18, startY: 14 },
  { id: 3, delay: 0.5, startX: -8, startY: 28 },
  { id: 4, delay: 0.62, startX: 24, startY: 22 },
  { id: 5, delay: 0.74, startX: -16, startY: 8 },
  { id: 6, delay: 0.86, startX: 10, startY: 16 }
];

export function TimeCurrencyRewardScreen({ lang, onContinue }: TimeCurrencyRewardScreenProps) {
  const t = TRANSLATIONS[lang].timeRewardStep;
  const [displayBalance, setDisplayBalance] = useState(0);

  useEffect(() => {
    const startDelay = setTimeout(() => {
      let current = 0;
      const interval = setInterval(() => {
        current += 2;
        if (current >= 50) {
          setDisplayBalance(50);
          clearInterval(interval);
        } else {
          setDisplayBalance(current);
        }
      }, 28);
      return () => clearInterval(interval);
    }, 550);

    return () => clearTimeout(startDelay);
  }, []);

  return (
    <section className="relative z-10 flex flex-1 min-h-0 flex-col justify-between px-5 pb-2 pt-2">
      {/* Top-right $TIME balance counter */}
      <div className="flex shrink-0 justify-end">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-black/55 px-3.5 py-1.5 shadow-[0_0_20px_rgba(245,158,11,0.25)] backdrop-blur-md"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-[0.7rem] font-black text-black">
            $
          </span>
          <span className="font-mono text-[0.9rem] font-extrabold text-amber-300">
            {displayBalance}
          </span>
          <span className="text-[0.7rem] font-extrabold tracking-wider text-white/75">$TIME</span>
        </motion.div>
      </div>

      {/* Center: flying $TIME coins + speech card */}
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        {/* Flying coins toward top-right */}
        {FLYING_COINS.map((coin) => (
          <motion.div
            key={coin.id}
            initial={{ opacity: 0, scale: 0.5, x: coin.startX, y: coin.startY }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.6, 1.1, 0.9, 0.5],
              x: [coin.startX, coin.startX + 45, 130],
              y: [coin.startY, coin.startY - 90, -240]
            }}
            transition={{
              delay: coin.delay,
              duration: 0.85,
              times: [0, 0.2, 0.75, 1],
              ease: 'easeInOut'
            }}
            className="pointer-events-none absolute z-30 flex h-7 w-7 items-center justify-center rounded-full border border-amber-200/70 bg-gradient-to-b from-amber-300 to-amber-500 text-xs font-black text-black shadow-[0_0_16px_rgba(251,191,36,0.75)]"
          >
            $
          </motion.div>
        ))}

        {/* Central 3D Volumetric $TIME Coin (above card) */}
        <motion.div
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, y: [0, -6, 0] }}
          transition={{
            scale: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
            y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
          }}
          className="relative mb-7 flex h-28 w-28 items-center justify-center rounded-full border-[4px] border-amber-200/85 bg-gradient-to-br from-yellow-200 via-amber-400 to-orange-600 shadow-[0_9px_0_#b45309,0_22px_48px_rgba(245,158,11,0.55)]"
        >
          <div className="pointer-events-none absolute inset-2 rounded-full border-2 border-amber-700/35 bg-gradient-to-b from-white/25 to-transparent" />
          <span className="relative text-5xl font-black text-amber-950/90 drop-shadow-[0_1px_0_rgba(254,240,138,0.85)]">
            $
          </span>
        </motion.div>

        {/* Speech / Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="tc-card w-full max-w-sm space-y-2.5 p-5 shadow-[0_12px_36px_rgba(124,58,237,0.28)]"
        >
          <h1 className="text-[1.2rem] font-extrabold leading-snug text-white">
            {t.titlePrefix.replace(/\s*—\s*$/, '')}
          </h1>
          <div className="bg-gradient-to-r from-amber-200 via-amber-300 to-orange-400 bg-clip-text text-[1.85rem] font-black leading-none tracking-tight text-transparent drop-shadow-[0_2px_12px_rgba(245,158,11,0.35)]">
            {t.amount}
          </div>
          <p className="pt-1 text-[0.8rem] leading-relaxed text-white/65">{t.desc}</p>
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <div className="shrink-0 pt-3">
        <button type="button" onClick={onContinue} className="tc-btn-primary">
          {t.continueBtn}
        </button>
      </div>
    </section>
  );
}
