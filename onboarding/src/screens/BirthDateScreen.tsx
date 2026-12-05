import { motion } from 'framer-motion';
import { ClockDatePicker, computeAgeFromBirthIso } from '../components/ClockDatePicker';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface BirthDateScreenProps {
  lang: AppLanguage;
  birthDate: string;
  onChangeBirthDate: (iso: string) => void;
  onContinue: () => void;
}

/**
 * First registration step after "Take control":
 * asks "How old are you?" with the signature TIME CAPITAL ClockDatePicker.
 */
export function BirthDateScreen({
  lang,
  birthDate,
  onChangeBirthDate,
  onContinue
}: BirthDateScreenProps) {
  const t = TRANSLATIONS[lang].birthDate;
  const age = computeAgeFromBirthIso(birthDate);

  return (
    <div className="relative z-10 flex flex-1 flex-col">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-1 flex-col justify-center gap-6 px-6"
      >
        <div className="space-y-2 text-center">
          <h1 className="text-[1.65rem] font-extrabold tracking-tight text-white">{t.title}</h1>
          <p className="text-[0.88rem] leading-relaxed text-white/65">{t.subtitle}</p>
        </div>

        <div className="tc-card space-y-3 p-5">
          <span className="block text-[0.72rem] font-bold uppercase tracking-wider text-white/55">
            {t.fieldLabel}
          </span>

          <ClockDatePicker
            value={birthDate}
            onChange={onChangeBirthDate}
            lang={lang}
            label={t.fieldLabel}
            placeholder={t.placeholder}
          />

          {age !== null && (
            <div className="flex items-center justify-between rounded-xl border border-purple-400/25 bg-purple-500/12 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-white/75">{t.ageLabel}</span>
              <span className="font-mono text-sm font-extrabold text-purple-200">
                {t.yearsUk(age)}
              </span>
            </div>
          )}
        </div>
      </motion.section>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="px-4"
      >
        <button
          type="button"
          onClick={onContinue}
          disabled={!birthDate}
          className="tc-btn-primary disabled:cursor-not-allowed disabled:opacity-45"
        >
          {t.continueBtn}
        </button>
      </motion.div>
    </div>
  );
}
