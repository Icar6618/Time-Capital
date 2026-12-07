import { useEffect, useRef, useState } from 'react';
import {
  AVATAR_FRAMES,
  AvatarFrameDef,
  BANNER_FRAME_CHANGED_EVENT,
  FRAME_CHANGED_EVENT,
  getEquippedBannerFrameId,
  getEquippedFrame
} from '../data/avatarFrames';
import { AnimatePresence, motion } from 'framer-motion';
import { ChestReward, ChestRewardModal } from './ChestRewardModal';
import { ImageCropModal } from './ImageCropModal';
import {
  ALL_COLLECTIBLE_TIERS_BY_CATEGORY,
  type AppLanguage,
  type CollectibleCardTier,
  type CollectibleCategory
} from '../data/collectibleAwards';
import {
  BADGE_CATEGORY_LABELS,
  loadTieredBadges,
  type BadgeCategory
} from '../data/tieredAchievements';
import timeRegularityImg from '../assets/awards/vectors/time-regularity.jpg';
import financeStreamsImg from '../assets/awards/vectors/finance-streams.jpg';
import audioReportsImg from '../assets/awards/vectors/audio-reports.jpg';
import templatesStructureImg from '../assets/awards/vectors/templates-structure.jpg';
import ideasInsightsImg from '../assets/awards/vectors/ideas-insights.jpg';
import mediaVisualImg from '../assets/awards/vectors/media-visual.jpg';
import dailyMissionImg from '../assets/awards/vectors/daily-mission.jpg';

export interface ProfileAchievement {
  id: string;
  category: CollectibleCategory;
  title: string;
  subtitle: string;
  image: string;
  unlocked: boolean;
  unlockedCount: number;
  progressText: string;
}

const ACHIEVEMENTS_2_0: ProfileAchievement[] = [
  {
    id: 'ideas-insights',
    category: 'ideas',
    title: 'Ідеї та інсайти',
    subtitle: 'Нотатки, думки та бізнес-ідеї',
    image: ideasInsightsImg,
    unlocked: false,
    unlockedCount: 0,
    progressText: '0/10'
  },
  {
    id: 'time-regularity',
    category: 'days',
    title: 'Час і регулярність',
    subtitle: 'Стабільні серії днів у фокусі',
    image: timeRegularityImg,
    unlocked: false,
    unlockedCount: 0,
    progressText: '0/10'
  },
  {
    id: 'finance-streams',
    category: 'streams',
    title: 'Фінансові потоки',
    subtitle: 'Облік доходів, витрат і балансу',
    image: financeStreamsImg,
    unlocked: false,
    unlockedCount: 0,
    progressText: '0/10'
  },
  {
    id: 'daily-mission',
    category: 'missions',
    title: 'Щоденні місії',
    subtitle: 'Виконання життєвих викликів',
    image: dailyMissionImg,
    unlocked: false,
    unlockedCount: 0,
    progressText: '0/10'
  },
  {
    id: 'templates-structure',
    category: 'templates',
    title: 'Структура дня',
    subtitle: 'Ідеальний ритм і шаблони дня',
    image: templatesStructureImg,
    unlocked: false,
    unlockedCount: 0,
    progressText: '0/10'
  },
  {
    id: 'audio-reports',
    category: 'audio',
    title: 'Аудіо-звіти',
    subtitle: 'Голосові нотатки та капсули',
    image: audioReportsImg,
    unlocked: false,
    unlockedCount: 0,
    progressText: '0/10'
  },
  {
    id: 'media-visual',
    category: 'media',
    title: 'Медіа-архів',
    subtitle: 'Фото та відео спогади в Історії',
    image: mediaVisualImg,
    unlocked: false,
    unlockedCount: 0,
    progressText: '0/10'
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
  const [achievementsTab, setAchievementsTab] = useState<'cards' | 'badges'>('cards');
  const [activeAwardVector, setActiveAwardVector] = useState<ProfileAchievement | null>(null);
  const [cardLang, setCardLang] = useState<AppLanguage>('uk');
  const [previewCard, setPreviewCard] = useState<{
    tier: CollectibleCardTier;
    unlocked: boolean;
  } | null>(null);
  const [isChestOpen, setIsChestOpen] = useState(false);
  const [cropDraft, setCropDraft] = useState<{ src: string; mode: 'avatar' | 'banner' } | null>(
    null
  );
  const [equippedAvatarFrame, setEquippedAvatarFrame] = useState<AvatarFrameDef | null>(() =>
    getEquippedFrame()
  );
  const [equippedBannerFrame, setEquippedBannerFrame] = useState<AvatarFrameDef | null>(() => {
    const id = getEquippedBannerFrameId();
    return id ? AVATAR_FRAMES.find((f) => f.id === id) || null : null;
  });

  useEffect(() => {
    const syncAvatar = () => setEquippedAvatarFrame(getEquippedFrame());
    const syncBanner = () => {
      const id = getEquippedBannerFrameId();
      setEquippedBannerFrame(id ? AVATAR_FRAMES.find((f) => f.id === id) || null : null);
    };
    window.addEventListener(FRAME_CHANGED_EVENT, syncAvatar);
    window.addEventListener(BANNER_FRAME_CHANGED_EVENT, syncBanner);
    return () => {
      window.removeEventListener(FRAME_CHANGED_EVENT, syncAvatar);
      window.removeEventListener(BANNER_FRAME_CHANGED_EVENT, syncBanner);
    };
  }, []);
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
        {/* Profile Cover Header (Шапка профілю — rounded card matching Try-On Preview) */}
        <div
          className="relative mx-3 mt-[max(env(safe-area-inset-top,0px),14px)] h-44 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#2a1154] via-[#16082f] to-[#0b0518]"
          style={
            equippedBannerFrame
              ? { boxShadow: equippedBannerFrame.glowStyle }
              : undefined
          }
        >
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

          {/* Equipped Banner Frame Overlay (Full 4-sided animated border + effects matching Store) */}
          {equippedBannerFrame && (
            <>
              {/* 4-sided rounded gradient border frame */}
              <div
                className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-2xl"
                style={{
                  padding: '3.5px',
                  WebkitMask:
                    'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude'
                }}
              >
                <div
                  className={`absolute inset-[-40%] ${
                    equippedBannerFrame.animationTier === 'super'
                      ? 'animate-[spin_3s_linear_infinite]'
                      : equippedBannerFrame.animationTier === 'cool'
                        ? 'animate-[spin_4.5s_linear_infinite]'
                        : ''
                  }`}
                  style={{
                    background: equippedBannerFrame.ringStyle
                  }}
                />
              </div>

              {/* Outer glow */}
              <div
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  boxShadow: `inset 0 0 16px rgba(0,0,0,0.25), ${equippedBannerFrame.glowStyle}`
                }}
              />

              {/* Light-sweep blik on Medium frames */}
              {equippedBannerFrame.rarity === 'medium' && (
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  style={{ animation: 'tcBannerSweep 3s linear infinite' }}
                />
              )}

              {/* Glowing corner dots on Rare & Super-Rare frames */}
              {(equippedBannerFrame.rarity === 'rare' ||
                equippedBannerFrame.rarity === 'mythic') && (
                <>
                  <span className="pointer-events-none absolute left-2 top-2 z-20 h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047] animate-pulse" />
                  <span className="pointer-events-none absolute right-2 top-2 z-20 h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047] animate-pulse" />
                  <span className="pointer-events-none absolute bottom-2 left-2 z-20 h-2 w-2 rounded-full bg-purple-300 shadow-[0_0_8px_#d8b4fe] animate-pulse" />
                  <span className="pointer-events-none absolute bottom-2 right-2 z-20 h-2 w-2 rounded-full bg-purple-300 shadow-[0_0_8px_#d8b4fe] animate-pulse" />
                </>
              )}

              {/* Top center crown on Super-Rare */}
              {equippedBannerFrame.rarity === 'mythic' && (
                <span className="pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2 text-base drop-shadow-[0_0_10px_rgba(251,191,36,0.95)]">
                  👑
                </span>
              )}

              {/* Badge emoji bottom-right */}
              {equippedBannerFrame.badgeEmoji && (
                <span className="pointer-events-none absolute bottom-2.5 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/65 text-sm shadow-lg backdrop-blur-md">
                  {equippedBannerFrame.badgeEmoji}
                </span>
              )}
            </>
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
                style={
                  equippedAvatarFrame
                    ? {
                        background: equippedAvatarFrame.ringStyle,
                        boxShadow: equippedAvatarFrame.glowStyle
                      }
                    : undefined
                }
                className={`group relative z-20 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 ${
                  equippedAvatarFrame
                    ? 'p-[3.5px]'
                    : 'bg-[#080412] p-1 shadow-[0_6px_24px_rgba(0,0,0,0.65)]'
                }`}
              >
                <div
                  className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-purple-600/35 to-purple-950/75 ${
                    equippedAvatarFrame
                      ? 'border-2 border-[#080412]'
                      : avatarUrl
                      ? 'border-2 border-solid border-purple-400/65 shadow-[0_0_24px_rgba(139,92,246,0.3)]'
                      : 'border-2 border-dashed border-purple-400/60 shadow-[0_0_24px_rgba(139,92,246,0.3)]'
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
                {equippedAvatarFrame?.badgeEmoji && (
                  <span className="absolute -right-1 -top-1 z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#080412] bg-[#160b2c] text-sm shadow-lg">
                    {equippedAvatarFrame.badgeEmoji}
                  </span>
                )}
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
            <span className="flex items-center text-white/40 transition-colors group-hover:text-white/75">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </span>
          </button>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {ACHIEVEMENTS_2_0.map((ach) => (
              <button
                key={ach.id}
                type="button"
                onClick={() => setIsAchievementsOpen(true)}
                className={`flex w-[92px] shrink-0 cursor-pointer flex-col items-center justify-between rounded-2xl border p-2 text-center transition-all ${
                  ach.unlocked
                    ? 'border-purple-400/50 bg-purple-600/20 shadow-[0_0_18px_rgba(139,92,246,0.25)]'
                    : 'border-white/10 bg-white/[0.03] opacity-65'
                }`}
              >
                <div className="h-12 w-12 overflow-hidden rounded-xl border border-white/15 bg-black/40">
                  <img
                    src={ach.image}
                    alt={ach.title}
                    className={`h-full w-full object-cover ${ach.unlocked ? '' : 'grayscale-[55%]'}`}
                  />
                </div>
                <span className="mt-1.5 line-clamp-2 text-[0.62rem] font-bold leading-tight text-white">
                  {ach.title}
                </span>
                <span className="mt-1 font-mono text-[0.58rem] font-bold text-purple-200/80">
                  {ach.progressText}
                </span>
              </button>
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
                onClick={() => {
                  if (activeAwardVector) {
                    setActiveAwardVector(null);
                  } else {
                    setIsAchievementsOpen(false);
                  }
                }}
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
              <h2 className="truncate px-2 text-[1.02rem] font-extrabold tracking-tight text-white">
                {activeAwardVector ? activeAwardVector.title : 'Досягнення'}
              </h2>
              {activeAwardVector ? (
                <button
                  type="button"
                  onClick={() => setCardLang((l) => (l === 'uk' ? 'en' : 'uk'))}
                  className="cursor-pointer rounded-full border border-purple-400/45 bg-purple-500/20 px-2.5 py-1 font-mono text-[0.68rem] font-black text-purple-200 active:scale-95"
                >
                  {cardLang === 'uk' ? 'УКР' : 'EN'}
                </button>
              ) : (
                <span className="w-9 text-right font-mono text-[0.75rem] font-bold text-purple-300">
                  2/{ACHIEVEMENTS_2_0.length}
                </span>
              )}
            </header>

            {!activeAwardVector ? (
              <div className="flex flex-1 flex-col overflow-hidden">
                <div className="px-4 pt-3">
                  <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-black/40 p-1">
                    <button
                      type="button"
                      onClick={() => setAchievementsTab('cards')}
                      className={`cursor-pointer rounded-xl py-2 text-[0.74rem] font-extrabold transition-all ${
                        achievementsTab === 'cards'
                          ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                          : 'text-white/55 hover:text-white'
                      }`}
                    >
                      🃏 Колекційні картки
                    </button>
                    <button
                      type="button"
                      onClick={() => setAchievementsTab('badges')}
                      className={`cursor-pointer rounded-xl py-2 text-[0.74rem] font-extrabold transition-all ${
                        achievementsTab === 'badges'
                          ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                          : 'text-white/55 hover:text-white'
                      }`}
                    >
                      🏅 Рівневі бейджі (9)
                    </button>
                  </div>
                </div>

                {achievementsTab === 'cards' ? (
                  <div className="flex-1 space-y-2.5 overflow-y-auto px-4 pb-6 pt-3">
                    {ACHIEVEMENTS_2_0.map((ach) => (
                      <button
                        key={ach.id}
                        type="button"
                        onClick={() => setActiveAwardVector(ach)}
                        className={`tc-card flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-colors ${
                          ach.unlocked
                            ? 'border-purple-400/50 bg-purple-600/15 hover:bg-purple-600/25'
                            : 'hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-black/40">
                            <img
                              src={ach.image}
                              alt={ach.title}
                              className={`h-full w-full object-cover ${ach.unlocked ? '' : 'grayscale-[55%]'}`}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[0.9rem] font-extrabold text-white">{ach.title}</p>
                            <p className="truncate text-[0.72rem] text-white/55">{ach.subtitle}</p>
                            <p className="mt-0.5 font-mono text-[0.68rem] text-purple-200/80">
                              Карток: {ach.unlockedCount}/
                              {(ALL_COLLECTIBLE_TIERS_BY_CATEGORY[ach.category] || []).length}
                            </p>
                          </div>
                        </div>
                        <span className="text-white/40">›</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-3">
                    {(['discipline', 'focus', 'tasks', 'vision'] as BadgeCategory[]).map((cat) => {
                      const badges = loadTieredBadges(streakDays).filter((b) => b.category === cat);
                      return (
                        <div key={cat} className="space-y-2">
                          <h3 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-white/55">
                            {BADGE_CATEGORY_LABELS[cat]}
                          </h3>
                          {badges.map((badge) => {
                            const nextTarget =
                              badge.tiers[badge.unlockedTier] ??
                              badge.tiers[badge.tiers.length - 1];
                            const nextReward =
                              badge.rewards[badge.unlockedTier] ??
                              badge.rewards[badge.rewards.length - 1];
                            const pct = Math.min(
                              100,
                              Math.round((badge.currentValue / Math.max(1, nextTarget)) * 100)
                            );
                            return (
                              <div key={badge.id} className="tc-card space-y-2 p-3.5">
                                <div className="flex items-start justify-between gap-2.5">
                                  <div className="flex min-w-0 items-center gap-3">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/15 text-xl">
                                      {badge.icon}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="truncate text-[0.88rem] font-extrabold text-white">
                                        {badge.title}
                                      </p>
                                      <p className="text-[0.7rem] text-white/55">
                                        {badge.description}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[0.64rem] font-black text-amber-300">
                                    +{nextReward} $TIME
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-[0.68rem]">
                                  <span className="tracking-widest text-amber-300">
                                    {badge.tiers.map((_, i) => (i < badge.unlockedTier ? '★' : '☆')).join(' ')}
                                  </span>
                                  <span className="font-mono font-bold text-white/60">
                                    {badge.currentValue} / {nextTarget}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-amber-400"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-4 pb-8 pt-4">
                <div className="grid grid-cols-2 gap-3">
                  {(ALL_COLLECTIBLE_TIERS_BY_CATEGORY[activeAwardVector.category] || []).map(
                    (tier, idx) => {
                      const isUnlocked = idx < activeAwardVector.unlockedCount;
                      const imgSrc = cardLang === 'en' ? tier.imageUrlEn : tier.imageUrlUk;
                      const title = cardLang === 'en' ? tier.titleEn : tier.titleUk;
                      const badge = cardLang === 'en' ? tier.badgeTextEn : tier.badgeTextUk;

                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setPreviewCard({ tier, unlocked: isUnlocked })}
                          className={`group relative overflow-hidden rounded-2xl border text-left transition active:scale-[0.98] ${
                            isUnlocked
                              ? 'border-purple-400/55 bg-purple-950/35 shadow-[0_0_20px_rgba(168,85,247,0.28)]'
                              : 'border-white/10 bg-white/[0.03]'
                          }`}
                        >
                          <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/50">
                            <img
                              src={imgSrc}
                              alt={title}
                              loading="lazy"
                              className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                                isUnlocked ? '' : 'brightness-50 grayscale'
                              }`}
                            />
                            <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 font-mono text-[0.62rem] font-black text-purple-200 backdrop-blur-sm">
                              {tier.rankLabel}
                            </span>
                            {!isUnlocked && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-lg">
                                  🔒
                                </span>
                                <span className="mt-1.5 rounded-full bg-black/75 px-2 py-0.5 text-[0.62rem] font-bold text-white/80">
                                  {badge}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="p-2.5">
                            <p className="truncate text-[0.78rem] font-extrabold text-white">
                              {title}
                            </p>
                            <p className="mt-0.5 font-mono text-[0.66rem] font-bold text-amber-300">
                              +{tier.rewardTime} $TIME
                            </p>
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            {/* Full Card Lightbox Preview */}
            <AnimatePresence>
              {previewCard && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setPreviewCard(null)}
                  className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-5 backdrop-blur-md"
                >
                  <motion.div
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.92, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[330px] overflow-hidden rounded-3xl border border-purple-400/45 bg-[#120922] shadow-2xl"
                  >
                    <div className="relative aspect-[3/4] w-full bg-black">
                      <img
                        src={
                          cardLang === 'en'
                            ? previewCard.tier.imageUrlEn
                            : previewCard.tier.imageUrlUk
                        }
                        alt={
                          cardLang === 'en'
                            ? previewCard.tier.titleEn
                            : previewCard.tier.titleUk
                        }
                        className={`h-full w-full object-cover ${
                          previewCard.unlocked ? '' : 'brightness-50 grayscale'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setCardLang((l) => (l === 'uk' ? 'en' : 'uk'))}
                        className="absolute left-3 top-3 cursor-pointer rounded-full border border-white/25 bg-black/70 px-3 py-1 font-mono text-[0.7rem] font-black text-white backdrop-blur-md"
                      >
                        {cardLang === 'uk' ? 'УКР → EN' : 'EN → УКР'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewCard(null)}
                        className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/70 text-white"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="space-y-1.5 p-4 text-center">
                      <p className="text-[1rem] font-black text-white">
                        {cardLang === 'en'
                          ? previewCard.tier.titleEn
                          : previewCard.tier.titleUk}
                      </p>
                      <p className="text-[0.76rem] text-white/65">
                        {cardLang === 'en'
                          ? previewCard.tier.subtitleEn
                          : previewCard.tier.subtitleUk}
                      </p>
                      <p className="pt-1 font-mono text-[0.78rem] font-extrabold text-amber-300">
                        {previewCard.unlocked
                          ? `✓ Розблоковано · +${previewCard.tier.rewardTime} $TIME`
                          : `🔒 Заблоковано · ${
                              cardLang === 'en'
                                ? previewCard.tier.badgeTextEn
                                : previewCard.tier.badgeTextUk
                            }`}
                      </p>
                    </div>
                  </motion.div>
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
