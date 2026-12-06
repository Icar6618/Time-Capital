import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChestReward, ChestRewardModal } from './ChestRewardModal';
import { ImageCropModal } from './ImageCropModal';

export interface ProfileAchievement {
  id: string;
  title: string;
  icon: string;
  unlocked: boolean;
  progressText: string;
}

const ACHIEVEMENTS_2_0: ProfileAchievement[] = [
  {
    id: 'first-note',
    title: 'Перша думка',
    icon: '✍️',
    unlocked: true,
    progressText: '1/1'
  },
  {
    id: 'streak-7',
    title: '7 днів вогню',
    icon: '🔥',
    unlocked: false,
    progressText: '1/7'
  },
  {
    id: 'focus-10',
    title: 'Фокус-майстер',
    icon: '⚡',
    unlocked: false,
    progressText: '0/10'
  },
  {
    id: 'capital-100',
    title: 'Капітал часу',
    icon: '🏆',
    unlocked: false,
    progressText: '50/100'
  }
];

interface ProfileModalProps {
  name: string;
  nickname: string;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  joinedYear?: number;
  streakDays: number;
  xp: number;
  xp2xRemainingSec?: number;
  timeBalance: number;
  level: number;
  isProfileCompleted?: boolean;
  onChangeAvatar?: (url: string) => void;
  onChangeBanner?: (url: string) => void;
  onClose: () => void;
  onSettingsClick?: () => void;
  onCompleteProfileClick?: () => void;
  onClaimChestReward?: (reward: ChestReward) => void;
  onOpenSecretAdmin?: () => void;
}

export function ProfileModal({
  name,
  nickname,
  avatarUrl,
  bannerUrl,
  joinedYear = 2026,
  streakDays,
  xp,
  xp2xRemainingSec = 0,
  timeBalance,
  level,
  isProfileCompleted,
  onChangeAvatar,
  onChangeBanner,
  onClose,
  onSettingsClick,
  onCompleteProfileClick,
  onClaimChestReward,
  onOpenSecretAdmin
}: ProfileModalProps) {
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [isChestOpen, setIsChestOpen] = useState(false);
  const [cropDraft, setCropDraft] = useState<{ src: string; mode: 'avatar' | 'banner' } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const levelTapCountRef = useRef(0);
  const levelTapTimerRef = useRef<number | null>(null);

  const handleLevelCardTap = () => {
    levelTapCountRef.current += 1;
    if (levelTapTimerRef.current) window.clearTimeout(levelTapTimerRef.current);
    if (levelTapCountRef.current >= 5) {
      levelTapCountRef.current = 0;
      onOpenSecretAdmin?.();
      return;
    }
    levelTapTimerRef.current = window.setTimeout(() => {
      levelTapCountRef.current = 0;
    }, 3000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCropDraft({ src: url, mode: 'avatar' });
    e.target.value = '';
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCropDraft({ src: url, mode: 'banner' });
    e.target.value = '';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-24 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Scrollable Content with Edge-to-Edge Profile Banner */}
      <div className="relative z-10 flex-1 overflow-y-auto pb-6">
        {/* Profile Cover Header (Шапка профілю) */}
        <div className="relative h-48 w-full overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#2a1154] via-[#16082f] to-[#0b0518]">
          <input
            ref={bannerInputRef}
            type="file"
            accept="image/*"
            onChange={handleBannerChange}
            className="hidden"
          />

          {bannerUrl ? (
            <>
              <img
                src={bannerUrl}
                alt="Шапка профілю"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/55" />
            </>
          ) : (
            <div
              onClick={() => bannerInputRef.current?.click()}
              className="relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden"
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-purple-500/25 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 left-8 h-32 w-32 rounded-full bg-fuchsia-500/15 blur-2xl" />
            </div>
          )}

          {/* Top Floating Actions over Banner: Back (←) & Settings (⚙️) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top,0px),42px)]">
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрити профіль"
              className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/90 backdrop-blur-md transition-colors hover:border-purple-400/60 hover:bg-black/70 hover:text-white"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>

            <button
              type="button"
              onClick={onSettingsClick}
              aria-label="Налаштування"
              className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/90 backdrop-blur-md transition-colors hover:border-purple-400/60 hover:bg-black/70 hover:text-white"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>

          {/* Add Banner Photo Icon Button (only shown when no banner is set) */}
          {!bannerUrl && (
            <button
              type="button"
              onClick={() => bannerInputRef.current?.click()}
              aria-label="Додати фото шапки"
              title="Додати або змінити шапку профілю"
              className="absolute bottom-3 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-purple-300/35 bg-black/55 text-purple-100 shadow-[0_4px_16px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all hover:scale-105 hover:border-purple-300/75 hover:bg-purple-600/45 hover:text-white"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-[#080412] bg-purple-500 text-[0.62rem] font-black leading-none text-white">
                +
              </span>
            </button>
          )}
        </div>

        {/* Overlapping Left-Aligned Avatar + User Info + Sections */}
        <div className="space-y-5 px-5">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="-mt-11 mb-2.5 flex items-end justify-between">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Змінити аватар"
                className="group relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full bg-[#080412] p-1 shadow-[0_6px_24px_rgba(0,0,0,0.65)] transition-transform hover:scale-105"
              >
                <div
                  className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 bg-gradient-to-b from-purple-600/35 to-purple-950/75 shadow-[0_0_24px_rgba(139,92,246,0.3)] ${
                    avatarUrl ? 'border-solid border-purple-400/65' : 'border-dashed border-purple-400/60'
                  }`}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <svg
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-purple-200/80"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  )}
                </div>
                {!avatarUrl && (
                  <span className="absolute bottom-0.5 right-0.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#080412] bg-purple-500 text-xs font-black text-white shadow-md">
                    +
                  </span>
                )}
              </button>
            </div>

            <h1 className="truncate text-[1.22rem] font-extrabold tracking-tight text-white">
              {name}
            </h1>
            <p className="mt-0.5 font-mono text-[0.74rem] font-semibold uppercase tracking-wider text-white/55">
              @{nickname} • РЕЄСТРАЦІЯ: {joinedYear} Р.
            </p>
          </div>

        {/* Complete Profile Card (hidden once completed) */}
        {!isProfileCompleted && (
          <div className="tc-card space-y-3 p-4">
            <div>
              <h2 className="text-[1rem] font-extrabold text-white">Заповніть свій профіль!</h2>
              <p className="mt-0.5 text-[0.72rem] font-bold uppercase tracking-wider text-purple-300/75">
                Додайте фото та мету
              </p>
            </div>
            <button
              type="button"
              onClick={onCompleteProfileClick}
              className="tc-btn-primary py-3 text-[0.78rem]"
            >
              Продовжити
            </button>
          </div>
        )}

        {/* XP Progress Bar to Next Level (above ОГЛЯД) */}
        {(() => {
          const nextLevelXp = level * 500;
          const remainingXp = Math.max(0, nextLevelXp - xp);
          const xpPct = Math.min(100, Math.round((xp / nextLevelXp) * 100));
          return (
            <div className="tc-card space-y-2 p-3.5">
              <div className="flex items-center justify-between text-[0.74rem]">
                <span className="font-extrabold text-white">
                  Lvl {level} → Lvl {level + 1}
                </span>
                <span className="font-mono font-bold text-purple-200">
                  {xp} / {nextLevelXp} XP
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-400 via-violet-400 to-amber-300 shadow-[0_0_12px_rgba(168,85,247,0.55)] transition-all duration-500"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
              <p className="text-[0.68rem] text-white/55">
                {remainingXp > 0
                  ? `До ${level + 1} рівня залишилось ${remainingXp} XP`
                  : `Готово до переходу на ${level + 1} рівень!`}
              </p>
            </div>
          );
        })()}

        {/* Overview (ОГЛЯД) — only real TIME CAPITAL metrics */}
        <div className="space-y-2.5">
          <h3 className="text-[0.75rem] font-extrabold uppercase tracking-widest text-white/55">
            Огляд
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="tc-card flex items-center gap-3 p-3.5">
              <span className="text-xl leading-none">🔥</span>
              <div>
                <p className="font-mono text-[1rem] font-black text-white">{streakDays} день</p>
                <p className="text-[0.68rem] text-white/50">Серія</p>
              </div>
            </div>

            <div
              className={`tc-card flex items-center justify-between gap-2 p-3.5 ${
                xp2xRemainingSec > 0
                  ? 'border-purple-400/60 bg-purple-600/15 shadow-[0_0_18px_rgba(168,85,247,0.28)]'
                  : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl leading-none">⚡</span>
                <div>
                  <p className="font-mono text-[1rem] font-black text-amber-300">{xp} XP</p>
                  <p className="text-[0.68rem] text-white/50">Бали досвіду</p>
                </div>
              </div>
              {xp2xRemainingSec > 0 && (
                <div className="flex flex-col items-end">
                  <span className="rounded-full bg-purple-500/35 px-2 py-0.5 font-mono text-[0.66rem] font-black text-amber-300">
                    2x
                  </span>
                  <span className="mt-0.5 font-mono text-[0.64rem] font-bold text-purple-200">
                    {String(Math.floor(xp2xRemainingSec / 60)).padStart(2, '0')}:
                    {String(xp2xRemainingSec % 60).padStart(2, '0')}
                  </span>
                </div>
              )}
            </div>

            <div className="tc-card flex items-center gap-3 p-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-[0.72rem] font-black text-black">
                $
              </span>
              <div>
                <p className="font-mono text-[1rem] font-black text-amber-200">{timeBalance} $TIME</p>
                <p className="text-[0.68rem] text-white/50">Долар-тайми</p>
              </div>
            </div>

            <div
              onClick={handleLevelCardTap}
              className="tc-card flex cursor-pointer select-none items-center gap-3 p-3.5 transition-transform active:scale-[0.98]"
            >
              <span className="text-xl leading-none">🛡️</span>
              <div>
                <p className="font-mono text-[1rem] font-black text-purple-200">Lvl {level}</p>
                <p className="text-[0.68rem] text-white/50">Рівень</p>
              </div>
            </div>
          </div>
        </div>

        {/* Achievements from 2.0 (ДОСЯГНЕННЯ) */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => setIsAchievementsOpen(true)}
            className="flex w-full cursor-pointer items-center justify-between text-left transition-opacity hover:opacity-85"
          >
            <h3 className="text-[0.75rem] font-extrabold uppercase tracking-widest text-white/55">
              Досягнення
            </h3>
            <span className="flex items-center gap-1.5 text-[0.72rem] font-bold text-purple-300/80">
              <span>1 / 4</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </span>
          </button>

          <div className="grid grid-cols-4 gap-2">
            {ACHIEVEMENTS_2_0.map((ach) => (
              <div
                key={ach.id}
                className={`flex flex-col items-center justify-between rounded-2xl border p-2.5 text-center transition-all ${
                  ach.unlocked
                    ? 'border-purple-400/50 bg-purple-600/20 shadow-[0_0_18px_rgba(139,92,246,0.25)]'
                    : 'border-white/10 bg-white/[0.03] opacity-55'
                }`}
              >
                <span className="text-2xl leading-none">{ach.icon}</span>
                <span className="mt-1.5 line-clamp-2 text-[0.62rem] font-bold leading-tight text-white">
                  {ach.title}
                </span>
                <span className="mt-1 font-mono text-[0.6rem] font-bold text-purple-200/80">
                  {ach.progressText}
                </span>
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>

      {/* Dedicated Achievements Modal */}
      <AnimatePresence>
        {isAchievementsOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[65] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
          >
            <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <button
                type="button"
                onClick={() => setIsAchievementsOpen(false)}
                aria-label="Назад"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white"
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
              <h2 className="text-[1.02rem] font-extrabold tracking-tight text-white">
                Досягнення
              </h2>
              <span className="w-9 text-right font-mono text-[0.75rem] font-bold text-purple-300">
                1/4
              </span>
            </header>

            <div className="flex-1 space-y-2.5 overflow-y-auto px-4 pb-6 pt-4">
              {ACHIEVEMENTS_2_0.map((ach) => (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => {
                    if (ach.unlocked) setIsChestOpen(true);
                  }}
                  className={`tc-card flex w-full items-center justify-between gap-3 p-3.5 text-left ${
                    ach.unlocked
                      ? 'cursor-pointer border-purple-400/50 bg-purple-600/15 hover:bg-purple-600/25'
                      : 'opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-black/40 text-2xl">
                      {ach.icon}
                    </span>
                    <div>
                      <p className="text-[0.92rem] font-extrabold text-white">{ach.title}</p>
                      <p className="font-mono text-[0.72rem] text-purple-200/75">
                        Прогрес: {ach.progressText}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[0.66rem] font-extrabold uppercase ${
                      ach.unlocked
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/10 text-white/50'
                    }`}
                  >
                    {ach.unlocked ? 'Отримано' : 'У процесі'}
                  </span>
                </button>
              ))}
            </div>
            <AnimatePresence>
        {isChestOpen && (
          <ChestRewardModal
            initialBalance={timeBalance}
            onClaim={(reward) => {
              onClaimChestReward?.(reward);
              setIsChestOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isChestOpen && (
          <ChestRewardModal
            initialBalance={timeBalance}
            onClaim={(reward) => {
              onClaimChestReward?.(reward);
              setIsChestOpen(false);
            }}
          />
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
