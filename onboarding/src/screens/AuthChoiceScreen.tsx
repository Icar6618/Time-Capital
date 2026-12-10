import { motion } from 'framer-motion';
import { BackButton } from '../components/BackButton';
import { AppLanguage, TRANSLATIONS } from '../i18n';
import { getMascotSrc } from '../../../src/utils/mascot';

interface AuthChoiceScreenProps {
  lang: AppLanguage;
  onBack: () => void;
  onLogin: () => void;
  onStartRegistration: () => void;
}

/**
 * Screen #2: "Already have an account?" → Log in, or "First time in TIME CAPITAL?" → Start.
 */
export function AuthChoiceScreen({ lang, onBack, onLogin, onStartRegistration }: AuthChoiceScreenProps) {
  const t = TRANSLATIONS[lang].authChoice;

  return (
    <main className="tc-screen">
      <div className="px-3">
        <BackButton onClick={onBack} label={TRANSLATIONS[lang].back} />
      </div>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-1 flex-col justify-center gap-7 px-6"
      >
        <div className="flex justify-center">
          <div className="relative">
            <div className="pointer-events-none absolute -inset-3 rounded-full bg-purple-500/30 blur-2xl" />
            <motion.img
              src={getMascotSrc('hello', lang)}
              alt="TIME CAPITAL Mascot"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative h-32 w-32 rounded-[28px] border border-purple-400/40 object-cover shadow-[0_14px_38px_rgba(124,58,237,0.42)]"
            />
          </div>
        </div>

        <div className="space-y-5">
          <h2 className="text-center text-[1.35rem] font-extrabold leading-tight text-white">
            {t.hasAccountTitle}
          </h2>
          <button type="button" onClick={onLogin} className="tc-btn-primary">
            {t.loginBtn}
          </button>
        </div>

        <div className="tc-divider" />

        <div className="space-y-5">
          <h2 className="text-center text-[1.35rem] font-extrabold leading-tight text-white">
            {t.firstTimeTitle}
          </h2>
          <button type="button" onClick={onStartRegistration} className="tc-btn-secondary">
            {t.startBtn}
          </button>
        </div>
      </motion.section>
    </main>
  );
}
