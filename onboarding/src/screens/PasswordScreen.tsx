import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface PasswordScreenProps {
  lang: AppLanguage;
  password: string;
  onChangePassword: (val: string) => void;
  onContinue: () => void;
}

const MIN_PASSWORD_LEN = 8;

/**
 * Registration step #4 (after email):
 * matches BirthDateScreen layout — centered title, glass card, bottom CTA.
 */
export function PasswordScreen({
  lang,
  password,
  onChangePassword,
  onContinue
}: PasswordScreenProps) {
  const t = TRANSLATIONS[lang].passwordStep;
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isValid = password.length >= MIN_PASSWORD_LEN;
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

        <div className="tc-card space-y-2 p-5">
          <div className={`tc-field ${showError ? 'is-error' : ''}`}>
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              autoFocus
              placeholder={t.placeholder}
              value={password}
              onChange={(e) => onChangePassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t.hidePassword : t.showPassword}
              className="cursor-pointer text-purple-300/80 transition-colors hover:text-purple-200"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
                {showPassword && <path d="M3 3l18 18" />}
              </svg>
            </button>
          </div>

          {showError && (
            <p className="px-1 text-[0.75rem] font-semibold text-rose-400">
              {t.tooShortError}
            </p>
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
          type="submit"
          disabled={!isValid && !submitted}
          className={`tc-btn-primary ${!isValid ? 'opacity-50' : ''}`}
        >
          {t.continueBtn}
        </button>
      </motion.div>
    </form>
  );
}
