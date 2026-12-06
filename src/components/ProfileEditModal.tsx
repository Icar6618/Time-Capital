import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImageCropModal } from './ImageCropModal';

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
  const [password, setPassword] = useState('••••••••');

  const initial = (firstName.trim()[0] || 'T').toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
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

          <label className="block space-y-1">
            <span className="px-1 text-[0.74rem] font-bold text-white/75">Пароль</span>
            <div className="tc-field">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-[0.9rem] text-white focus:outline-none"
              />
            </div>
          </label>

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
            className="w-full cursor-pointer rounded-full border border-rose-500/40 bg-rose-500/10 py-3 text-[0.76rem] font-extrabold uppercase tracking-wider text-rose-400 transition-colors hover:bg-rose-500/20"
          >
            Видалити обліковий запис
          </button>
        </div>
      </div>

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
