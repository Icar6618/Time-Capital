import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface WelcomeScreenProps {
  lang: AppLanguage;
  onChangeLang: (lang: AppLanguage) => void;
  onContinue: () => void;
}

/**
 * Screen #1 of the first launch:
 * language toggle (UK / EN) at the top, big project wordmark in the center,
 * and a single "Continue" button at the bottom.
 */
export function WelcomeScreen({ lang, onChangeLang, onContinue }: WelcomeScreenProps) {
  const t = TRANSLATIONS[lang].welcome;

  return (
    <main className="tc-screen">
      {/* soft ambient glow behind the wordmark */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Top language selector */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex justify-end px-4 pt-1"
      >
        <div
          role="group"
          aria-label="Language"
          className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.05] p-1 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => onChangeLang('uk')}
            className={`cursor-pointer rounded-full px-3.5 py-1 text-[0.72rem] font-extrabold tracking-wider transition-all ${
              lang === 'uk'
                ? 'bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] text-white shadow-[0_4px_14px_rgba(124,58,237,0.5)]'
                : 'text-white/55 hover:text-white'
            }`}
          >
            УКР
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('en')}
            className={`cursor-pointer rounded-full px-3.5 py-1 text-[0.72rem] font-extrabold tracking-wider transition-all ${
              lang === 'en'
                ? 'bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] text-white shadow-[0_4px_14px_rgba(124,58,237,0.5)]'
                : 'text-white/55 hover:text-white'
            }`}
          >
            ENG
          </button>
        </div>
      </motion.div>

      <section className="relative z-10 flex flex-1 items-center justify-center px-6">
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
