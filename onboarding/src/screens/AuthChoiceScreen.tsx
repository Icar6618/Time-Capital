import { motion } from 'framer-motion';
import { BackButton } from '../components/BackButton';
import { AppLanguage, TRANSLATIONS } from '../i18n';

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
