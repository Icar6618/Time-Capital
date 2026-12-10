import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
import { AchievementEmblemSvg } from './AchievementEmblemSvg';
import {
  ALL_COLLECTIBLE_TIERS_BY_CATEGORY,
  type AppLanguage,
  type CollectibleCardTier,
  type CollectibleCategory
} from '../data/collectibleAwards';
import { APP_LANG_CHANGED_EVENT, getAppLanguage, type SupportedLangCode } from '../utils/appLanguage';
import {
  claimCollectibleCategoryReward,
  getCollectibleUnlockedCounts,
  getTotalUnclaimedCollectibles,
  getUnclaimedCollectibleReward,
  loadTieredBadges
} from '../data/tieredAchievements';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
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
  onEarnTime?: (amount: number) => void;
  onSettingsClick?: () => void;
  onCompleteProfileClick?: () => void;
  onClaimChestReward?: (reward: ChestReward) => void;
  onOpenSecretAdmin?: () => void;
}

const SECRET_MILESTONES_STORAGE_KEY = 'tc3_claimed_secret_milestones_v1';

interface SecretMilestoneSurprise {
  key: string;
  milestoneNum: number;
  icon: string;
  title: string;
  rewardTime: number;
  quote: string;
  alreadyClaimed: boolean;
}

const SECRET_ARTIFACTS: Array<{ icon: string; title: string; baseReward: number; quote: string }> = [
  {
    icon: '🔮',
    title: 'Іскра Хроноса',
    baseReward: 75,
    quote: '«Перші два кроки — найважчі. Тепер інерція працює на тебе, а не проти тебе.»'
  },
  {
    icon: '🗝️',
    title: 'Ключ Потоку',
    baseReward: 120,
    quote: '«Ті, хто дійшов до 4-го рівня, вже випередили 85% людей, які так і не почали.»'
  },
  {
    icon: '⚡',
    title: 'Кристал Фокусу',
    baseReward: 180,
    quote: '«Твій час — це єдина валюта, яку неможливо додрукувати. Ти інвестуєш її блискуче.»'
  },
  {
    icon: '🌌',
    title: 'Компас Масштабу',
    baseReward: 250,
    quote: '«Дисципліна, помножена на регулярність, перетворює звичайні дні на легенду.»'
  },
  {
    icon: '👑',
    title: 'Печатка Майстра',
    baseReward: 350,
    quote: '«Абсолютний контроль над ритмом. Хранитель Часу схиляє голову перед твоєю витримкою.»'
  }
];

function loadClaimedSecretMilestones(): string[] {
  try {
    const raw = localStorage.getItem(SECRET_MILESTONES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function countUnclaimedSecrets(
  prefix: 'vec' | 'badge',
  id: string,
  unlockedLevels: number,
  claimed: string[]
): number {
  const totalMilestones = Math.floor(unlockedLevels / 2);
  let unclaimed = 0;
  for (let m = 1; m <= totalMilestones; m += 1) {
    if (!claimed.includes(`${prefix}_${id}_m${m}`)) {
      unclaimed += 1;
    }
  }
  return unclaimed;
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
  onEarnTime,
  onSettingsClick,
  onCompleteProfileClick,
  onClaimChestReward,
  onOpenSecretAdmin
}: ProfileModalProps) {
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [, setClaimTick] = useState(0);
  const [achievementsTab, setAchievementsTab] = useState<'cards' | 'badges'>('cards');
  const [activeAwardVector, setActiveAwardVector] = useState<ProfileAchievement | null>(null);
  const [cardLang, setCardLang] = useState<AppLanguage>(() =>
    getAppLanguage() === 'uk' ? 'uk' : 'en'
  );

  useEffect(() => {
    const onLangChange = (e: Event) => {
      const next = (e as CustomEvent<SupportedLangCode>).detail ?? getAppLanguage();
      setCardLang(next === 'uk' ? 'uk' : 'en');
    };
    window.addEventListener(APP_LANG_CHANGED_EVENT, onLangChange);
    return () => window.removeEventListener(APP_LANG_CHANGED_EVENT, onLangChange);
  }, []);
  const [activeTieredBadge, setActiveTieredBadge] = useState<
    ReturnType<typeof loadTieredBadges>[number] | null
  >(null);
  const [claimedSecrets, setClaimedSecrets] = useState<string[]>(loadClaimedSecretMilestones);
  const [activeSecretModal, setActiveSecretModal] = useState<SecretMilestoneSurprise | null>(null);
  const [isSecretCardZoomed, setIsSecretCardZoomed] = useState(false);
  const [activeLevelCard, setActiveLevelCard] = useState<{
    imgSrc: string;
    rankLabel: string;
    title: string;
    subtitle: string;
    rewardTime: number;
    unlocked: boolean;
  } | null>(null);
  const [isLevelCardZoomed, setIsLevelCardZoomed] = useState(false);

  const openSecretMilestone = (secretKey: string, milestoneNum: number) => {
    const artifact = SECRET_ARTIFACTS[(milestoneNum - 1) % SECRET_ARTIFACTS.length];
    const alreadyClaimed = claimedSecrets.includes(secretKey);
    if (!alreadyClaimed) {
      const next = [...claimedSecrets, secretKey];
      setClaimedSecrets(next);
      try {
        localStorage.setItem(SECRET_MILESTONES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      onEarnTime?.(artifact.baseReward);
      playAppSound('celebrate');
      triggerHaptic('success');
    } else {
      playAppSound('tap');
      triggerHaptic('light');
    }
    setActiveSecretModal({
      key: secretKey,
      milestoneNum,
      icon: artifact.icon,
      title: artifact.title,
      rewardTime: artifact.baseReward,
      quote: artifact.quote,
      alreadyClaimed
    });
  };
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
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-transparent text-white"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-24 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Scrollable Content with Edge-to-Edge Profile Banner */}
      <div
        className={`relative z-10 flex-1 overflow-y-auto pb-6 transition-opacity duration-150 ${
          isAchievementsOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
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
                <polyline points="15 18 9 12 15 6" />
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
            <h3 className="flex items-center gap-2 text-[0.75rem] font-extrabold uppercase tracking-widest text-white/55">
              <span>Досягнення</span>
              {(() => {
                const liveCounts = getCollectibleUnlockedCounts();
                const hasUnclaimedVecSecrets = ACHIEVEMENTS_2_0.some(
                  (a) =>
                    countUnclaimedSecrets('vec', a.id, liveCounts[a.category] ?? 0, claimedSecrets) > 0
                );
                const hasUnclaimedBadgeSecrets = loadTieredBadges(streakDays, timeBalance).some(
                  (b) => countUnclaimedSecrets('badge', b.id, b.unlockedTier, claimedSecrets) > 0
                );
                return getTotalUnclaimedCollectibles() > 0 ||
                  hasUnclaimedVecSecrets ||
                  hasUnclaimedBadgeSecrets ? (
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]" />
                ) : null;
              })()}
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

          <div
            style={{
              maskImage: 'linear-gradient(to right, black 0%, black 82%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to right, black 0%, black 82%, transparent 100%)'
            }}
            className="flex gap-2.5 overflow-x-auto pb-2 pr-6 no-scrollbar"
          >
            {ACHIEVEMENTS_2_0.map((rawAch) => {
              const liveCounts = getCollectibleUnlockedCounts();
              const unlockedCount = liveCounts[rawAch.category] ?? 0;
              const totalCards = (ALL_COLLECTIBLE_TIERS_BY_CATEGORY[rawAch.category] || []).length;
              const ach = {
                ...rawAch,
                unlockedCount,
                unlocked: unlockedCount > 0,
                progressText: `${unlockedCount}/${totalCards}`
              };
              const unclaimedSecrets = countUnclaimedSecrets(
                'vec',
                rawAch.id,
                unlockedCount,
                claimedSecrets
              );
              const hasCardDot =
                getUnclaimedCollectibleReward(rawAch.category).unclaimedCount > 0 ||
                unclaimedSecrets > 0;
              return (
              <button
                key={ach.id}
                type="button"
                onClick={() => {
                  setActiveAwardVector(ach);
                  setIsAchievementsOpen(true);
                }}
                className={`tc-card relative flex w-[96px] shrink-0 cursor-pointer flex-col items-center justify-between !rounded-[22px] p-2.5 text-center transition-all hover:scale-[1.02] ${
                  hasCardDot
                    ? '!border-amber-300/60 shadow-[0_0_20px_rgba(251,191,36,0.28)]'
                    : ach.unlocked
                      ? '!border-purple-300/55 shadow-[0_0_20px_rgba(139,92,246,0.3)]'
                      : 'opacity-85'
                }`}
              >
                {hasCardDot && (
                  <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border border-[#080412] bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                )}
                <AchievementEmblemSvg id={ach.id} unlocked={ach.unlocked} />
                <span className="mt-1.5 line-clamp-2 text-[0.62rem] font-bold leading-tight text-white">
                  {ach.title}
                </span>
                <span className="mt-1 font-mono text-[0.58rem] font-bold text-purple-200/80">
                  {ach.progressText}
                </span>
              </button>
              );
            })}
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
            className="fixed inset-0 z-[65] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <button
                type="button"
                onClick={() => {
                  if (activeAwardVector) {
                    setActiveAwardVector(null);
                  } else if (activeTieredBadge) {
                    setActiveTieredBadge(null);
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
                {activeAwardVector
                  ? activeAwardVector.title
                  : activeTieredBadge
                    ? activeTieredBadge.title
                    : 'Досягнення'}
              </h2>
              {activeAwardVector || activeTieredBadge ? (
                <span className="h-9 w-9" />
              ) : (
                <span className="w-9 text-right font-mono text-[0.75rem] font-bold text-purple-300">
                  {(() => {
                    const liveCounts = getCollectibleUnlockedCounts();
                    const unlockedVectors = ACHIEVEMENTS_2_0.filter(
                      (a) => (liveCounts[a.category] ?? 0) > 0
                    ).length;
                    const unlockedBadges = loadTieredBadges(streakDays, timeBalance).filter(
                      (b) => b.unlockedTier > 0
                    ).length;
                    return `${unlockedVectors + unlockedBadges}/${ACHIEVEMENTS_2_0.length + 9}`;
                  })()}
                </span>
              )}
            </header>

            {!activeAwardVector && !activeTieredBadge ? (
              <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-8 pt-3">
                <div className="space-y-2.5">
                    {ACHIEVEMENTS_2_0.map((rawAch) => {
                      const liveCounts = getCollectibleUnlockedCounts();
                      const unlockedCount = liveCounts[rawAch.category] ?? 0;
                      const totalCards = (ALL_COLLECTIBLE_TIERS_BY_CATEGORY[rawAch.category] || []).length;
                      const ach = {
                        ...rawAch,
                        unlockedCount,
                        unlocked: unlockedCount > 0,
                        progressText: `${unlockedCount}/${totalCards}`
                      };
                      const { unclaimedCount, rewardTime: unclaimedReward } =
                        getUnclaimedCollectibleReward(rawAch.category);
                      const unclaimedSecrets = countUnclaimedSecrets(
                        'vec',
                        rawAch.id,
                        unlockedCount,
                        claimedSecrets
                      );
                      const hasDot = unclaimedCount > 0 || unclaimedSecrets > 0;
                      return (
                      <div
                        key={ach.id}
                        onClick={() => setActiveAwardVector(ach)}
                        className={`tc-card relative flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-colors ${
                          unclaimedSecrets > 0
                            ? 'border-amber-300/55 bg-purple-600/20 shadow-[0_0_18px_rgba(251,191,36,0.16)] hover:bg-purple-600/25'
                            : ach.unlocked
                              ? 'border-purple-400/50 bg-purple-600/15 hover:bg-purple-600/25'
                              : 'hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative">
                            <AchievementEmblemSvg id={ach.id} unlocked={ach.unlocked} />
                            {hasDot && (
                              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-[#080412] bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[0.9rem] font-extrabold text-white">{ach.title}</p>
                            <p className="truncate text-[0.72rem] text-white/55">{ach.subtitle}</p>
                            <div className="mt-0.5 flex items-center gap-2">
                              <p className="font-mono text-[0.68rem] text-purple-200/80">
                                Рівнів: {ach.unlockedCount}/{totalCards}
                              </p>
                              {unclaimedSecrets > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/45 bg-amber-400/15 px-1.5 py-0.5 text-[0.58rem] font-extrabold text-amber-200">
                                  🎁 {unclaimedSecrets > 1 ? `Артефакти ×${unclaimedSecrets}` : 'Артефакт'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        {unclaimedCount > 0 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const earned = claimCollectibleCategoryReward(rawAch.category);
                              if (earned > 0) {
                                onEarnTime?.(earned);
                                playAppSound('celebrate');
                                triggerHaptic('success');
                                setClaimTick((t) => t + 1);
                              }
                            }}
                            className="shrink-0 cursor-pointer rounded-full border border-amber-300/60 bg-amber-500/25 px-3 py-1.5 font-mono text-[0.7rem] font-black text-amber-200 transition-colors hover:bg-amber-500/35 active:scale-95"
                          >
                            🎁 +{unclaimedReward} $TIME
                          </button>
                        ) : (
                          <span className="text-white/40">›</span>
                        )}
                      </div>
                      );
                    })}
                    {loadTieredBadges(streakDays, timeBalance).map((badge) => {
                      const unlocked = badge.unlockedTier > 0;
                      const unclaimedSecrets = countUnclaimedSecrets(
                        'badge',
                        badge.id,
                        badge.unlockedTier,
                        claimedSecrets
                      );
                      return (
                        <div
                          key={badge.id}
                          onClick={() => {
                            playAppSound('tap');
                            triggerHaptic('light');
                            setActiveTieredBadge(badge);
                          }}
                          className={`tc-card flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-colors ${
                            unclaimedSecrets > 0
                              ? 'border-amber-300/55 bg-purple-600/20 shadow-[0_0_18px_rgba(251,191,36,0.16)] hover:bg-purple-600/25'
                              : unlocked
                                ? 'border-purple-400/50 bg-purple-600/15 hover:bg-purple-600/25'
                                : 'hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative">
                              <AchievementEmblemSvg id={badge.id} unlocked={unlocked} />
                              {unclaimedSecrets > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-[#080412] bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[0.9rem] font-extrabold text-white">
                                {badge.title}
                              </p>
                              <p className="truncate text-[0.72rem] text-white/55">
                                {badge.description}
                              </p>
                              <div className="mt-0.5 flex items-center gap-2">
                                <p className="font-mono text-[0.68rem] text-purple-200/80">
                                  Рівнів: {badge.unlockedTier}/{badge.tiers.length}
                                </p>
                                {unclaimedSecrets > 0 && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/45 bg-amber-400/15 px-1.5 py-0.5 text-[0.58rem] font-extrabold text-amber-200">
                                    🎁 {unclaimedSecrets > 1 ? `Артефакти ×${unclaimedSecrets}` : 'Артефакт'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <span className="text-white/40">›</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            ) : activeAwardVector ? (
              <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-8 pt-4">
                {(() => {
                  const tiers = ALL_COLLECTIBLE_TIERS_BY_CATEGORY[activeAwardVector.category] || [];
                  const pct =
                    tiers.length > 0
                      ? Math.round((activeAwardVector.unlockedCount / tiers.length) * 100)
                      : 0;
                  return (
                    <>
                      <div className="tc-card flex items-center gap-3.5 p-4">
                        <AchievementEmblemSvg
                          id={activeAwardVector.id}
                          unlocked={activeAwardVector.unlocked}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[0.95rem] font-black text-white">
                            {activeAwardVector.title}
                          </p>
                          <p className="text-[0.72rem] text-white/60">
                            {activeAwardVector.subtitle}
                          </p>
                          <div className="mt-2 flex items-center justify-between font-mono text-[0.68rem] text-purple-200">
                            <span>
                              Відкрито рівнів: {activeAwardVector.unlockedCount}/{tiers.length}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              style={{ width: `${Math.max(pct, pct > 0 ? 6 : 0)}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {tiers.map((tier, idx) => {
                          const isUnlocked = idx < activeAwardVector.unlockedCount;
                          const title = cardLang === 'en' ? tier.titleEn : tier.titleUk;
                          const badge = cardLang === 'en' ? tier.badgeTextEn : tier.badgeTextUk;
                          const showSecretAfter = (idx + 1) % 2 === 0;
                          const milestoneNum = Math.floor((idx + 1) / 2);
                          const secretKey = `vec_${activeAwardVector.id}_m${milestoneNum}`;
                          const secretUnlocked = activeAwardVector.unlockedCount >= idx + 1;
                          const secretClaimed = claimedSecrets.includes(secretKey);

                          const levelImgSrc = `./level-cards/vec_${activeAwardVector.id}_lvl_${idx + 1}.png`;

                          return (
                            <div key={tier.id} className="space-y-2.5">
                              <div
                                onClick={() => {
                                  if (!isUnlocked) {
                                    playAppSound('tap');
                                    triggerHaptic('light');
                                    return;
                                  }
                                  playAppSound('tap');
                                  triggerHaptic('light');
                                  setIsLevelCardZoomed(false);
                                  setActiveLevelCard({
                                    imgSrc: levelImgSrc,
                                    rankLabel: tier.rankLabel,
                                    title,
                                    subtitle: badge,
                                    rewardTime: tier.rewardTime,
                                    unlocked: isUnlocked
                                  });
                                }}
                                className={`tc-card flex items-center gap-3 p-3.5 transition ${
                                  isUnlocked
                                    ? 'cursor-pointer border-purple-400/50 bg-purple-600/15 hover:bg-purple-600/25 active:scale-[0.98]'
                                    : 'opacity-80'
                                }`}
                              >
                                {isUnlocked ? (
                                  <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-xl border border-emerald-400/50 bg-[#0d0718] shadow-[0_0_12px_rgba(52,211,153,0.25)]">
                                    <img
                                      src={levelImgSrc}
                                      alt={title}
                                      className="h-full w-full scale-[1.06] object-cover"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] font-mono text-white/50">
                                    <span className="text-[0.72rem] font-black leading-none">
                                      {tier.rankLabel}
                                    </span>
                                    <span className="mt-0.5 text-[0.52rem] font-bold uppercase opacity-75">
                                      рів.
                                    </span>
                                  </div>
                                )}

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <p className="truncate text-[0.86rem] font-extrabold text-white">
                                      {title}
                                    </p>
                                    <span
                                      className={`shrink-0 rounded-full px-2 py-0.5 text-[0.58rem] font-extrabold ${
                                        isUnlocked
                                          ? 'bg-emerald-500/20 text-emerald-300'
                                          : 'bg-white/10 text-white/55'
                                      }`}
                                    >
                                      {isUnlocked ? '✓ Відкрито' : '🔒 Закрито'}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[0.7rem] text-white/60">
                                    Умова: <span className="font-bold text-purple-200">{badge}</span>
                                  </p>
                                  <div className="mt-1 flex items-center gap-2 text-[0.64rem]">
                                    <span className="font-mono font-bold text-amber-300">
                                      +{tier.rewardTime} $TIME
                                    </span>
                                    <span className="text-white/25">•</span>
                                    <span className={isUnlocked ? 'font-bold text-purple-200' : 'text-white/45'}>
                                      {isUnlocked ? '🃏 Переглянути картку' : `🔒 Картка рівня ${tier.rankLabel}`}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {showSecretAfter && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!secretUnlocked) {
                                      playAppSound('tap');
                                      triggerHaptic('light');
                                      return;
                                    }
                                    setIsSecretCardZoomed(false);
                                    openSecretMilestone(secretKey, milestoneNum);
                                  }}
                                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition active:scale-[0.98] ${
                                    secretUnlocked
                                      ? secretClaimed
                                        ? 'cursor-pointer border-purple-400/35 bg-purple-500/10 hover:bg-purple-500/20'
                                        : 'cursor-pointer border-amber-300/60 bg-gradient-to-r from-amber-500/20 via-purple-600/25 to-fuchsia-500/20 shadow-[0_0_22px_rgba(251,191,36,0.22)] hover:brightness-110'
                                      : 'cursor-not-allowed border-dashed border-white/15 bg-white/[0.02] opacity-70'
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    {secretUnlocked ? (
                                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-300/50 bg-gradient-to-br from-amber-400/20 via-purple-500/25 to-fuchsia-500/20 text-lg shadow-[0_0_14px_rgba(251,191,36,0.28)]">
                                        <span>
                                          {SECRET_ARTIFACTS[(milestoneNum - 1) % SECRET_ARTIFACTS.length].icon}
                                        </span>
                                        <img
                                          src={`./secret-boxes/${secretKey}.png`}
                                          alt=""
                                          onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                          }}
                                          className="absolute inset-0 h-full w-full object-cover"
                                        />
                                        {!secretClaimed && (
                                          <span className="absolute -right-0.5 -top-0.5 z-10 h-2.5 w-2.5 rounded-full border border-[#080412] bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                                        )}
                                      </div>
                                    ) : (
                                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/[0.08] font-mono text-lg font-black text-white/75 shadow-[0_0_16px_rgba(255,255,255,0.16)]">
                                        ?
                                      </div>
                                    )}
                                    <div className="min-w-0">
                                      <p
                                        className={`truncate text-[0.8rem] font-black ${
                                          secretUnlocked ? 'text-amber-200' : 'text-white/55'
                                        }`}
                                      >
                                        {secretUnlocked
                                          ? secretClaimed
                                            ? `Таємний артефакт #${milestoneNum} (отримано)`
                                            : `Таємна кнопка #${milestoneNum} відкрита!`
                                          : `Таємна кнопка #${milestoneNum}`}
                                      </p>
                                      <p className="truncate text-[0.66rem] text-white/50">
                                        {secretUnlocked
                                          ? secretClaimed
                                            ? 'Натисни, щоб переглянути послання'
                                            : 'Натисни, щоб отримати секретний сюрприз'
                                          : `Дійди до рівня ${tier.rankLabel}, щоб відкрити`}
                                      </p>
                                    </div>
                                  </div>
                                  <span
                                    className={`shrink-0 rounded-full px-2.5 py-1 text-[0.62rem] font-extrabold ${
                                      secretUnlocked
                                        ? secretClaimed
                                          ? 'bg-purple-500/25 text-purple-200'
                                          : 'bg-amber-400 text-black'
                                        : 'bg-white/[0.06] text-white/40'
                                    }`}
                                  >
                                    {secretUnlocked ? (secretClaimed ? 'Відкрити' : 'Сюрприз ✨') : '???'}
                                  </span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : activeTieredBadge ? (
              <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-8 pt-4">
                {(() => {
                  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
                  const total = activeTieredBadge.tiers.length;
                  const pct =
                    total > 0 ? Math.round((activeTieredBadge.unlockedTier / total) * 100) : 0;
                  return (
                    <>
                      <div className="tc-card flex items-center gap-3.5 p-4">
                        <AchievementEmblemSvg
                          id={activeTieredBadge.id}
                          unlocked={activeTieredBadge.unlockedTier > 0}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[0.95rem] font-black text-white">
                            {activeTieredBadge.title}
                          </p>
                          <p className="text-[0.72rem] text-white/60">
                            {activeTieredBadge.description}
                          </p>
                          <div className="mt-2 flex items-center justify-between font-mono text-[0.68rem] text-purple-200">
                            <span>
                              Відкрито рівнів: {activeTieredBadge.unlockedTier}/{total}
                            </span>
                            <span>Поточний прогрес: {activeTieredBadge.currentValue}</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              style={{ width: `${Math.max(pct, pct > 0 ? 6 : 0)}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {activeTieredBadge.tiers.map((targetVal, idx) => {
                          const isUnlocked = idx < activeTieredBadge.unlockedTier;
                          const rankLabel = romans[idx] || String(idx + 1);
                          const reward = activeTieredBadge.rewards[idx] ?? 0;
                          const showSecretAfter = (idx + 1) % 2 === 0;
                          const milestoneNum = Math.floor((idx + 1) / 2);
                          const secretKey = `badge_${activeTieredBadge.id}_m${milestoneNum}`;
                          const secretUnlocked = activeTieredBadge.unlockedTier >= idx + 1;
                          const secretClaimed = claimedSecrets.includes(secretKey);

                          const levelImgSrc = `./level-cards/badge_${activeTieredBadge.id}_lvl_${idx + 1}.png`;

                          return (
                            <div key={`${activeTieredBadge.id}-tier-${idx}`} className="space-y-2.5">
                              <div
                                onClick={() => {
                                  if (!isUnlocked) {
                                    playAppSound('tap');
                                    triggerHaptic('light');
                                    return;
                                  }
                                  playAppSound('tap');
                                  triggerHaptic('light');
                                  setIsLevelCardZoomed(false);
                                  setActiveLevelCard({
                                    imgSrc: levelImgSrc,
                                    rankLabel,
                                    title: `${activeTieredBadge.title} · Рівень ${rankLabel}`,
                                    subtitle: `Ціль: ${targetVal}`,
                                    rewardTime: reward,
                                    unlocked: isUnlocked
                                  });
                                }}
                                className={`tc-card flex items-center gap-3 p-3.5 transition ${
                                  isUnlocked
                                    ? 'cursor-pointer border-purple-400/50 bg-purple-600/15 hover:bg-purple-600/25 active:scale-[0.98]'
                                    : 'opacity-80'
                                }`}
                              >
                                {isUnlocked ? (
                                  <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-xl border border-emerald-400/50 bg-[#0d0718] shadow-[0_0_12px_rgba(52,211,153,0.25)]">
                                    <img
                                      src={levelImgSrc}
                                      alt={`Рівень ${rankLabel}`}
                                      className="h-full w-full scale-[1.06] object-cover"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] font-mono text-white/50">
                                    <span className="text-[0.72rem] font-black leading-none">
                                      {rankLabel}
                                    </span>
                                    <span className="mt-0.5 text-[0.52rem] font-bold uppercase opacity-75">
                                      рів.
                                    </span>
                                  </div>
                                )}

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <p className="truncate text-[0.86rem] font-extrabold text-white">
                                      Рівень {rankLabel}
                                    </p>
                                    <span
                                      className={`shrink-0 rounded-full px-2 py-0.5 text-[0.58rem] font-extrabold ${
                                        isUnlocked
                                          ? 'bg-emerald-500/20 text-emerald-300'
                                          : 'bg-white/10 text-white/55'
                                      }`}
                                    >
                                      {isUnlocked ? '✓ Відкрито' : '🔒 Закрито'}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[0.7rem] text-white/60">
                                    Ціль:{' '}
                                    <span className="font-mono font-bold text-purple-200">
                                      {Math.min(activeTieredBadge.currentValue, targetVal)} / {targetVal}
                                    </span>
                                  </p>
                                  <div className="mt-1 flex items-center gap-2 text-[0.64rem]">
                                    <span className="font-mono font-bold text-amber-300">
                                      +{reward} $TIME
                                    </span>
                                    <span className="text-white/25">•</span>
                                    <span className={isUnlocked ? 'font-bold text-purple-200' : 'text-white/45'}>
                                      {isUnlocked ? '🃏 Переглянути картку' : `🔒 Картка рівня ${rankLabel}`}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {showSecretAfter && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!secretUnlocked) {
                                      playAppSound('tap');
                                      triggerHaptic('light');
                                      return;
                                    }
                                    setIsSecretCardZoomed(false);
                                    openSecretMilestone(secretKey, milestoneNum);
                                  }}
                                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition active:scale-[0.98] ${
                                    secretUnlocked
                                      ? secretClaimed
                                        ? 'cursor-pointer border-purple-400/35 bg-purple-500/10 hover:bg-purple-500/20'
                                        : 'cursor-pointer border-amber-300/60 bg-gradient-to-r from-amber-500/20 via-purple-600/25 to-fuchsia-500/20 shadow-[0_0_22px_rgba(251,191,36,0.22)] hover:brightness-110'
                                      : 'cursor-not-allowed border-dashed border-white/15 bg-white/[0.02] opacity-70'
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    {secretUnlocked ? (
                                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-300/50 bg-gradient-to-br from-amber-400/20 via-purple-500/25 to-fuchsia-500/20 text-lg shadow-[0_0_14px_rgba(251,191,36,0.28)]">
                                        <span>
                                          {SECRET_ARTIFACTS[(milestoneNum - 1) % SECRET_ARTIFACTS.length].icon}
                                        </span>
                                        <img
                                          src={`./secret-boxes/${secretKey}.png`}
                                          alt=""
                                          onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                          }}
                                          className="absolute inset-0 h-full w-full object-cover"
                                        />
                                        {!secretClaimed && (
                                          <span className="absolute -right-0.5 -top-0.5 z-10 h-2.5 w-2.5 rounded-full border border-[#080412] bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                                        )}
                                      </div>
                                    ) : (
                                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/[0.08] font-mono text-lg font-black text-white/75 shadow-[0_0_16px_rgba(255,255,255,0.16)]">
                                        ?
                                      </div>
                                    )}
                                    <div className="min-w-0">
                                      <p
                                        className={`truncate text-[0.8rem] font-black ${
                                          secretUnlocked ? 'text-amber-200' : 'text-white/55'
                                        }`}
                                      >
                                        {secretUnlocked
                                          ? secretClaimed
                                            ? `Таємний артефакт #${milestoneNum} (отримано)`
                                            : `Таємна кнопка #${milestoneNum} відкрита!`
                                          : `Таємна кнопка #${milestoneNum}`}
                                      </p>
                                      <p className="truncate text-[0.66rem] text-white/50">
                                        {secretUnlocked
                                          ? secretClaimed
                                            ? 'Натисни, щоб переглянути послання'
                                            : 'Натисни, щоб отримати секретний сюрприз'
                                          : `Дійди до рівня ${rankLabel}, щоб відкрити`}
                                      </p>
                                    </div>
                                  </div>
                                  <span
                                    className={`shrink-0 rounded-full px-2.5 py-1 text-[0.62rem] font-extrabold ${
                                      secretUnlocked
                                        ? secretClaimed
                                          ? 'bg-purple-500/25 text-purple-200'
                                          : 'bg-amber-400 text-black'
                                        : 'bg-white/[0.06] text-white/40'
                                    }`}
                                  >
                                    {secretUnlocked ? (secretClaimed ? 'Відкрити' : 'Сюрприз ✨') : '???'}
                                  </span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : null}

            {/* Level Card Full Preview Modal */}
            {typeof document !== 'undefined' &&
              createPortal(
                <AnimatePresence>
                  {activeLevelCard && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setActiveLevelCard(null)}
                      className="fixed inset-0 z-[170] flex items-center justify-center bg-black/80 p-5 backdrop-blur-md"
                    >
                      <motion.div
                        initial={{ scale: 0.88, opacity: 0, y: 16 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 12 }}
                        onClick={(e) => e.stopPropagation()}
                        className="tc-card relative w-full max-w-[330px] overflow-hidden border-purple-400/50 bg-[#120826]/95 p-6 text-center shadow-[0_0_40px_rgba(168,85,247,0.45)]"
                      >
                        <button
                          type="button"
                          onClick={() => setIsLevelCardZoomed((z) => !z)}
                          className={`relative mx-auto flex aspect-[5/7] w-full cursor-pointer items-center justify-center overflow-hidden rounded-[24px] border border-purple-300/45 bg-[#0d0718] shadow-[0_0_32px_rgba(168,85,247,0.35)] transition-all duration-200 ${
                            isLevelCardZoomed ? 'max-w-[310px]' : 'max-w-[252px]'
                          }`}
                        >
                          <img
                            src={activeLevelCard.imgSrc}
                            alt={activeLevelCard.title}
                            className="absolute inset-0 h-full w-full scale-[1.03] object-cover"
                          />
                        </button>
                        <p className="mt-3 text-[0.68rem] font-extrabold uppercase tracking-widest text-purple-300">
                          Рівень {activeLevelCard.rankLabel} · Відкрито
                        </p>
                        <h3 className="mt-1 text-[1.1rem] font-black text-white">
                          {activeLevelCard.title}
                        </h3>
                        <p className="mt-1 text-[0.76rem] text-white/65">
                          {activeLevelCard.subtitle}
                        </p>
                        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-4 py-1.5 font-mono text-[0.8rem] font-black text-amber-200">
                          ✓ +{activeLevelCard.rewardTime} $TIME
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveLevelCard(null)}
                          className="mt-4 w-full cursor-pointer rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#a855f7] py-3 text-[0.85rem] font-extrabold text-white transition active:scale-95"
                        >
                          Закрити
                        </button>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>,
                document.body
              )}

            {/* Secret Milestone Surprise Modal */}
            {typeof document !== 'undefined' &&
              createPortal(
                <AnimatePresence>
                  {activeSecretModal && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setActiveSecretModal(null)}
                      className="fixed inset-0 z-[170] flex items-center justify-center bg-black/80 p-5 backdrop-blur-md"
                    >
                      <motion.div
                        initial={{ scale: 0.88, opacity: 0, y: 16 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 12 }}
                        onClick={(e) => e.stopPropagation()}
                        className="tc-card relative w-full max-w-[330px] overflow-hidden border-amber-300/50 bg-[#120826]/95 p-6 text-center shadow-[0_0_40px_rgba(168,85,247,0.45)]"
                      >
                        <button
                          type="button"
                          onClick={() => setIsSecretCardZoomed((z) => !z)}
                          className={`relative mx-auto flex aspect-[5/7] w-full cursor-pointer items-center justify-center overflow-hidden rounded-[24px] border border-amber-300/45 bg-[#0d0718] text-6xl shadow-[0_0_36px_rgba(251,191,36,0.38)] transition-all duration-200 ${
                            isSecretCardZoomed ? 'max-w-[310px]' : 'max-w-[252px]'
                          }`}
                        >
                          <span>{activeSecretModal.icon}</span>
                          <img
                            src={`./secret-boxes/${activeSecretModal.key}.png`}
                            alt={activeSecretModal.title}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="absolute inset-0 h-full w-full scale-[1.03] object-cover"
                          />
                        </button>
                        <p className="mt-3 text-[0.68rem] font-extrabold uppercase tracking-widest text-amber-300">
                          {activeSecretModal.icon} Таємний артефакт #{activeSecretModal.milestoneNum}
                        </p>
                        <h3 className="mt-1 text-[1.15rem] font-black text-white">
                          {activeSecretModal.title}
                        </h3>
                        <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-[0.8rem] italic leading-relaxed text-purple-100/90">
                          {activeSecretModal.quote}
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-4 py-1.5 font-mono text-[0.82rem] font-black text-amber-200">
                          {activeSecretModal.alreadyClaimed
                            ? `✓ Бонус +${activeSecretModal.rewardTime} $TIME вже отримано`
                            : `🎁 +${activeSecretModal.rewardTime} $TIME нараховано!`}
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSecretModal(null)}
                          className="mt-5 w-full cursor-pointer rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#a855f7] py-3 text-[0.85rem] font-extrabold text-white transition active:scale-95"
                        >
                          Круто! ✨
                        </button>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>,
                document.body
              )}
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
