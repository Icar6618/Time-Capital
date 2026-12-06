import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProfileEditModal } from './ProfileEditModal';

interface SettingsModalProps {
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
  onClose: () => void;
}

const ACCOUNT_ITEMS = [
  'Параметри',
  'Профіль',
  'Сповіщення',
  "Зв'язані облікові записи",
  'Налаштування конфіденційності'
];

const SUPPORT_ITEMS = ['Довідковий центр', "Зворотний зв'язок"];

function ChevronRight() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-white/40"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export function SettingsModal({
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
  onClose
}: SettingsModalProps) {
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[60] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/10 px-5 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <span className="w-14" />
        <h1 className="text-[1.02rem] font-extrabold tracking-tight text-white">
          Налаштування
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="w-14 cursor-pointer text-right text-[0.78rem] font-black uppercase tracking-wider text-purple-300 transition-colors hover:text-white"
        >
          Готово
        </button>
      </header>

      {/* Sections */}
      <div className="relative z-10 flex-1 space-y-5 overflow-y-auto px-4 pb-8 pt-4">
        {/* Обліковий запис */}
        <div className="space-y-2">
          <h2 className="px-1 text-[0.76rem] font-extrabold uppercase tracking-wider text-white/60">
            Обліковий запис
          </h2>
          <div className="tc-card divide-y divide-white/8 overflow-hidden">
            {ACCOUNT_ITEMS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (label === 'Профіль') setIsProfileEditOpen(true);
                }}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-[0.9rem] font-bold text-white/90 transition-colors hover:bg-white/[0.04]"
              >
                <span>{label}</span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </div>

        {/* Підписка */}
        <div className="space-y-2">
          <h2 className="px-1 text-[0.76rem] font-extrabold uppercase tracking-wider text-white/60">
            Підписка
          </h2>
          <div className="tc-card overflow-hidden">
            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-[0.9rem] font-bold text-white/90 transition-colors hover:bg-white/[0.04]"
            >
              <span>Вибрати план</span>
              <ChevronRight />
            </button>
          </div>
        </div>

        {/* Підтримка */}
        <div className="space-y-2">
          <h2 className="px-1 text-[0.76rem] font-extrabold uppercase tracking-wider text-white/60">
            Підтримка
          </h2>
          <div className="tc-card divide-y divide-white/8 overflow-hidden">
            {SUPPORT_ITEMS.map((label) => (
              <button
                key={label}
                type="button"
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-[0.9rem] font-bold text-white/90 transition-colors hover:bg-white/[0.04]"
              >
                <span>{label}</span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isProfileEditOpen && (
          <ProfileEditModal
            avatarUrl={avatarUrl}
            bannerUrl={bannerUrl}
            firstName={firstName}
            lastName={lastName}
            username={username}
            email={email}
            onChangeFirstName={onChangeFirstName}
            onChangeLastName={onChangeLastName}
            onChangeUsername={onChangeUsername}
            onChangeEmail={onChangeEmail}
            onChangeAvatar={onChangeAvatar}
            onChangeBanner={onChangeBanner}
            onBack={() => setIsProfileEditOpen(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
