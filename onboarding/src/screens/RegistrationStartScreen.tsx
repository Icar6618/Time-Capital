import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface RegistrationStartScreenProps {
  lang: AppLanguage;
}

/**
 * Placeholder for the next step after accepting the life-weeks rules.
 */
export function RegistrationStartScreen({ lang }: RegistrationStartScreenProps) {
  const t = TRANSLATIONS[lang].registration;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center"
    >
      <h1 className="text-[1.5rem] font-extrabold text-white">{t.title}</h1>
      <p className="text-[0.85rem] text-white/55">{t.subtitle}</p>
    </motion.section>
  );
}
