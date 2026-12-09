import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AppLockConfig,
  saveAppLockConfig,
  verifyAccountPassword,
  verifyBiometricPrompt
} from '../utils/appSecurity';

interface AppLockScreenProps {
  config: AppLockConfig;
  email?: string;
  displayName?: string;
  onUnlock: () => void;
}

export function AppLockScreen({
  config,
  email,
  displayName,
  onUnlock
}: AppLockScreenProps) {
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [isScanning, setIsScanning] = useState(false);

  // Forgot PIN reset via account password
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetPassword, setResetPassword] = useState('');
  const [resetError, setResetError] = useState('');

  const isUk = (() => {
    try {
      return (localStorage.getItem('tc3_lang') || 'uk') === 'uk';
    } catch {
      return true;
    }
  })();

  // Cooldown timer after 5 failed attempts
  useEffect(() => {
    if (cooldownSec <= 0) return;
    const id = window.setInterval(() => {
      setCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownSec]);

  const handleBiometric = async () => {
    if (isScanning || cooldownSec > 0) return;
    setErrorMsg('');
    setIsScanning(true);
    const ok = await verifyBiometricPrompt({ email, displayName });
    setIsScanning(false);
    if (ok) {
      onUnlock();
    } else {
      setErrorMsg(
        isUk
          ? 'Біометрія недоступна або скасована. Введіть PIN-код.'
          : 'Biometrics unavailable or cancelled. Please enter your PIN.'
      );
    }
  };

  // Only auto-trigger biometric if real platform WebAuthn is actually available
  useEffect(() => {
    if (!config.biometricEnabled) return;
    let cancelled = false;
    (async () => {
      try {
        if (
          typeof window !== 'undefined' &&
          typeof window.PublicKeyCredential !== 'undefined' &&
          (await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())
        ) {
          if (!cancelled) void handleBiometric();
        }
      } catch {
        // stay locked and wait for PIN
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDigit = (digit: string) => {
    if (cooldownSec > 0 || pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);
    setErrorMsg('');

    if (next.length === 4) {
      if (next === config.pin) {
        window.setTimeout(() => onUnlock(), 120);
      } else {
        const nextFailed = failedAttempts + 1;
        setFailedAttempts(nextFailed);
        if (nextFailed >= 5) {
          setCooldownSec(30);
          setFailedAttempts(0);
          setErrorMsg(
            isUk
              ? 'Забагато спроб. Зачекайте 30 сек.'
              : 'Too many attempts. Wait 30 sec.'
          );
        } else {
          setErrorMsg(
            isUk
              ? `Невірний PIN (${nextFailed}/5)`
              : `Incorrect PIN (${nextFailed}/5)`
          );
        }
        window.setTimeout(() => setPinInput(''), 260);
      }
    }
  };

  const handleBackspace = () => {
    if (cooldownSec > 0 || pinInput.length === 0) return;
    setPinInput((p) => p.slice(0, -1));
  };

  const handleResetPin = () => {
    if (!verifyAccountPassword(resetPassword)) {
      setResetError(
        isUk ? 'Невірний пароль облікового запису' : 'Incorrect account password'
      );
      return;
    }
    saveAppLockConfig({ ...config, enabled: false, pin: '', biometricEnabled: false });
    setIsResetOpen(false);
    onUnlock();
  };

  return (
    <div className="fixed inset-0 z-[220] mx-auto flex max-w-[430px] flex-col items-center justify-between bg-[#080412] px-6 pb-[max(env(safe-area-inset-bottom,0px),28px)] pt-[max(env(safe-area-inset-top,0px),52px)] text-white">
      <div className="pointer-events-none absolute left-1/2 top-24 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/25 blur-3xl" />

      {/* Top Branding */}
      <div className="relative z-10 flex flex-col items-center gap-3 text-center">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl border border-purple-400/35 bg-[#0f0e17] shadow-[0_0_32px_rgba(139,92,246,0.35)]">
          <img src="./logo.png" alt="TIME CAPITAL" className="h-full w-full object-cover" />
        </div>
        <div>
          <p className="text-[0.68rem] font-black uppercase tracking-[0.24em] text-purple-300/80">
            TIME CAPITAL 3.0
          </p>
          <h1 className="mt-1 text-[1.25rem] font-black tracking-tight text-white">
            {isUk ? 'Введіть PIN-код' : 'Enter PIN'}
          </h1>
        </div>

        {/* 4-dot PIN indicator */}
        <div className="mt-3 flex items-center gap-4">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pinInput.length;
            return (
              <motion.div
                key={idx}
                animate={{ scale: filled ? 1.15 : 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className={`h-3.5 w-3.5 rounded-full border transition-colors ${
                  filled
                    ? 'border-purple-300 bg-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.8)]'
                    : 'border-white/25 bg-white/[0.06]'
                }`}
              />
            );
          })}
        </div>

        {/* Error / Cooldown Status */}
        <div className="min-h-[22px] pt-1">
          {cooldownSec > 0 ? (
            <p className="text-[0.76rem] font-bold text-rose-400">
              {isUk
                ? `Спробуйте через ${cooldownSec} сек`
                : `Try again in ${cooldownSec}s`}
            </p>
          ) : errorMsg ? (
            <p className="text-[0.76rem] font-bold text-rose-400">{errorMsg}</p>
          ) : isScanning ? (
            <p className="text-[0.76rem] font-bold text-purple-300">
              {isUk ? 'Очікування біометрії...' : 'Waiting for biometrics...'}
            </p>
          ) : null}
        </div>
      </div>

      {/* Numeric Keypad */}
      <div className="relative z-10 w-full max-w-[290px] space-y-3.5">
        <div className="grid grid-cols-3 gap-3.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={cooldownSec > 0}
              onClick={() => handleDigit(digit)}
              className="flex h-16 cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-[1.45rem] font-extrabold text-white transition-all active:scale-95 active:bg-purple-500/25 disabled:opacity-40"
            >
              {digit}
            </button>
          ))}

          {/* Bottom-left: Biometric button */}
          <button
            type="button"
            disabled={!config.biometricEnabled || cooldownSec > 0 || isScanning}
            onClick={handleBiometric}
            aria-label={isUk ? 'Біометрія' : 'Biometrics'}
            className={`flex h-16 items-center justify-center rounded-2xl border transition-all ${
              config.biometricEnabled
                ? 'cursor-pointer border-purple-400/35 bg-purple-500/15 text-purple-200 active:scale-95 hover:bg-purple-500/25'
                : 'border-transparent bg-transparent text-transparent pointer-events-none'
            }`}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" />
              <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
              <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" />
              <path d="M2 12a10 10 0 0 1 18-6" />
              <path d="M2 16h.01" />
              <path d="M21.8 16c.2-2 .131-5.354 0-6" />
              <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" />
              <path d="M8.65 22c.21-.66.45-1.32.57-2" />
              <path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
            </svg>
          </button>

          {/* Digit 0 */}
          <button
            type="button"
            disabled={cooldownSec > 0}
            onClick={() => handleDigit('0')}
            className="flex h-16 cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-[1.45rem] font-extrabold text-white transition-all active:scale-95 active:bg-purple-500/25 disabled:opacity-40"
          >
            0
          </button>

          {/* Backspace */}
          <button
            type="button"
            disabled={cooldownSec > 0 || pinInput.length === 0}
            onClick={handleBackspace}
            aria-label={isUk ? 'Стерти' : 'Backspace'}
            className="flex h-16 cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/80 transition-all active:scale-95 hover:text-white disabled:opacity-35"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
              <line x1="18" y1="9" x2="12" y2="15" />
              <line x1="12" y1="9" x2="18" y2="15" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setResetPassword('');
            setResetError('');
            setIsResetOpen(true);
          }}
          className="w-full cursor-pointer pt-2 text-center text-[0.76rem] font-bold text-white/45 transition-colors hover:text-purple-300"
        >
          {isUk ? 'Забули PIN-код?' : 'Forgot PIN?'}
        </button>
      </div>

      {/* Forgot PIN Modal */}
      <AnimatePresence>
        {isResetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[230] mx-auto flex max-w-[430px] items-center justify-center bg-black/80 px-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              className="tc-card w-full max-w-sm space-y-4 border border-white/12 bg-[#120824] p-5 text-center"
            >
              <h2 className="text-[1.02rem] font-extrabold text-white">
                {isUk ? 'Скинути PIN-код' : 'Reset PIN'}
              </h2>
              <p className="text-[0.76rem] leading-relaxed text-white/60">
                {isUk
                  ? 'Введіть пароль від облікового запису, щоб вимкнути блокування та увійти.'
                  : 'Enter your account password to disable App Lock and sign in.'}
              </p>
              <div className="space-y-1.5 text-left">
                <div className="tc-field">
                  <input
                    type="password"
                    value={resetPassword}
                    onChange={(e) => {
                      setResetPassword(e.target.value);
                      if (resetError) setResetError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleResetPin();
                    }}
                    placeholder={isUk ? 'Пароль облікового запису' : 'Account password'}
                    className="w-full bg-transparent text-[0.88rem] text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
                {resetError && (
                  <p className="px-1 text-[0.72rem] font-semibold text-rose-400">
                    {resetError}
                  </p>
                )}
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsResetOpen(false)}
                  className="flex-1 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/85"
                >
                  {isUk ? 'Скасувати' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleResetPin}
                  className="flex-1 cursor-pointer rounded-full bg-purple-600 py-2.5 text-[0.78rem] font-extrabold text-white"
                >
                  {isUk ? 'Скинути' : 'Reset'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
