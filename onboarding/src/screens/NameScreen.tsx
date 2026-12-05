import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface NameScreenProps {
  lang: AppLanguage;
  firstName: string;
  lastName: string;
  nickname: string;
  onChangeFirstName: (val: string) => void;
  onChangeLastName: (val: string) => void;
  onChangeNickname: (val: string) => void;
  onContinue: () => void;
}

/**
 * Registration step #2 (after birth date / age):
 * matches BirthDateScreen layout — centered title, glass card with inputs, bottom CTA.
 */
export function NameScreen({
  lang,
  firstName,
  lastName,
  nickname,
  onChangeFirstName,
  onChangeLastName,
  onChangeNickname,
  onContinue
}: NameScreenProps) {
  const t = TRANSLATIONS[lang].nameStep;
  const [submitted, setSubmitted] = useState(false);

  const isValid = firstName.trim().length > 0 && lastName.trim().length > 0;
  const showError = submitted && !isValid;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!isValid) return;
    onContinue();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="relative z-10 flex flex-1 flex-col">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-1 flex-col justify-center gap-6 px-6"
      >
        <div className="space-y-2 text-center">
          <h1 className="text-[1.65rem] font-extrabold tracking-tight text-white">
            {t.title}
          </h1>
          <p className="text-[0.88rem] leading-relaxed text-white/65">{t.subtitle}</p>
        </div>

        <div className={`tc-card space-y-3 p-5 transition-colors ${showError ? 'border-rose-400/60' : ''}`}>
          <div className="tc-field">
            <input
              type="text"
              autoComplete="given-name"
              autoFocus
              placeholder={t.firstNamePlaceholder}
              value={firstName}
              onChange={(e) => onChangeFirstName(e.target.value)}
            />
          </div>

          <div className="tc-field">
            <input
              type="text"
              autoComplete="family-name"
              placeholder={t.lastNamePlaceholder}
              value={lastName}
              onChange={(e) => onChangeLastName(e.target.value)}
            />
          </div>

          <div className="tc-field">
            <span className="font-mono text-[0.95rem] font-bold text-purple-300/80">@</span>
            <input
              type="text"
              autoComplete="username"
              placeholder={t.nicknamePlaceholder}
              value={nickname}
              onChange={(e) => onChangeNickname(e.target.value.replace(/^@+/, '').replace(/\s+/g, ''))}
            />
          </div>

          {showError && (
            <p className="px-1 text-[0.75rem] font-semibold text-rose-400">
              {t.errorEmpty}
            </p>
          )}
        </div>
      </motion.section>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-3 px-4"
      >
        <button type="submit" className="tc-btn-primary">
          {t.continueBtn}
        </button>
      </motion.div>
    </form>
  );
}
