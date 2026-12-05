import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface EmailScreenProps {
  lang: AppLanguage;
  email: string;
  onChangeEmail: (val: string) => void;
  onContinueWithEmail: () => void;
  onContinueWithGoogle: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Registration step #3 (after name):
 * matches BirthDateScreen layout — centered title, glass card, bottom CTA.
 */
export function EmailScreen({
  lang,
  email,
  onChangeEmail,
  onContinueWithEmail,
  onContinueWithGoogle
}: EmailScreenProps) {
  const t = TRANSLATIONS[lang].emailStep;
  const [submitted, setSubmitted] = useState(false);

  const isEmailValid = EMAIL_RE.test(email.trim());
  const showError = submitted && !isEmailValid;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!isEmailValid) return;
    onContinueWithEmail();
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

        <div className="tc-card space-y-3.5 p-5">
          <div className="space-y-1.5">
            <div className={`tc-field ${showError ? 'is-error' : ''}`}>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoFocus
                placeholder={t.emailPlaceholder}
                value={email}
                onChange={(e) => onChangeEmail(e.target.value)}
              />
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-white/40"
              >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>

            {showError && (
              <p className="px-1 text-[0.75rem] font-semibold text-rose-400">
                {t.emailError}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 px-1">
            <div className="h-[1px] flex-1 bg-white/10" />
            <span className="text-[0.72rem] font-semibold uppercase tracking-wider text-white/40">
              {t.orDivider}
            </span>
            <div className="h-[1px] flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            onClick={onContinueWithGoogle}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-white/12 bg-black/45 py-3.5 text-[0.86rem] font-bold text-white transition-all hover:border-purple-400/45 hover:bg-white/[0.08] active:translate-y-0.5"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>{t.googleBtn}</span>
          </button>
        </div>
      </motion.section>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="px-4"
      >
        <button type="submit" className="tc-btn-primary">
          {t.continueBtn}
        </button>
      </motion.div>
    </form>
  );
}
