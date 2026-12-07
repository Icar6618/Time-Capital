import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';
import { playAppSound, triggerHaptic } from '../../../src/utils/userPrefs';

interface FirstNoteRewardScreenProps {
  lang: AppLanguage;
  onClaim: () => void;
}

export function FirstNoteRewardScreen({ lang, onClaim }: FirstNoteRewardScreenProps) {
  const t = TRANSLATIONS[lang].firstNoteReward;

  useEffect(() => {
    playAppSound('success');
    triggerHaptic('medium');
  }, []);

  return (
    <section className="relative z-10 flex flex-1 min-h-0 flex-col justify-between px-5 pb-2 pt-4">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {/* Celebratory emblem with floating sparkles */}
        <div className="relative mb-6 flex h-36 w-36 items-center justify-center">
          <div className="pointer-events-none absolute inset-0 rounded-full bg-purple-500/25 blur-2xl" />

          {/* Sparkles */}
          <motion.span
            animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-2 top-3 text-lg text-amber-300"
          >
            ✦
          </motion.span>
          <motion.span
            animate={{ scale: [1, 0.8, 1], opacity: [0.9, 0.45, 0.9] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="absolute right-3 top-1 text-xl text-purple-300"
          >
            ✦
          </motion.span>
          <motion.span
            animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.5, 0.95, 0.5] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="absolute bottom-4 left-4 text-sm text-purple-200"
          >
            ✦
          </motion.span>
          <motion.span
            animate={{ scale: [1.1, 0.85, 1.1], opacity: [0.85, 0.5, 0.85] }}
            transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
            className="absolute bottom-3 right-5 text-base text-amber-300"
          >
            ✦
          </motion.span>

          {/* Main floating badge */}
          <motion.div
            initial={{ scale: 0.72, opacity: 0, y: 14 }}
            animate={{ scale: 1, opacity: 1, y: [0, -6, 0] }}
            transition={{
              scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.35 },
              y: { duration: 3, repeat: Infinity, ease: 'easeInOut' }
            }}
            className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-purple-300/40 bg-gradient-to-b from-[#9d6bff]/45 to-[#4c1d95]/75 shadow-[0_14px_40px_rgba(139,92,246,0.55)] backdrop-blur-xl"
          >
            <svg
              width="44"
              height="44"
              viewBox="0 0 24 24"
              fill="none"
              stroke="url(#tcRewardGrad)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <defs>
                <linearGradient id="tcRewardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="url(#tcRewardGrad)" />
            </svg>
          </motion.div>
        </div>

        {/* Title & subtitle */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="text-[1.45rem] font-extrabold tracking-tight text-amber-300 drop-shadow-[0_2px_12px_rgba(251,191,36,0.28)]"
        >
          {t.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
          className="mt-1.5 max-w-xs text-[0.86rem] leading-relaxed text-white/75"
        >
          {t.subtitle}
        </motion.p>

        {/* Two stat cards: Lvl 1 & +100xp */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.25 }}
          className="mt-7 grid w-full max-w-sm grid-cols-2 gap-3"
        >
          {/* Card 1: Lvl 1 */}
          <div className="overflow-hidden rounded-2xl border border-purple-400/45 bg-black/50 shadow-[0_10px_28px_rgba(124,58,237,0.22)]">
            <div className="bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] py-1.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-white">
              {t.levelLabel}
            </div>
            <div className="flex flex-col items-center justify-center gap-1.5 py-4">
              <span className="text-xl">🛡️</span>
              <span className="text-[1.25rem] font-black tracking-tight text-white">
                {t.levelValue}
              </span>
            </div>
          </div>

          {/* Card 2: +100 XP */}
          <div className="overflow-hidden rounded-2xl border border-amber-400/50 bg-black/50 shadow-[0_10px_28px_rgba(245,158,11,0.2)]">
            <div className="bg-gradient-to-r from-amber-400 to-amber-500 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-black">
              {t.xpLabel}
            </div>
            <div className="flex flex-col items-center justify-center gap-1.5 py-4">
              <span className="text-xl">⚡</span>
              <span className="text-[1.25rem] font-black tracking-tight text-amber-300">
                {t.xpValue}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <div className="shrink-0 pt-4">
        <button type="button" onClick={onClaim} className="tc-btn-primary">
          {t.claimBtn}
        </button>
      </div>
    </section>
  );
}
