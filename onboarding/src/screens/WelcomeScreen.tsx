import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface WelcomeScreenProps {
  lang: AppLanguage;
  onChangeLang?: (lang: AppLanguage) => void;
  onContinue: () => void;
}

/**
 * Screen #1 of the first launch:
 * big project wordmark in the center and a single "Continue" button at the bottom.
 */
export function WelcomeScreen({ lang, onChangeLang, onContinue }: WelcomeScreenProps) {
  const t = TRANSLATIONS[lang].welcome;

  return (
    <main className="tc-screen">
      {/* soft ambient glow behind the wordmark */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {onChangeLang && (
        <div className="relative z-20 flex justify-center pt-[max(env(safe-area-inset-top,0px),20px)]">
          <div className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/50 p-1 backdrop-blur-md">
            {(
              [
                { code: 'uk', label: '🇺🇦 УКР' },
                { code: 'en', label: '🇺🇸 EN' },
                { code: 'ja', label: '🇯🇵 日本語' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-[0.72rem] font-extrabold transition-all ${
                  lang === opt.code
                    ? 'bg-purple-600 text-white shadow-[0_0_14px_rgba(147,51,234,0.5)]'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <section className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-6">
        <motion.img
          src={`./mascot/${lang === 'uk' ? 'uk' : 'en'}/hello.jpg`}
          alt="Time Capital Mascot"
          initial={{ opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="h-36 w-36 rounded-3xl border border-purple-400/35 object-cover shadow-[0_0_40px_rgba(139,92,246,0.4)]"
        />
        <motion.h1
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="tc-wordmark text-center text-[clamp(2.6rem,13vw,3.6rem)] text-white"
        >
          Time
          <br />
          Capital
        </motion.h1>
      </section>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 px-4"
      >
        <button type="button" onClick={onContinue} className="tc-btn-primary">
          {t.continueBtn}
        </button>
      </motion.div>
    </main>
  );
}
