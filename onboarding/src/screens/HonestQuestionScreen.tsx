import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface HonestQuestionScreenProps {
  lang: AppLanguage;
  onTakeControl: () => void;
}

/**
 * First-time onboarding manifesto screen ("Honest Answer") shown right after
 * tapping "Get started" under "First time in TIME CAPITAL?".
 */
export function HonestQuestionScreen({
  lang,
  onTakeControl
}: HonestQuestionScreenProps) {
  const t = TRANSLATIONS[lang].honestQuestion;

  return (
    <div className="relative z-10 flex flex-1 flex-col">
      {/* Centered clean editorial manifesto */}
      <section className="flex flex-1 flex-col items-center justify-center px-7 text-center">
        <div className="max-w-[330px] space-y-6">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="text-[0.95rem] font-medium leading-relaxed text-white/75"
          >
            {t.lead}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="text-[1.58rem] font-extrabold leading-[1.25] tracking-tight text-white"
          >
            {t.question}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.45, delay: 0.46, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto h-[1px] w-16 bg-gradient-to-r from-transparent via-purple-400/60 to-transparent"
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
            className="text-[0.95rem] font-medium leading-relaxed text-white/85"
          >
            {t.body}{' '}
            <span className="font-extrabold text-red-500">{t.kicker}</span>
          </motion.p>
        </div>
      </section>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.78, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 px-4"
      >
        <button type="button" onClick={onTakeControl} className="tc-btn-primary">
          {t.cta}
        </button>
      </motion.div>
    </div>
  );
}
