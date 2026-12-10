import { useEffect, useState } from 'react';
import { AppIcon } from './AppIcon';
import { motion } from 'framer-motion';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import {
  AVATAR_FRAMES,
  FRAME_RARITY_META,
  getEquippedBannerFrameId,
  getEquippedFrameId,
  getOwnedBannerFrameIds,
  getOwnedFrameIds,
  saveOwnedBannerFrameIds,
  saveOwnedFrameIds,
  setEquippedBannerFrameId,
  setEquippedFrameId,
  type AvatarFrameDef,
  type FrameRarity
} from '../data/avatarFrames';

import {
  compressBackgroundImage,
  getPresetBackgroundStyle,
  getThemeMeta,
  readAppThemeSettings,
  saveAppThemeSettings,
  THEME_PALETTES,
  type AppBgPreset,
  type AppThemeSettings
} from '../utils/appTheme';
import { getAppLanguage } from '../utils/appLanguage';
import { incrementTieredBadge } from '../data/tieredAchievements';

interface TimeStoreModalProps {
  timeBalance: number;
  freezes: number;
  userName?: string;
  userNickname?: string;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  level?: number;
  onSpendTime: (amount: number) => void;
  onEarnTime: (amount: number) => void;
  onAddFreeze: (count: number) => void;
  onActivateXp2x: () => void;
  onClose: () => void;
}

interface StoreCategory {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  badge: string;
}

interface SlotItemDef {
  id: string;
  icon: string;
  title: string;
  baseLimit: number;
  price: number;
}

const UNLOCKABLE_SLOTS: SlotItemDef[] = [
  { id: 'note_folders', icon: '📁', title: 'Папка в Нотатках', baseLimit: 3, price: 150 },
  { id: 'finance_streams', icon: '💎', title: 'Фінансовий потік', baseLimit: 2, price: 200 },
  { id: 'day_templates', icon: '⚡', title: 'Шаблон дня (Розклад)', baseLimit: 2, price: 200 },
  { id: 'time_capsules', icon: '⏳', title: 'Капсула часу', baseLimit: 2, price: 250 },
  { id: 'cook_dishes', icon: '🍳', title: 'Страва «Готувати vs Купити»', baseLimit: 3, price: 100 },
  { id: 'calc_presets', icon: '🧮', title: 'Пресет стартап-калькулятора', baseLimit: 3, price: 150 }
];

const SLOTS_STORAGE_KEY = 'tc3_unlocked_slots_v1';
const MAX_ADS_PER_DAY = 2;

function getTodayAdKey() {
  return `tc3_ad_views_${new Date().toISOString().slice(0, 10)}`;
}

const STORE_CATEGORIES: StoreCategory[] = [
  {
    id: 'slots',
    icon: '🔓',
    title: 'Слоти та розширення функцій',
    subtitle: 'Додаткові слоти для потоків, місій, капсул часу й шаблонів дня',
    badge: '6 функцій'
  },
  {
    id: 'frames',
    icon: '👑',
    title: 'Міфічні рамки профілю',
    subtitle: '36 рамок для аватарки та 36 рамок для шапки профілю',
    badge: '72 рамки'
  },
  {
    id: 'themes',
    icon: '🎨',
    title: 'Теми та фони',
    subtitle: 'Преміум-оформлення інтерфейсу та ексклюзивні фони',
    badge: 'Кастомізація'
  }
];

export function TimeStoreModal({
  timeBalance,
  freezes,
  userName = 'Віктор Малєєв',
  userNickname = '@victor',
  avatarUrl,
  bannerUrl,
  level = 1,
  onSpendTime,
  onEarnTime,
  onAddFreeze,
  onActivateXp2x,
  onClose
}: TimeStoreModalProps) {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [frameTarget, setFrameTarget] = useState<'avatar' | 'banner'>('avatar');
  const [frameFilter, setFrameFilter] = useState<'all' | FrameRarity>('all');
  const [ownedFrames, setOwnedFrames] = useState<string[]>(() => getOwnedFrameIds());
  const [equippedFrame, setEquippedFrame] = useState<string | null>(() => getEquippedFrameId());
  const [ownedBannerFrames, setOwnedBannerFrames] = useState<string[]>(() =>
    getOwnedBannerFrameIds()
  );
  const [equippedBannerFrame, setEquippedBannerFrame] = useState<string | null>(() =>
    getEquippedBannerFrameId()
  );
  const [tryOnFrame, setTryOnFrame] = useState<AvatarFrameDef | null>(null);
  const [appTheme, setAppTheme] = useState<AppThemeSettings>(() => readAppThemeSettings());
  const [isUploadingBg, setIsUploadingBg] = useState(false);
  const isUk = getAppLanguage() === 'uk';

  const updateTheme = (next: AppThemeSettings) => {
    setAppTheme(next);
    saveAppThemeSettings(next);
  };
  const [toast, setToast] = useState<string | null>(null);
  const [extraSlots, setExtraSlots] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(SLOTS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [adsWatchedToday, setAdsWatchedToday] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(getTodayAdKey()) || '0') || 0;
    } catch {
      return 0;
    }
  });
  const [activeAdSlot, setActiveAdSlot] = useState<SlotItemDef | null>(null);
  const [adSecondsLeft, setAdSecondsLeft] = useState<number>(5);
  const userInitial = (userName.trim()[0] || 'В').toUpperCase();

  useEffect(() => {
    if (!activeAdSlot) return;
    if (adSecondsLeft <= 0) return;
    const timer = window.setTimeout(() => setAdSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [activeAdSlot, adSecondsLeft]);

  const grantExtraSlot = (slot: SlotItemDef) => {
    setExtraSlots((prev) => {
      const next = { ...prev, [slot.id]: (prev[slot.id] || 0) + 1 };
      try {
        localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleBuySlotWithTime = (slot: SlotItemDef) => {
    if (timeBalance < slot.price) {
      notify(`Недостатньо $TIME (потрібно ${slot.price})`);
      return;
    }
    onSpendTime(slot.price);
    grantExtraSlot(slot);
    incrementTieredBadge('slot_architect', 1);
    incrementTieredBadge('time_investor', slot.price);
    playAppSound('success');
    triggerHaptic('success');
    notify(`🔓 +1 слот «${slot.title}» відкрито!`);
  };

  const handleStartTestAdForSlot = (slot: SlotItemDef) => {
    if (adsWatchedToday >= MAX_ADS_PER_DAY) {
      notify('Ліміт реклами вичерпано (2/2 на сьогодні). Повертайся завтра!');
      return;
    }
    setAdSecondsLeft(5);
    setActiveAdSlot(slot);
  };

  const handleClaimAdReward = () => {
    if (!activeAdSlot || adSecondsLeft > 0) return;
    const nextCount = adsWatchedToday + 1;
    setAdsWatchedToday(nextCount);
    try {
      localStorage.setItem(getTodayAdKey(), String(nextCount));
    } catch {
      // ignore
    }
    grantExtraSlot(activeAdSlot);
    playAppSound('celebrate');
    triggerHaptic('success');
    notify(`🎬 +1 слот «${activeAdSlot.title}» відкрито за рекламу (${nextCount}/${MAX_ADS_PER_DAY})!`);
    setActiveAdSlot(null);
  };

  const activeOwnedList = frameTarget === 'avatar' ? ownedFrames : ownedBannerFrames;
  const activeEquippedId = frameTarget === 'avatar' ? equippedFrame : equippedBannerFrame;

  const handleBuyOrEquipFrame = (frame: AvatarFrameDef) => {
    const isBanner = frameTarget === 'banner';
    const currentOwned = isBanner ? ownedBannerFrames : ownedFrames;
    const currentEquipped = isBanner ? equippedBannerFrame : equippedFrame;
    const isOwned = currentOwned.includes(frame.id);

    if (isOwned) {
      const next = currentEquipped === frame.id ? null : frame.id;
      if (isBanner) {
        setEquippedBannerFrame(next);
        setEquippedBannerFrameId(next);
      } else {
        setEquippedFrame(next);
        setEquippedFrameId(next);
      }
      playAppSound('tap');
      triggerHaptic('light');
      notify(
        next
          ? `👑 Рамку ${isBanner ? 'шапки' : 'аватара'} «${frame.name}» одягнено!`
          : 'Рамку знято'
      );
      return;
    }
    if (timeBalance < frame.price) {
      notify(`Недостатньо $TIME (потрібно ${frame.price.toLocaleString('en-US')})`);
      return;
    }
    onSpendTime(frame.price);
    incrementTieredBadge('style_collector', 1);
    incrementTieredBadge('time_investor', frame.price);
    const nextOwned = [...currentOwned, frame.id];
    if (isBanner) {
      setOwnedBannerFrames(nextOwned);
      saveOwnedBannerFrameIds(nextOwned);
      setEquippedBannerFrame(frame.id);
      setEquippedBannerFrameId(frame.id);
    } else {
      setOwnedFrames(nextOwned);
      saveOwnedFrameIds(nextOwned);
      setEquippedFrame(frame.id);
      setEquippedFrameId(frame.id);
    }
    playAppSound('celebrate');
    triggerHaptic('success');
    notify(`✨ Куплено та одягнено «${frame.name}»!`);
  };

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleBuyFreeze = () => {
    if (freezes >= 2) {
      notify('У тебе вже максимум заморозок (2/2)');
      return;
    }
    if (timeBalance < 50) {
      notify('Недостатньо $TIME (потрібно 50)');
      return;
    }
    onSpendTime(50);
    onAddFreeze(1);
    incrementTieredBadge('time_investor', 50);
    playAppSound('success');
    triggerHaptic('success');
    notify('❄️ +1 Заморозка серії додана!');
  };

  const handleBuyXp2x = () => {
    if (timeBalance < 75) {
      notify('Недостатньо $TIME (потрібно 75)');
      return;
    }
    onSpendTime(75);
    onActivateXp2x();
    incrementTieredBadge('time_investor', 75);
    playAppSound('celebrate');
    triggerHaptic('success');
    notify('⚡ Помножувач XP 2× активовано!');
  };

  const handleWatchAd = () => {
    onEarnTime(50);
    playAppSound('success');
    triggerHaptic('medium');
    notify('🪙 +50 $TIME нараховано за перегляд!');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[120] mx-auto flex max-w-[430px] flex-col bg-transparent text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={() => {
            if (selectedCat) {
              setSelectedCat(null);
            } else {
              onClose();
            }
          }}
          aria-label="Назад"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90 transition-colors hover:bg-white/[0.1] active:scale-95"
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

        <h1 className="truncate text-center text-[1rem] font-extrabold tracking-tight text-white">
          {selectedCat
            ? STORE_CATEGORIES.find((c) => c.id === selectedCat)?.title
            : 'Магазин $TIME'}
        </h1>

        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[0.72rem] font-black text-amber-300">
          <AppIcon id="shop" size="xs" className="!rounded-full" />
          {timeBalance}
        </div>
      </header>

      {/* Centered Floating Toast (never shifts layout) */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-[95] w-[86%] max-w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-purple-300/60 bg-[#180a33]/95 px-4 py-3 text-center text-[0.82rem] font-extrabold text-purple-100 shadow-[0_14px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          {toast}
        </div>
      )}

      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-32 pt-4">

        {!selectedCat ? (
          <>
            {/* Main Store Categories */}
            <div className="space-y-2.5">
              <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-widest text-white/55">
                ОСНОВНІ РОЗДІЛИ МАГАЗИНУ
              </h2>

              <div className="space-y-2.5">
                {STORE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      playAppSound('tap');
                      triggerHaptic('light');
                      setSelectedCat(cat.id);
                    }}
                    className="tc-card flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-colors hover:border-purple-400/45 hover:bg-white/[0.06] active:scale-[0.99]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-purple-400/25 bg-purple-500/15 text-[1.25rem]">
                        {cat.id === 'slots' || cat.id === 'frames' || cat.id === 'themes' ? (
                          <AppIcon id={cat.id} size="md" className="!h-full !w-full !rounded-2xl" />
                        ) : (
                          cat.icon
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[0.9rem] font-extrabold text-white">
                          {cat.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[0.72rem] leading-snug text-white/55">
                          {cat.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[0.62rem] font-bold text-purple-200">
                        {cat.badge}
                      </span>
                      <span className="text-white/40">›</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : selectedCat === 'frames' ? (
          <div className="space-y-3">
            {/* Avatar vs Banner Frame Switcher */}
            <div className="tc-card grid grid-cols-2 gap-1.5 !rounded-full p-1">
              <button
                type="button"
                onClick={() => {
                  playAppSound('tap');
                  setFrameTarget('avatar');
                }}
                className={`cursor-pointer rounded-full py-2 text-[0.76rem] font-extrabold transition-all ${
                  frameTarget === 'avatar'
                    ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                👤 Аватарка (36)
              </button>
              <button
                type="button"
                onClick={() => {
                  playAppSound('tap');
                  setFrameTarget('banner');
                }}
                className={`cursor-pointer rounded-full py-2 text-[0.76rem] font-extrabold transition-all ${
                  frameTarget === 'banner'
                    ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                🖼️ Шапка (36)
              </button>
            </div>

            {/* Rarity filter pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {(
                [
                  { id: 'all', label: 'Усі (36)' },
                  { id: 'basic', label: 'Базові (20)' },
                  { id: 'medium', label: 'Середні (10)' },
                  { id: 'rare', label: 'Рідкісні (5)' },
                  { id: 'mythic', label: 'Супер (1)' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFrameFilter(tab.id)}
                  className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-[0.7rem] font-bold transition ${
                    frameFilter === tab.id
                      ? 'border-purple-400/70 bg-purple-600/30 text-white'
                      : 'border-white/10 bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 2-Column Stepped-Price Frames Grid */}
            <div className="grid grid-cols-2 gap-3">
              {AVATAR_FRAMES.filter(
                (f) => frameFilter === 'all' || f.rarity === frameFilter
              ).map((frame) => {
                const isOwned = activeOwnedList.includes(frame.id);
                const isEquipped = activeEquippedId === frame.id;
                const rarityMeta = FRAME_RARITY_META[frame.rarity];

                return (
                  <div
                    key={frame.id}
                    className={`tc-card flex flex-col justify-between p-3 transition ${
                      isEquipped
                        ? '!border-amber-400/70 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                        : frame.rarity === 'mythic'
                          ? '!border-rose-400/55'
                          : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[0.62rem] font-bold text-white/45">
                        #{frame.index}
                      </span>
                      <span
                        className={`rounded-full border px-1.5 py-0.5 text-[0.58rem] font-extrabold ${rarityMeta.pillCls}`}
                      >
                        {rarityMeta.label}
                      </span>
                    </div>

                    {/* Live Preview (Avatar circle or Banner rectangle — tap to Try-On!) */}
                    <button
                      type="button"
                      onClick={() => {
                        playAppSound('tap');
                        setTryOnFrame(frame);
                      }}
                      className="my-3 flex w-full cursor-pointer justify-center transition-transform active:scale-95"
                      title="Приміряти на свій профіль"
                    >
                      {frameTarget === 'avatar' ? (
                        <div className="relative flex h-16 w-16 items-center justify-center">
                          {frame.animationTier === 'super' && (
                            <div
                              className="pointer-events-none absolute -inset-2 rounded-full opacity-75 blur-md animate-pulse"
                              style={{ background: frame.ringStyle }}
                            />
                          )}
                          {(frame.animationTier === 'cool' || frame.animationTier === 'super') && (
                            <div
                              className="pointer-events-none absolute -inset-1 rounded-full border border-amber-300/60 animate-[spin_3s_linear_infinite_reverse]"
                              style={{ borderStyle: 'dashed' }}
                            />
                          )}
                          <div
                            className={`absolute inset-0 rounded-full p-[3px] ${
                              frame.animationTier === 'super'
                                ? 'animate-[spin_2.2s_linear_infinite]'
                                : frame.animationTier === 'cool'
                                  ? 'animate-[spin_3.5s_linear_infinite]'
                                  : frame.animationTier === 'basic'
                                    ? 'animate-pulse'
                                    : ''
                            }`}
                            style={{
                              background: frame.ringStyle,
                              boxShadow: frame.glowStyle
                            }}
                          />
                          <div className="relative z-10 flex h-[54px] w-[54px] items-center justify-center overflow-hidden rounded-full bg-[#120922] text-[1.1rem] font-black text-white/90">
                            {avatarUrl ? (
                              <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              userInitial
                            )}
                          </div>
                          {frame.badgeEmoji && (
                            <span className="absolute -bottom-1 -right-1 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#120922] text-[0.68rem]">
                              {frame.badgeEmoji}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="relative h-14 w-full overflow-hidden rounded-xl p-[2.5px]">
                          {/* Animated border layer (never covers photo) */}
                          <div
                            className={`absolute inset-0 rounded-xl ${
                              frame.animationTier === 'super'
                                ? 'animate-[spin_3s_linear_infinite]'
                                : frame.animationTier === 'cool'
                                  ? 'animate-[spin_4.5s_linear_infinite]'
                                  : ''
                            }`}
                            style={{
                              background: frame.ringStyle,
                              boxShadow: frame.glowStyle,
                              transform:
                                frame.animationTier === 'cool' || frame.animationTier === 'super'
                                  ? 'scale(1.6)'
                                  : undefined
                            }}
                          />
                          <div className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-[10px] bg-gradient-to-br from-purple-950/90 via-[#150b2b] to-fuchsia-950/80">
                            {bannerUrl ? (
                              <img src={bannerUrl} alt="" className="h-full w-full object-cover opacity-90" />
                            ) : (
                              <span className="text-[0.62rem] font-bold text-white/45">ШАПКА</span>
                            )}
                            {/* Clean light-sweep blik on all Medium frames */}
                            {frame.rarity === 'medium' && (
                              <div
                                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                style={{ animation: 'tcBannerSweep 3s linear infinite' }}
                              />
                            )}
                          </div>
                          {/* Glowing corner dots on Rare & Super frames */}
                          {(frame.rarity === 'rare' || frame.rarity === 'mythic') && (
                            <>
                              <span className="pointer-events-none absolute left-1 top-1 z-20 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047] animate-pulse" />
                              <span className="pointer-events-none absolute right-1 top-1 z-20 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047] animate-pulse" />
                              <span className="pointer-events-none absolute bottom-1 left-1 z-20 h-1.5 w-1.5 rounded-full bg-purple-300 shadow-[0_0_6px_#d8b4fe] animate-pulse" />
                              <span className="pointer-events-none absolute bottom-1 right-1 z-20 h-1.5 w-1.5 rounded-full bg-purple-300 shadow-[0_0_6px_#d8b4fe] animate-pulse" />
                            </>
                          )}
                          {frame.rarity === 'mythic' && (
                            <span className="pointer-events-none absolute -top-0.5 left-1/2 z-20 -translate-x-1/2 text-[0.62rem] drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]">
                              👑
                            </span>
                          )}
                        </div>
                      )}
                    </button>

                    <div className="text-center">
                      <p className="truncate text-[0.8rem] font-extrabold text-white">
                        {frame.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          playAppSound('tap');
                          setTryOnFrame(frame);
                        }}
                        className="mt-1.5 w-full cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] py-1 text-[0.64rem] font-bold text-white/75 hover:bg-white/[0.08] hover:text-white"
                      >
                        👁 Приміряти
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBuyOrEquipFrame(frame)}
                        className={`mt-2 w-full cursor-pointer rounded-xl border py-1.5 font-mono text-[0.68rem] font-black transition active:scale-95 ${
                          isEquipped
                            ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                            : isOwned
                              ? 'border-purple-400/50 bg-purple-600/25 text-purple-100'
                              : 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                        }`}
                      >
                        {isEquipped
                          ? '✓ Одягнено'
                          : isOwned
                            ? 'Одягнути'
                            : `${frame.price.toLocaleString('en-US')} $TIME`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : selectedCat === 'slots' ? (
          <div className="space-y-3">
            <div className="tc-card flex items-center justify-between border-purple-400/30 bg-purple-950/25 px-3.5 py-2.5">
              <span className="text-[0.74rem] font-bold text-white/80">
                🎬 Реклама на сьогодні
              </span>
              <span className="font-mono text-[0.74rem] font-black text-amber-300">
                {adsWatchedToday} / {MAX_ADS_PER_DAY}
              </span>
            </div>

            {UNLOCKABLE_SLOTS.map((slot) => {
              const ownedExtra = extraSlots[slot.id] || 0;
              const totalLimit = slot.baseLimit + ownedExtra;
              const adsExhausted = adsWatchedToday >= MAX_ADS_PER_DAY;
              return (
                <div key={slot.id} className="tc-card space-y-2.5 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-lg">
                        {slot.icon}
                      </span>
                      <div>
                        <p className="text-[0.86rem] font-extrabold text-white">{slot.title}</p>
                        <p className="text-[0.7rem] text-white/55">
                          Доступно слотів: <strong className="text-purple-200">{totalLimit}</strong>{' '}
                          {ownedExtra > 0 ? `(+${ownedExtra} куплено)` : '(базово)'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleBuySlotWithTime(slot)}
                      className="cursor-pointer rounded-xl border border-amber-400/45 bg-amber-500/15 py-2 font-mono text-[0.72rem] font-black text-amber-200 hover:bg-amber-500/25 active:scale-95"
                    >
                      +1 за {slot.price} $TIME
                    </button>
                    <button
                      type="button"
                      disabled={adsExhausted}
                      onClick={() => handleStartTestAdForSlot(slot)}
                      className={`cursor-pointer rounded-xl border py-2 text-[0.72rem] font-extrabold transition active:scale-95 ${
                        adsExhausted
                          ? 'cursor-not-allowed border-white/10 bg-white/[0.03] text-white/35'
                          : 'border-purple-400/50 bg-purple-600/25 text-purple-100 hover:bg-purple-600/35'
                      }`}
                    >
                      {adsExhausted ? 'Ліміт 2/2' : '🎬 За рекламу'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : selectedCat === 'themes' ? (
          <div className="space-y-5">
            {/* Live Preview Card */}
            <div className="relative h-36 w-full overflow-hidden rounded-3xl border border-white/15 shadow-lg">
              {appTheme.bgPreset === 'custom' && appTheme.customImage ? (
                <>
                  <img
                    src={appTheme.customImage}
                    alt="Background preview"
                    className="h-full w-full object-cover"
                    style={{ filter: `blur(${appTheme.customBlur}px)` }}
                  />
                  <div
                    className="absolute inset-0 bg-black"
                    style={{ opacity: appTheme.customDim / 100 }}
                  />
                </>
              ) : (
                <div
                  className="h-full w-full"
                  style={getPresetBackgroundStyle(appTheme.bgPreset, appTheme.themeId)}
                />
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                <span
                  className="rounded-full border px-3 py-1 text-[0.68rem] font-black uppercase tracking-widest text-white shadow-md"
                  style={{
                    borderColor: getThemeMeta(appTheme.themeId).accent,
                    backgroundColor: 'rgba(0,0,0,0.45)'
                  }}
                >
                  {getThemeMeta(appTheme.themeId).emoji}{' '}
                  {isUk
                    ? getThemeMeta(appTheme.themeId).nameUk
                    : getThemeMeta(appTheme.themeId).nameEn}
                </span>
                <p className="mt-2 text-[0.76rem] font-semibold text-white/80">
                  {isUk ? 'Попередній перегляд теми' : 'Live Theme Preview'}
                </p>
              </div>
            </div>

            {/* 5 Color Themes */}
            <div className="space-y-2">
              <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-white/60">
                🎨 {isUk ? 'Кольорова тема' : 'Color Theme'}
              </h2>
              <div className="space-y-2">
                {THEME_PALETTES.map((palette) => {
                  const active = appTheme.themeId === palette.id;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      onClick={() => updateTheme({ ...appTheme, themeId: palette.id })}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all"
                      style={{
                        borderColor: active ? palette.accent : 'rgba(255,255,255,0.1)',
                        backgroundColor: active
                          ? 'rgba(255,255,255,0.07)'
                          : 'rgba(255,255,255,0.025)',
                        boxShadow: active ? `0 0 22px ${palette.accent}40` : 'none'
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg"
                          style={{
                            borderColor: `${palette.accent}88`,
                            backgroundColor: `${palette.accent}25`
                          }}
                        >
                          {palette.emoji}
                        </span>
                        <div>
                          <p className="text-[0.88rem] font-extrabold text-white">
                            {isUk ? palette.nameUk : palette.nameEn}
                          </p>
                          <p className="text-[0.72rem] text-white/55">
                            {isUk ? palette.descUk : palette.descEn}
                          </p>
                        </div>
                      </div>
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[0.68rem] font-black"
                        style={{
                          borderColor: active ? palette.accent : 'rgba(255,255,255,0.2)',
                          backgroundColor: active ? palette.accent : 'transparent',
                          color: '#fff'
                        }}
                      >
                        {active ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Background Pattern Presets */}
            <div className="space-y-2">
              <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-white/60">
                🌌 {isUk ? 'Стиль фону' : 'Background Style'}
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'default', labelUk: 'Градієнт', labelEn: 'Gradient' },
                    { id: 'chrono-nebula', labelUk: 'Точки', labelEn: 'Dot Matrix' },
                    { id: 'neuro-matrix', labelUk: 'Ромби', labelEn: 'Diamonds' },
                    { id: 'cyber-grid', labelUk: 'Сітка', labelEn: 'Cyber Grid' }
                  ] as { id: AppBgPreset; labelUk: string; labelEn: string }[]
                ).map((preset) => {
                  const active = appTheme.bgPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateTheme({ ...appTheme, bgPreset: preset.id })}
                      className="relative h-20 cursor-pointer overflow-hidden rounded-2xl border text-left transition-all"
                      style={{
                        ...getPresetBackgroundStyle(preset.id, appTheme.themeId),
                        borderColor: active
                          ? getThemeMeta(appTheme.themeId).accent
                          : 'rgba(255,255,255,0.12)'
                      }}
                    >
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/55 px-3 py-1.5 backdrop-blur-sm">
                        <span className="text-[0.74rem] font-extrabold text-white">
                          {isUk ? preset.labelUk : preset.labelEn}
                        </span>
                        {active && (
                          <span className="text-[0.7rem] font-black text-emerald-300">✓</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Background Image Upload */}
            <div className="tc-card space-y-3 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[0.78rem] font-extrabold text-white">
                  🖼️ {isUk ? 'Власне фото на фон' : 'Custom Background Photo'}
                </p>
                {appTheme.customImage && (
                  <button
                    type="button"
                    onClick={() =>
                      updateTheme({
                        ...appTheme,
                        customImage: null,
                        bgPreset: appTheme.bgPreset === 'custom' ? 'default' : appTheme.bgPreset
                      })
                    }
                    className="cursor-pointer text-[0.7rem] font-bold text-rose-400 hover:text-rose-300"
                  >
                    {isUk ? 'Видалити' : 'Remove'}
                  </button>
                )}
              </div>

              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-purple-400/45 bg-purple-500/10 py-3 text-[0.78rem] font-extrabold text-purple-200 transition-colors hover:bg-purple-500/20">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setIsUploadingBg(true);
                    const dataUrl = await compressBackgroundImage(file);
                    setIsUploadingBg(false);
                    if (dataUrl) {
                      updateTheme({
                        ...appTheme,
                        customImage: dataUrl,
                        bgPreset: 'custom'
                      });
                    }
                    e.target.value = '';
                  }}
                />
                <span>
                  {isUploadingBg
                    ? isUk
                      ? 'Обробка фото...'
                      : 'Processing photo...'
                    : appTheme.customImage
                      ? isUk
                        ? '📷 Замінити фото фону'
                        : '📷 Replace Background Photo'
                      : isUk
                        ? '📷 Завантажити фото з галереї'
                        : '📷 Upload Photo from Gallery'}
                </span>
              </label>

              {appTheme.customImage && (
                <div className="space-y-3 pt-1">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[0.72rem] font-bold text-white/70">
                      <span>{isUk ? 'Розмиття' : 'Blur'}</span>
                      <span>{appTheme.customBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      value={appTheme.customBlur}
                      onChange={(e) =>
                        updateTheme({
                          ...appTheme,
                          bgPreset: 'custom',
                          customBlur: Number(e.target.value)
                        })
                      }
                      className="w-full accent-purple-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[0.72rem] font-bold text-white/70">
                      <span>{isUk ? 'Затемнення' : 'Dimming'}</span>
                      <span>{appTheme.customDim}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={85}
                      value={appTheme.customDim}
                      onChange={(e) =>
                        updateTheme({
                          ...appTheme,
                          bgPreset: 'custom',
                          customDim: Number(e.target.value)
                        })
                      }
                      className="w-full accent-purple-500"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="tc-card space-y-2 p-6 text-center">
            <p className="text-3xl">
              {STORE_CATEGORIES.find((c) => c.id === selectedCat)?.icon}
            </p>
            <p className="text-[0.94rem] font-extrabold text-white">
              {STORE_CATEGORIES.find((c) => c.id === selectedCat)?.title}
            </p>
            <p className="text-[0.76rem] text-white/60">
              {STORE_CATEGORIES.find((c) => c.id === selectedCat)?.subtitle}
            </p>
            <p className="pt-2 text-[0.72rem] font-bold text-purple-300">
              Готово до детального наповнення товарами
            </p>
          </div>
        )}
      </div>

      {/* Test Rewarded Ad Modal (5-second simulated video ad, max 2/day) */}
      {activeAdSlot && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/90 p-5 backdrop-blur-md">
          <div className="w-full max-w-[340px] space-y-4 rounded-3xl border border-purple-400/45 bg-[#120922] p-5 text-center shadow-2xl">
            <div className="flex items-center justify-between text-[0.7rem] font-bold text-white/55">
              <span>🎬 ТЕСТОВА РЕКЛАМА</span>
              <span className="font-mono text-amber-300">
                {adSecondsLeft > 0 ? `${adSecondsLeft} с` : 'Готово!'}
              </span>
            </div>

            <div className="flex h-36 flex-col items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-purple-900/50 via-[#1b0e36] to-amber-900/35 p-4">
              <span className="text-4xl">{activeAdSlot.icon}</span>
              <p className="mt-2 text-[0.9rem] font-extrabold text-white">
                TIME CAPITAL · Партнерський ролик
              </p>
              <p className="mt-1 text-[0.72rem] text-white/60">
                Нагорода: +1 слот «{activeAdSlot.title}»
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveAdSlot(null)}
                className="cursor-pointer rounded-2xl border border-white/15 bg-white/[0.05] py-2.5 text-[0.76rem] font-bold text-white/70"
              >
                Закрити
              </button>
              <button
                type="button"
                disabled={adSecondsLeft > 0}
                onClick={handleClaimAdReward}
                className="cursor-pointer rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 text-[0.76rem] font-black text-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                {adSecondsLeft > 0 ? `Чекай (${adSecondsLeft}с)` : '✓ Забрати слот'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Frame Try-On Modal */}
      {tryOnFrame && (
        <div
          onClick={() => setTryOnFrame(null)}
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] overflow-hidden rounded-3xl border border-purple-400/40 bg-[#120922] shadow-2xl"
          >
            {/* Simulated Profile Banner (with live banner frame when frameTarget === 'banner') */}
            <div className="relative p-2.5 pb-0">
              <div
                className={`relative h-28 w-full overflow-hidden rounded-2xl ${
                  frameTarget === 'banner' ? 'p-[3px]' : ''
                }`}
                style={
                  frameTarget === 'banner'
                    ? {
                        boxShadow: tryOnFrame.glowStyle
                      }
                    : undefined
                }
              >
                {frameTarget === 'banner' && (
                  <div
                    className={`pointer-events-none absolute inset-0 rounded-2xl ${
                      tryOnFrame.animationTier === 'super'
                        ? 'animate-[spin_3s_linear_infinite]'
                        : tryOnFrame.animationTier === 'cool'
                          ? 'animate-[spin_4.5s_linear_infinite]'
                          : ''
                    }`}
                    style={{
                      background: tryOnFrame.ringStyle,
                      transform:
                        tryOnFrame.animationTier === 'cool' || tryOnFrame.animationTier === 'super'
                          ? 'scale(1.8)'
                          : undefined
                    }}
                  />
                )}
                <div className="relative z-10 h-full w-full overflow-hidden rounded-[13px] bg-gradient-to-br from-purple-900/70 via-[#1b0e36] to-fuchsia-950/60">
                  {bannerUrl && (
                    <img src={bannerUrl} alt="" className="h-full w-full object-cover opacity-90" />
                  )}
                  {/* Clean light-sweep blik on Medium frames */}
                  {frameTarget === 'banner' && tryOnFrame.rarity === 'medium' && (
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      style={{ animation: 'tcBannerSweep 3s linear infinite' }}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setTryOnFrame(null)}
                    className="absolute right-2.5 top-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white"
                  >
                    ✕
                  </button>
                  <span
                    className={`absolute left-2.5 top-2.5 rounded-full border px-2.5 py-0.5 text-[0.64rem] font-extrabold backdrop-blur-md ${
                      FRAME_RARITY_META[tryOnFrame.rarity].pillCls
                    }`}
                  >
                    #{tryOnFrame.index} · {FRAME_RARITY_META[tryOnFrame.rarity].label}
                  </span>
                </div>
                {/* Glowing edge dots on Rare & Super frames */}
                {frameTarget === 'banner' &&
                  (tryOnFrame.rarity === 'rare' || tryOnFrame.rarity === 'mythic') && (
                    <>
                      <span className="pointer-events-none absolute left-1 top-1 z-20 h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047] animate-pulse" />
                      <span className="pointer-events-none absolute right-1 top-1 z-20 h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047] animate-pulse" />
                      <span className="pointer-events-none absolute bottom-1 left-1 z-20 h-2 w-2 rounded-full bg-purple-300 shadow-[0_0_8px_#d8b4fe] animate-pulse" />
                      <span className="pointer-events-none absolute bottom-1 right-1 z-20 h-2 w-2 rounded-full bg-purple-300 shadow-[0_0_8px_#d8b4fe] animate-pulse" />
                    </>
                  )}
                {frameTarget === 'banner' && tryOnFrame.rarity === 'mythic' && (
                  <span className="pointer-events-none absolute -top-0.5 left-1/2 z-20 -translate-x-1/2 text-xs drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]">
                    👑
                  </span>
                )}
              </div>
            </div>

            {/* Avatar with Live Frame on User's Profile */}
            <div className="relative z-30 -mt-12 flex flex-col items-center px-5 pb-5 text-center">
              <div className="relative flex h-24 w-24 items-center justify-center">
                {frameTarget === 'avatar' && tryOnFrame.animationTier === 'super' && (
                  <div
                    className="pointer-events-none absolute -inset-3 rounded-full opacity-80 blur-lg animate-pulse"
                    style={{ background: tryOnFrame.ringStyle }}
                  />
                )}
                {frameTarget === 'avatar' &&
                  (tryOnFrame.animationTier === 'cool' || tryOnFrame.animationTier === 'super') && (
                    <div
                      className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-amber-300/65 animate-[spin_3s_linear_infinite_reverse]"
                      style={{ borderStyle: 'dashed' }}
                    />
                  )}
                {frameTarget === 'avatar' && (
                  <div
                    className={`absolute inset-0 rounded-full p-[4px] ${
                      tryOnFrame.animationTier === 'super'
                        ? 'animate-[spin_2.2s_linear_infinite]'
                        : tryOnFrame.animationTier === 'cool'
                          ? 'animate-[spin_3.5s_linear_infinite]'
                          : tryOnFrame.animationTier === 'basic'
                            ? 'animate-pulse'
                            : ''
                    }`}
                    style={{
                      background: tryOnFrame.ringStyle,
                      boxShadow: tryOnFrame.glowStyle
                    }}
                  />
                )}
                <div className="relative z-10 flex h-[84px] w-[84px] items-center justify-center overflow-hidden rounded-full border-2 border-[#120922] bg-[#120922] text-2xl font-black text-white">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={userName} className="h-full w-full object-cover" />
                  ) : selectedCat === 'slots' ? (
          <div className="space-y-3">
            <div className="tc-card flex items-center justify-between border-purple-400/30 bg-purple-950/25 px-3.5 py-2.5">
              <span className="text-[0.74rem] font-bold text-white/80">
                🎬 Реклама на сьогодні
              </span>
              <span className="font-mono text-[0.74rem] font-black text-amber-300">
                {adsWatchedToday} / {MAX_ADS_PER_DAY}
              </span>
            </div>

            {UNLOCKABLE_SLOTS.map((slot) => {
              const ownedExtra = extraSlots[slot.id] || 0;
              const totalLimit = slot.baseLimit + ownedExtra;
              const adsExhausted = adsWatchedToday >= MAX_ADS_PER_DAY;
              return (
                <div key={slot.id} className="tc-card space-y-2.5 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-lg">
                        {slot.icon}
                      </span>
                      <div>
                        <p className="text-[0.86rem] font-extrabold text-white">{slot.title}</p>
                        <p className="text-[0.7rem] text-white/55">
                          Доступно слотів: <strong className="text-purple-200">{totalLimit}</strong>{' '}
                          {ownedExtra > 0 ? `(+${ownedExtra} куплено)` : '(базово)'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleBuySlotWithTime(slot)}
                      className="cursor-pointer rounded-xl border border-amber-400/45 bg-amber-500/15 py-2 font-mono text-[0.72rem] font-black text-amber-200 hover:bg-amber-500/25 active:scale-95"
                    >
                      +1 за {slot.price} $TIME
                    </button>
                    <button
                      type="button"
                      disabled={adsExhausted}
                      onClick={() => handleStartTestAdForSlot(slot)}
                      className={`cursor-pointer rounded-xl border py-2 text-[0.72rem] font-extrabold transition active:scale-95 ${
                        adsExhausted
                          ? 'cursor-not-allowed border-white/10 bg-white/[0.03] text-white/35'
                          : 'border-purple-400/50 bg-purple-600/25 text-purple-100 hover:bg-purple-600/35'
                      }`}
                    >
                      {adsExhausted ? 'Ліміт 2/2' : '🎬 За рекламу'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : selectedCat === 'themes' ? (
          <div className="space-y-5">
            {/* Live Preview Card */}
            <div className="relative h-36 w-full overflow-hidden rounded-3xl border border-white/15 shadow-lg">
              {appTheme.bgPreset === 'custom' && appTheme.customImage ? (
                <>
                  <img
                    src={appTheme.customImage}
                    alt="Background preview"
                    className="h-full w-full object-cover"
                    style={{ filter: `blur(${appTheme.customBlur}px)` }}
                  />
                  <div
                    className="absolute inset-0 bg-black"
                    style={{ opacity: appTheme.customDim / 100 }}
                  />
                </>
              ) : (
                <div
                  className="h-full w-full"
                  style={getPresetBackgroundStyle(appTheme.bgPreset, appTheme.themeId)}
                />
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                <span
                  className="rounded-full border px-3 py-1 text-[0.68rem] font-black uppercase tracking-widest text-white shadow-md"
                  style={{
                    borderColor: getThemeMeta(appTheme.themeId).accent,
                    backgroundColor: 'rgba(0,0,0,0.45)'
                  }}
                >
                  {getThemeMeta(appTheme.themeId).emoji}{' '}
                  {isUk
                    ? getThemeMeta(appTheme.themeId).nameUk
                    : getThemeMeta(appTheme.themeId).nameEn}
                </span>
                <p className="mt-2 text-[0.76rem] font-semibold text-white/80">
                  {isUk ? 'Попередній перегляд теми' : 'Live Theme Preview'}
                </p>
              </div>
            </div>

            {/* 5 Color Themes */}
            <div className="space-y-2">
              <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-white/60">
                🎨 {isUk ? 'Кольорова тема' : 'Color Theme'}
              </h2>
              <div className="space-y-2">
                {THEME_PALETTES.map((palette) => {
                  const active = appTheme.themeId === palette.id;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      onClick={() => updateTheme({ ...appTheme, themeId: palette.id })}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all"
                      style={{
                        borderColor: active ? palette.accent : 'rgba(255,255,255,0.1)',
                        backgroundColor: active
                          ? 'rgba(255,255,255,0.07)'
                          : 'rgba(255,255,255,0.025)',
                        boxShadow: active ? `0 0 22px ${palette.accent}40` : 'none'
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg"
                          style={{
                            borderColor: `${palette.accent}88`,
                            backgroundColor: `${palette.accent}25`
                          }}
                        >
                          {palette.emoji}
                        </span>
                        <div>
                          <p className="text-[0.88rem] font-extrabold text-white">
                            {isUk ? palette.nameUk : palette.nameEn}
                          </p>
                          <p className="text-[0.72rem] text-white/55">
                            {isUk ? palette.descUk : palette.descEn}
                          </p>
                        </div>
                      </div>
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[0.68rem] font-black"
                        style={{
                          borderColor: active ? palette.accent : 'rgba(255,255,255,0.2)',
                          backgroundColor: active ? palette.accent : 'transparent',
                          color: '#fff'
                        }}
                      >
                        {active ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Background Pattern Presets */}
            <div className="space-y-2">
              <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-white/60">
                🌌 {isUk ? 'Стиль фону' : 'Background Style'}
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'default', labelUk: 'Градієнт', labelEn: 'Gradient' },
                    { id: 'chrono-nebula', labelUk: 'Точки', labelEn: 'Dot Matrix' },
                    { id: 'neuro-matrix', labelUk: 'Ромби', labelEn: 'Diamonds' },
                    { id: 'cyber-grid', labelUk: 'Сітка', labelEn: 'Cyber Grid' }
                  ] as { id: AppBgPreset; labelUk: string; labelEn: string }[]
                ).map((preset) => {
                  const active = appTheme.bgPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateTheme({ ...appTheme, bgPreset: preset.id })}
                      className="relative h-20 cursor-pointer overflow-hidden rounded-2xl border text-left transition-all"
                      style={{
                        ...getPresetBackgroundStyle(preset.id, appTheme.themeId),
                        borderColor: active
                          ? getThemeMeta(appTheme.themeId).accent
                          : 'rgba(255,255,255,0.12)'
                      }}
                    >
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/55 px-3 py-1.5 backdrop-blur-sm">
                        <span className="text-[0.74rem] font-extrabold text-white">
                          {isUk ? preset.labelUk : preset.labelEn}
                        </span>
                        {active && (
                          <span className="text-[0.7rem] font-black text-emerald-300">✓</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Background Image Upload */}
            <div className="tc-card space-y-3 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[0.78rem] font-extrabold text-white">
                  🖼️ {isUk ? 'Власне фото на фон' : 'Custom Background Photo'}
                </p>
                {appTheme.customImage && (
                  <button
                    type="button"
                    onClick={() =>
                      updateTheme({
                        ...appTheme,
                        customImage: null,
                        bgPreset: appTheme.bgPreset === 'custom' ? 'default' : appTheme.bgPreset
                      })
                    }
                    className="cursor-pointer text-[0.7rem] font-bold text-rose-400 hover:text-rose-300"
                  >
                    {isUk ? 'Видалити' : 'Remove'}
                  </button>
                )}
              </div>

              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-purple-400/45 bg-purple-500/10 py-3 text-[0.78rem] font-extrabold text-purple-200 transition-colors hover:bg-purple-500/20">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setIsUploadingBg(true);
                    const dataUrl = await compressBackgroundImage(file);
                    setIsUploadingBg(false);
                    if (dataUrl) {
                      updateTheme({
                        ...appTheme,
                        customImage: dataUrl,
                        bgPreset: 'custom'
                      });
                    }
                    e.target.value = '';
                  }}
                />
                <span>
                  {isUploadingBg
                    ? isUk
                      ? 'Обробка фото...'
                      : 'Processing photo...'
                    : appTheme.customImage
                      ? isUk
                        ? '📷 Замінити фото фону'
                        : '📷 Replace Background Photo'
                      : isUk
                        ? '📷 Завантажити фото з галереї'
                        : '📷 Upload Photo from Gallery'}
                </span>
              </label>

              {appTheme.customImage && (
                <div className="space-y-3 pt-1">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[0.72rem] font-bold text-white/70">
                      <span>{isUk ? 'Розмиття' : 'Blur'}</span>
                      <span>{appTheme.customBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      value={appTheme.customBlur}
                      onChange={(e) =>
                        updateTheme({
                          ...appTheme,
                          bgPreset: 'custom',
                          customBlur: Number(e.target.value)
                        })
                      }
                      className="w-full accent-purple-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[0.72rem] font-bold text-white/70">
                      <span>{isUk ? 'Затемнення' : 'Dimming'}</span>
                      <span>{appTheme.customDim}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={85}
                      value={appTheme.customDim}
                      onChange={(e) =>
                        updateTheme({
                          ...appTheme,
                          bgPreset: 'custom',
                          customDim: Number(e.target.value)
                        })
                      }
                      className="w-full accent-purple-500"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        ) : (
                    userInitial
                  )}
                </div>
                {frameTarget === 'avatar' && tryOnFrame.badgeEmoji && (
                  <span className="absolute -bottom-1 -right-1 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-[#120922] text-sm shadow-lg">
                    {tryOnFrame.badgeEmoji}
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-[1.05rem] font-black text-white">{userName}</h3>
              <p className="text-[0.75rem] text-white/55">
                {userNickname} · Lvl {level}
              </p>

              <div className="mt-3 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2">
                <button
                  type="button"
                  onClick={() => {
                    const idx = AVATAR_FRAMES.findIndex((f) => f.id === tryOnFrame.id);
                    const prev = AVATAR_FRAMES[(idx - 1 + AVATAR_FRAMES.length) % AVATAR_FRAMES.length];
                    setTryOnFrame(prev);
                  }}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-white/15"
                >
                  ‹
                </button>
                <div className="min-w-0 px-2">
                  <p className="truncate text-[0.86rem] font-extrabold text-white">
                    {tryOnFrame.name}
                  </p>
                  <p className="font-mono text-[0.7rem] font-bold text-amber-300">
                    {tryOnFrame.price.toLocaleString('en-US')} $TIME
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const idx = AVATAR_FRAMES.findIndex((f) => f.id === tryOnFrame.id);
                    const next = AVATAR_FRAMES[(idx + 1) % AVATAR_FRAMES.length];
                    setTryOnFrame(next);
                  }}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-white/15"
                >
                  ›
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleBuyOrEquipFrame(tryOnFrame)}
                className={`mt-3 w-full cursor-pointer rounded-2xl border py-2.5 font-mono text-[0.78rem] font-black transition active:scale-95 ${
                  activeEquippedId === tryOnFrame.id
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : activeOwnedList.includes(tryOnFrame.id)
                      ? 'border-purple-400/60 bg-purple-600/35 text-white'
                      : 'border-amber-400/50 bg-gradient-to-r from-amber-500 to-orange-500 text-black'
                }`}
              >
                {activeEquippedId === tryOnFrame.id
                  ? '✓ Одягнено на профіль'
                  : activeOwnedList.includes(tryOnFrame.id)
                    ? 'Одягнути на профіль'
                    : `Купити за ${tryOnFrame.price.toLocaleString('en-US')} $TIME`}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
