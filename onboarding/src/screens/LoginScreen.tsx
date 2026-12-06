import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { BackButton } from '../components/BackButton';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface LoginScreenProps {
  lang: AppLanguage;
  onBack: () => void;
  onGoRegistration: () => void;
  onQuickLogin?: (email: string) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen({ lang, onBack, onGoRegistration, onQuickLogin }: LoginScreenProps) {
  const t = TRANSLATIONS[lang].login;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isQuickTestAccount = email.trim() === '123' && password === '1234';
  const emailError = submitted && !isQuickTestAccount && !EMAIL_RE.test(email.trim());
  const passwordError = submitted && password.length === 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (isQuickTestAccount) {
      onQuickLogin?.(email.trim());
      return;
    }
    if (!EMAIL_RE.test(email.trim()) || password.length === 0) return;
    onQuickLogin?.(email.trim());
  };

  return (
    <main className="tc-screen">
      <div className="px-3">
        <BackButton onClick={onBack} label={TRANSLATIONS[lang].back} />
      </div>

      <motion.form
        onSubmit={handleSubmit}
        noValidate
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-1 flex-col justify-center gap-5 px-5"
      >
        <header className="text-center">
          <h1 className="tc-wordmark text-[1.7rem] text-white">TIME CAPITAL</h1>
          <p className="mt-2 text-[0.8rem] text-white/55">{t.tagline}</p>
        </header>

        <div className="tc-card space-y-4 p-5">
          <h2 className="text-[1.1rem] font-extrabold text-white">{t.cardTitle}</h2>

          <label className="block space-y-1.5">
            <span className="text-[0.72rem] text-white/55">{t.emailLabel}</span>
            <div className={`tc-field ${emailError ? 'is-error' : ''}`}>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {emailError && <p className="text-[0.7rem] text-rose-400">{t.emailError}</p>}
          </label>

          <label className="block space-y-1.5">
            <span className="text-[0.72rem] text-white/55">{t.passwordLabel}</span>
            <div className={`tc-field ${passwordError ? 'is-error' : ''}`}>
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder={t.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t.hidePassword : t.showPassword}
                className="cursor-pointer text-white/45 hover:text-white"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {showPassword && <path d="M3 3l18 18" />}
                </svg>
              </button>
            </div>
            {passwordError && <p className="text-[0.7rem] text-rose-400">{t.passwordError}</p>}
          </label>
        </div>

        <button type="submit" className="tc-btn-primary">
          {t.submitBtn}
        </button>

        <p className="text-center text-[0.78rem] text-white/50">
          {t.noAccount}{' '}
          <button type="button" onClick={onGoRegistration} className="cursor-pointer font-bold text-purple-300 underline underline-offset-2">
            {t.startLink}
          </button>
        </p>
      </motion.form>
    </main>
  );
}
