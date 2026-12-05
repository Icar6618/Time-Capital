import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface ProfileCreatedScreenProps {
  lang: AppLanguage;
  onContinue: () => void;
}

export function ProfileCreatedScreen({ lang, onContinue }: ProfileCreatedScreenProps) {
  const t = TRANSLATIONS[lang].profileCreatedStep;

  return (
    <section className="relative z-10 flex flex-1 min-h-0 flex-col justify-between px-5 pb-2 pt-4">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {/* Celebratory Green Checkmark Emblem (on top) */}
        <div className="relative mb-7 flex h-32 w-32 items-center justify-center">
          <div className="pointer-events-none absolute inset-0 rounded-full bg-emerald-500/25 blur-2xl" />

          <motion.span
            animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-2 top-2 text-lg text-emerald-300"
          >
            ✦
          </motion.span>
          <motion.span
            animate={{ scale: [1.1, 0.8, 1.1], opacity: [0.9, 0.45, 0.9] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            className="absolute right-2 top-3 text-xl text-purple-300"
          >
            ✦
          </motion.span>
          <motion.span
            animate={{ scale: [0.8, 1.15, 0.8], opacity: [0.5, 0.95, 0.5] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            className="absolute bottom-3 right-3 text-base text-emerald-200"
          >
            ✦
          </motion.span>

          <motion.div
            initial={{ scale: 0.65, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, y: [0, -5, 0] }}
            transition={{
              scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
            }}
            className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-emerald-400/45 bg-gradient-to-b from-emerald-500/30 to-emerald-900/60 shadow-[0_14px_40px_rgba(16,185,129,0.4)] backdrop-blur-xl"
          >
            <svg
              width="44"
              height="44"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4ade80"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </motion.div>
        </div>

        {/* Glass Card (without bottom diamond pointer) */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="tc-card w-full max-w-xs p-5 shadow-[0_12px_36px_rgba(124,58,237,0.28)]"
        >
          <h1 className="text-[1.18rem] font-extrabold leading-snug tracking-tight text-white">
            {t.title}
          </h1>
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
