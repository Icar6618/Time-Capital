import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImageCropModal } from './ImageCropModal';
import {
  saveAccountPassword,
  verifyAccountPassword,
  verifyBiometricPrompt
} from '../utils/appSecurity';
import { getMascotSrc } from '../utils/mascot';

interface ProfileEditModalProps {
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  onChangeFirstName: (v: string) => void;
  onChangeLastName: (v: string) => void;
  onChangeUsername: (v: string) => void;
  onChangeEmail: (v: string) => void;
  onChangeAvatar?: (url: string) => void;
  onChangeBanner?: (url: string) => void;
  onBack: () => void;
}

export function ProfileEditModal({
  avatarUrl,
  bannerUrl,
  firstName,
  lastName,
  username,
  email,
  onChangeFirstName,
  onChangeLastName,
  onChangeUsername,
  onChangeEmail,
  onChangeAvatar,
  onChangeBanner,
  onBack
}: ProfileEditModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const [cropDraft, setCropDraft] = useState<{ src: string; mode: 'avatar' | 'banner' } | null>(
    null
  );
  // Change Account Password modal
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [currentPwdInput, setCurrentPwdInput] = useState('');
  const [currentPwdBiometricOk, setCurrentPwdBiometricOk] = useState(false);
  const [newPwdInput, setNewPwdInput] = useState('');
  const [confirmPwdInput, setConfirmPwdInput] = useState('');
  const [changePwdError, setChangePwdError] = useState('');
  const [passwordSavedNotice, setPasswordSavedNotice] = useState(false);

  // 4-step Delete Account flow
  const [deleteStep, setDeleteStep] = useState<null | 'confirm1' | 'verify' | 'confirm2' | 'farewell'>(null);
  const [verifyPassword, setVerifyPassword] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [isScanningFingerprint, setIsScanningFingerprint] = useState(false);

  const isUk = (() => {
    try {
      return (localStorage.getItem('tc3_lang') || 'uk') === 'uk';
    } catch {
      return true;
    }
  })();

  const resetDeleteFlow = () => {
    setDeleteStep(null);
    setVerifyPassword('');
    setVerifyError('');
    setIsScanningFingerprint(false);
  };

  const handleSaveNewPassword = () => {
    if (!currentPwdBiometricOk && !verifyAccountPassword(currentPwdInput)) {
      setChangePwdError(
        isUk ? 'Невірний поточний пароль' : 'Incorrect current password'
      );
      return;
    }
    if (newPwdInput.trim().length < 6) {
      setChangePwdError(
        isUk
          ? 'Новий пароль має містити мінімум 6 символів'
          : 'New password must be at least 6 characters'
      );
      return;
    }
    if (newPwdInput !== confirmPwdInput) {
      setChangePwdError(
        isUk ? 'Паролі не співпадають' : 'Passwords do not match'
      );
      return;
    }
    saveAccountPassword(newPwdInput.trim());
    setIsChangePasswordOpen(false);
    setCurrentPwdInput('');
    setCurrentPwdBiometricOk(false);
    setNewPwdInput('');
    setConfirmPwdInput('');
    setChangePwdError('');
    setPasswordSavedNotice(true);
    window.setTimeout(() => setPasswordSavedNotice(false), 2600);
  };

  const handlePasswordVerify = () => {
    if (verifyAccountPassword(verifyPassword)) {
      setVerifyError('');
      setDeleteStep('confirm2');
    } else {
      setVerifyError(
        isUk
          ? 'Невірний пароль. Спробуйте ще раз.'
          : 'Incorrect password. Please try again.'
      );
    }
  };

  const handleFingerprintVerify = async () => {
    setVerifyError('');
    setIsScanningFingerprint(true);
    const ok = await verifyBiometricPrompt({
      email: email || username,
      displayName: firstName || 'Time Capital User'
    });
    setIsScanningFingerprint(false);
    if (ok) {
      setDeleteStep('confirm2');
    } else {
      setVerifyError(
        isUk
          ? 'Сканування відбитка скасовано. Спробуйте ще раз або введіть пароль.'
          : 'Fingerprint verification cancelled. Try again or use your password.'
      );
    }
  };

  const handleFinalDelete = () => {
    setDeleteStep('farewell');
    window.setTimeout(() => {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch {
        // ignore
      }
      window.location.reload();
    }, 1500);
  };

  const initial = (firstName.trim()[0] || 'T').toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-12 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Назад"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 transition-colors hover:border-purple-400/50 hover:text-white"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <h1 className="text-[1.02rem] font-extrabold tracking-tight text-white">Профіль</h1>
        <span className="w-9" />
      </header>

      {/* Scrollable Form */}
      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-5 pb-8 pt-5">
        {/* Banner + Avatar Preview */}
        <div className="space-y-2">
          <input
            ref={bannerInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setCropDraft({ src: URL.createObjectURL(file), mode: 'banner' });
              e.target.value = '';
            }}
            className="hidden"
          />
          <div
            onClick={() => bannerInputRef.current?.click()}
            className="relative flex h-28 w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-purple-400/45 bg-gradient-to-br from-[#2a1154] via-[#16082f] to-[#0b0518] transition-colors hover:border-purple-400/75"
          >
            {bannerUrl ? (
              <img src={bannerUrl} alt="Шапка профілю" className="h-full w-full object-cover" />
            ) : (
              <span className="text-[0.75rem] font-extrabold uppercase tracking-wider text-purple-200/80">
                + Додати шапку профілю
              </span>
            )}
            <span className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-purple-100 backdrop-blur-md">
              📷
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setCropDraft({ src: URL.createObjectURL(file), mode: 'avatar' });
              e.target.value = '';
            }}
            className="hidden"
          />
          <div className="-mt-10 flex items-end justify-between px-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-[#080412] bg-purple-950 text-2xl font-black text-purple-200 shadow-lg"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                initial
              )}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="cursor-pointer pb-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-purple-300 transition-colors hover:text-white"
            >
              Змінити аватар
            </button>
          </div>
        </div>

        {/* Fields */}
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="px-1 text-[0.74rem] font-bold text-white/75">Ім'я</span>
            <div className="tc-field">
              <input
                type="text"
                value={firstName}
                onChange={(e) => onChangeFirstName(e.target.value)}
                className="w-full bg-transparent text-[0.9rem] text-white focus:outline-none"
              />
            </div>
          </label>

          <label className="block space-y-1">
            <span className="px-1 text-[0.74rem] font-bold text-white/75">Прізвище</span>
            <div className="tc-field">
              <input
                type="text"
                value={lastName}
                onChange={(e) => onChangeLastName(e.target.value)}
                className="w-full bg-transparent text-[0.9rem] text-white focus:outline-none"
              />
            </div>
          </label>

          <label className="block space-y-1">
            <span className="px-1 text-[0.74rem] font-bold text-white/75">Ім'я користувача</span>
            <div className="tc-field">
              <input
                type="text"
                value={username}
                onChange={(e) => onChangeUsername(e.target.value.replace(/^@+/, '').replace(/\s+/g, ''))}
                className="w-full bg-transparent text-[0.9rem] text-white focus:outline-none"
              />
            </div>
          </label>

          <div className="space-y-1">
            <span className="px-1 text-[0.74rem] font-bold text-white/75">
              {isUk ? 'Пароль облікового запису' : 'Account Password'}
            </span>
            <div className="tc-field flex items-center justify-between gap-2">
              <span className="select-none text-[0.9rem] tracking-widest text-white/65">
                ••••••••
              </span>
              <button
                type="button"
                onClick={() => {
                  setCurrentPwdInput('');
                  setCurrentPwdBiometricOk(false);
                  setNewPwdInput('');
                  setConfirmPwdInput('');
                  setChangePwdError('');
                  setIsChangePasswordOpen(true);
                }}
                className="cursor-pointer rounded-full border border-purple-400/40 bg-purple-500/15 px-3 py-1 text-[0.72rem] font-extrabold text-purple-200 transition-colors hover:bg-purple-500/25"
              >
                {isUk ? 'Змінити →' : 'Change →'}
              </button>
            </div>
            {passwordSavedNotice && (
              <p className="px-1 text-[0.72rem] font-bold text-emerald-400">
                ✓ {isUk ? 'Пароль облікового запису оновлено' : 'Account password updated'}
              </p>
            )}
          </div>

          <label className="block space-y-1">
            <span className="px-1 text-[0.74rem] font-bold text-white/75">Електронна пошта</span>
            <div className="tc-field">
              <input
                type="email"
                value={email}
                onChange={(e) => onChangeEmail(e.target.value)}
                className="w-full bg-transparent text-[0.9rem] text-white focus:outline-none"
              />
            </div>
          </label>
        </div>

        {/* Bottom Actions */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setVerifyPassword('');
              setVerifyError('');
              setDeleteStep('confirm1');
            }}
            className="w-full cursor-pointer rounded-full border border-rose-500/40 bg-rose-500/10 py-3 text-[0.76rem] font-extrabold uppercase tracking-wider text-rose-400 transition-colors hover:bg-rose-500/20"
          >
            Видалити обліковий запис
          </button>
        </div>
      </div>

      {/* Change Account Password Modal */}
      <AnimatePresence>
        {isChangePasswordOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] mx-auto flex max-w-[430px] items-center justify-center bg-black/80 px-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              className="tc-card w-full max-w-sm space-y-4 border border-white/12 bg-[#120824] p-5"
            >
              <div className="text-center">
                <h2 className="text-[1.05rem] font-extrabold text-white">
                  {isUk ? 'Зміна пароля акаунту' : 'Change Account Password'}
                </h2>
                <p className="mt-1 text-[0.74rem] text-white/55">
                  {isUk
                    ? 'Підтвердіть особу поточним паролем або біометрією, потім задайте новий пароль.'
                    : 'Verify with your current password or biometrics, then set a new password.'}
                </p>
              </div>

              {!currentPwdBiometricOk ? (
                <div className="space-y-2">
                  <div className="tc-field">
                    <input
                      type="password"
                      value={currentPwdInput}
                      onChange={(e) => {
                        setCurrentPwdInput(e.target.value);
                        if (changePwdError) setChangePwdError('');
                      }}
                      placeholder={isUk ? 'Поточний пароль' : 'Current password'}
                      className="w-full bg-transparent text-[0.88rem] text-white placeholder:text-white/35 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await verifyBiometricPrompt({
                        email: email || username,
                        displayName: firstName || 'Time Capital User'
                      });
                      if (ok) {
                        setCurrentPwdBiometricOk(true);
                        setChangePwdError('');
                      }
                    }}
                    className="w-full cursor-pointer rounded-xl border border-purple-400/35 bg-purple-500/15 py-2 text-[0.74rem] font-extrabold text-purple-200 transition-colors hover:bg-purple-500/25"
                  >
                    🔐 {isUk ? 'Або підтвердити біометрією' : 'Or verify with biometrics'}
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-center text-[0.75rem] font-bold text-emerald-300">
                  ✓ {isUk ? 'Особу підтверджено біометрією' : 'Identity verified with biometrics'}
                </div>
              )}

              <div className="space-y-2">
                <div className="tc-field">
                  <input
                    type="password"
                    value={newPwdInput}
                    onChange={(e) => {
                      setNewPwdInput(e.target.value);
                      if (changePwdError) setChangePwdError('');
                    }}
                    placeholder={isUk ? 'Новий пароль (мін. 6 символів)' : 'New password (min 6 chars)'}
                    className="w-full bg-transparent text-[0.88rem] text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
                <div className="tc-field">
                  <input
                    type="password"
                    value={confirmPwdInput}
                    onChange={(e) => {
                      setConfirmPwdInput(e.target.value);
                      if (changePwdError) setChangePwdError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveNewPassword();
                    }}
                    placeholder={isUk ? 'Повторіть новий пароль' : 'Confirm new password'}
                    className="w-full bg-transparent text-[0.88rem] text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
              </div>

              {changePwdError && (
                <p className="px-1 text-center text-[0.74rem] font-semibold text-rose-400">
                  {changePwdError}
                </p>
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsChangePasswordOpen(false)}
                  className="flex-1 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/85"
                >
                  {isUk ? 'Скасувати' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveNewPassword}
                  className="flex-1 cursor-pointer rounded-full bg-purple-600 py-2.5 text-[0.78rem] font-extrabold text-white hover:bg-purple-500"
                >
                  {isUk ? 'Зберегти' : 'Save'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4-Step Delete Account Modal */}
      <AnimatePresence>
        {deleteStep && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] mx-auto flex max-w-[430px] items-center justify-center bg-black/80 px-5 backdrop-blur-md"
          >
            <motion.div
              key={deleteStep}
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="tc-card w-full max-w-sm space-y-4 border border-white/12 bg-[#120824] p-6 text-center shadow-[0_0_50px_rgba(244,63,94,0.22)]"
            >
              {deleteStep === 'confirm1' && (
                <>
                  <img
                    src={getMascotSrc('never_give_up')}
                    alt="Mascot"
                    className="mx-auto h-24 w-24 rounded-2xl border border-rose-500/35 object-cover shadow-[0_0_24px_rgba(244,63,94,0.28)]"
                  />
                  <div className="space-y-1.5">
                    <h2 className="text-[1.1rem] font-extrabold text-white">
                      {isUk ? 'Чи точно ви хочете?' : 'Are you sure?'}
                    </h2>
                    <p className="text-[0.8rem] leading-relaxed text-white/65">
                      {isUk
                        ? 'Видалення облікового запису назавжди зітре всі ваші дані, квести, нотатки, баланс та налаштування.'
                        : 'Deleting your account will permanently erase all your data, quests, notes, balance, and settings.'}
                    </p>
                  </div>
                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={resetDeleteFlow}
                      className="flex-1 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/85 transition-colors hover:bg-white/[0.12]"
                    >
                      {isUk ? 'Скасувати' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteStep('verify')}
                      className="flex-1 cursor-pointer rounded-full border border-rose-500/50 bg-rose-500/20 py-2.5 text-[0.78rem] font-extrabold text-rose-300 transition-colors hover:bg-rose-500/30"
                    >
                      {isUk ? 'Так, продовжити' : 'Yes, continue'}
                    </button>
                  </div>
                </>
              )}

              {deleteStep === 'verify' && (
                <>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/15 text-2xl">
                    🔐
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-[1.05rem] font-extrabold text-white">
                      {isUk ? 'Підтвердження особи' : 'Verify Your Identity'}
                    </h2>
                    <p className="text-[0.76rem] leading-relaxed text-white/60">
                      {isUk
                        ? 'Підтвердіть видалення за відбитком пальця або введіть пароль, який ви вказували при реєстрації.'
                        : 'Confirm deletion using your fingerprint or enter the password you set during registration.'}
                    </p>
                  </div>

                  {/* Fingerprint Button */}
                  <button
                    type="button"
                    disabled={isScanningFingerprint}
                    onClick={handleFingerprintVerify}
                    className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-purple-400/40 bg-purple-500/15 px-4 py-3 text-[0.82rem] font-extrabold text-purple-200 transition-colors hover:bg-purple-500/25 disabled:opacity-60"
                  >
                    <svg
                      width="20"
                      height="20"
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
                    <span>
                      {isScanningFingerprint
                        ? isUk
                          ? 'Сканування відбитка...'
                          : 'Scanning fingerprint...'
                        : isUk
                          ? 'Підтвердити відбитком пальця'
                          : 'Verify with Fingerprint'}
                    </span>
                  </button>

                  <div className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-wider text-white/35">
                    <span className="h-px flex-1 bg-white/10" />
                    <span>{isUk ? 'або пароль' : 'or password'}</span>
                    <span className="h-px flex-1 bg-white/10" />
                  </div>

                  {/* Password Input */}
                  <div className="space-y-2 text-left">
                    <div className="tc-field">
                      <input
                        type="password"
                        value={verifyPassword}
                        onChange={(e) => {
                          setVerifyPassword(e.target.value);
                          if (verifyError) setVerifyError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handlePasswordVerify();
                        }}
                        placeholder={isUk ? 'Пароль при реєстрації' : 'Registration password'}
                        className="w-full bg-transparent text-[0.88rem] text-white placeholder:text-white/35 focus:outline-none"
                      />
                    </div>
                    {verifyError && (
                      <p className="px-1 text-[0.72rem] font-semibold text-rose-400">{verifyError}</p>
                    )}
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={resetDeleteFlow}
                      className="flex-1 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/85 transition-colors hover:bg-white/[0.12]"
                    >
                      {isUk ? 'Скасувати' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={handlePasswordVerify}
                      className="flex-1 cursor-pointer rounded-full bg-purple-600 py-2.5 text-[0.78rem] font-extrabold text-white transition-colors hover:bg-purple-500"
                    >
                      {isUk ? 'Підтвердити' : 'Verify'}
                    </button>
                  </div>
                </>
              )}

              {deleteStep === 'confirm2' && (
                <>
                  <img
                    src={getMascotSrc('no_panic')}
                    alt="Mascot"
                    className="mx-auto h-24 w-24 rounded-2xl border border-rose-500/45 object-cover shadow-[0_0_24px_rgba(244,63,94,0.35)]"
                  />
                  <div className="space-y-1.5">
                    <h2 className="text-[1.14rem] font-black text-white">
                      {isUk ? 'Ви Точно-Точно цього хочете?' : 'Are you Really-Really sure?'}
                    </h2>
                    <p className="text-[0.78rem] leading-relaxed text-white/65">
                      {isUk
                        ? 'Якщо натиснете «Ні» — усе попереднє буде скасовано. Якщо «Так» — обліковий запис буде видалено.'
                        : 'If you tap "No" — everything above will be cancelled. If "Yes" — your account will be deleted.'}
                    </p>
                  </div>
                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={resetDeleteFlow}
                      className="flex-1 cursor-pointer rounded-full border border-white/15 bg-white/[0.08] py-2.5 text-[0.8rem] font-extrabold text-white transition-colors hover:bg-white/[0.15]"
                    >
                      {isUk ? 'Ні' : 'No'}
                    </button>
                    <button
                      type="button"
                      onClick={handleFinalDelete}
                      className="flex-1 cursor-pointer rounded-full border border-rose-500/60 bg-rose-600 py-2.5 text-[0.8rem] font-extrabold text-white shadow-[0_0_24px_rgba(225,29,72,0.45)] transition-colors hover:bg-rose-500"
                    >
                      {isUk ? 'Так' : 'Yes'}
                    </button>
                  </div>
                </>
              )}

              {deleteStep === 'farewell' && (
                <div className="space-y-3 py-4">
                  <img
                    src={getMascotSrc('error_404')}
                    alt="Mascot"
                    className="mx-auto h-24 w-24 rounded-2xl border border-purple-400/35 object-cover"
                  />
                  <h2 className="text-[1.35rem] font-black tracking-tight text-white">
                    {isUk ? 'Ну добре...' : 'Alright then...'}
                  </h2>
                  <p className="text-[0.76rem] text-white/50">
                    {isUk ? 'Повертаємо на самий початок реєстрації' : 'Returning to the start of registration'}
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cropDraft && (
          <ImageCropModal
            imageSrc={cropDraft.src}
            mode={cropDraft.mode}
            onCancel={() => setCropDraft(null)}
            onConfirm={(cropped) => {
              if (cropDraft.mode === 'avatar') onChangeAvatar?.(cropped);
              else onChangeBanner?.(cropped);
              setCropDraft(null);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
