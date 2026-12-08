import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppTranslation } from '../i18n/translations';
import { getUserPrefs, PREFS_CHANGED_EVENT } from '../utils/userPrefs';
import {
  ALL_NAV_SLOT_OPTIONS,
  BOTTOM_NAV_CHANGED_EVENT,
  getBottomNavSlots,
  type NavSlotId
} from '../utils/bottomNavConfig';

export type MainTabId = 'home' | 'schedule' | 'ai' | 'missions' | 'more';

interface BottomNavProps {
  activeTab: MainTabId;
  activeToolId?: NavSlotId | null;
  onChangeTab: (tab: MainTabId) => void;
  onOpenTool?: (toolId: NavSlotId) => void;
  tabBadges?: Partial<Record<MainTabId, number>>;
}

const PRIMARY_TABS: Array<{ id: Exclude<MainTabId, 'more'>; label: string }> = [
  { id: 'home', label: 'Головна' },
  { id: 'schedule', label: 'Розклад' },
  { id: 'ai', label: 'AI Чат' },
  { id: 'missions', label: 'Виклики' }
];

function TabIcon({ id, active }: { id: NavSlotId | 'more'; active: boolean }) {
  const strokeWidth = active ? 2.3 : 1.9;
  if (id === 'home') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    );
  }
  if (id === 'schedule') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
      </svg>
    );
  }
  if (id === 'ai') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
      </svg>
    );
  }
  if (id === 'missions') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M12 11h4" />
        <path d="M12 16h4" />
        <path d="M8 11h.01" />
        <path d="M8 16h.01" />
      </svg>
    );
  }
  if (id === 'notes') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <polyline points="14 3 14 8 19 8" />
        <line x1="9" y1="13" x2="15" y2="13" />
        <line x1="9" y1="17" x2="13" y2="17" />
      </svg>
    );
  }
  if (id === 'finance') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3h12l4 6-10 12L2 9z" />
        <path d="M2 9h20M12 21 8.5 9 12 3l3.5 6z" />
      </svg>
    );
  }
  if (id === 'timers') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2.5M9.5 2.5h5" />
      </svg>
    );
  }
  if (id === 'recipe-vault') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      </svg>
    );
  }
  if (id === 'cook-vs-buy') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.2 15.2 21 21" />
        <circle cx="10.5" cy="10.5" r="2.2" />
      </svg>
    );
  }
  if (id === 'travel-gear') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="7" width="12" height="13" rx="2.5" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        <path d="M10 11v5M14 11v5M8 20v1.5M16 20v1.5" />
      </svg>
    );
  }
  if (id === 'time-capsule') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3h12M6 21h12M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4" />
      </svg>
    );
  }
  if (id === 'shop') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5v9M9.5 10c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2-1.1 2-2.5 2-2.5.9-2.5 2 1.1 2 2.5 2 2.5-.9 2.5-2" />
      </svg>
    );
  }
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <rect width="7" height="7" x="3" y="3" rx="1.5" />
      <rect width="7" height="7" x="14" y="3" rx="1.5" />
      <rect width="7" height="7" x="14" y="14" rx="1.5" />
      <rect width="7" height="7" x="3" y="14" rx="1.5" />
    </svg>
  );
}

export function BottomNav({ activeTab, activeToolId, onChangeTab, onOpenTool, tabBadges }: BottomNavProps) {
  const { t, lang } = useAppTranslation();
  const [animationsOn, setAnimationsOn] = useState<boolean>(() => getUserPrefs().animations);
  const [slots, setSlots] = useState<NavSlotId[]>(() => getBottomNavSlots());
  const [pressedToolId, setPressedToolId] = useState<NavSlotId | null>(null);

  useEffect(() => {
    const onPrefs = () => setAnimationsOn(getUserPrefs().animations);
    const onSlots = () => setSlots(getBottomNavSlots());
    window.addEventListener(PREFS_CHANGED_EVENT, onPrefs);
    window.addEventListener(BOTTOM_NAV_CHANGED_EVENT, onSlots);
    return () => {
      window.removeEventListener(PREFS_CHANGED_EVENT, onPrefs);
      window.removeEventListener(BOTTOM_NAV_CHANGED_EVENT, onSlots);
    };
  }, []);
  const mainLabelMap: Record<Exclude<MainTabId, 'more'>, string> = {
    home: t.navHome,
    schedule: t.navSchedule,
    ai: t.navAi,
    missions: t.navMissions
  };
  const isMoreActive = !activeToolId && activeTab === 'more';
  const moreBadgeCount = tabBadges?.more ?? 0;

  return (
    <nav
      className={`pointer-events-none fixed bottom-0 left-1/2 flex w-full max-w-[430px] -translate-x-1/2 items-center gap-2.5 px-3 pb-3 pt-1.5 ${
        activeToolId ? 'z-[140]' : 'z-20'
      }`}
    >
      {/* Main customizable Liquid Glass pill */}
      <div className="pointer-events-auto flex flex-1 items-center rounded-full border border-white/15 bg-[#120b24]/85 p-1 shadow-[0_12px_32px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
        {slots.map((slotId) => {
          const opt = ALL_NAV_SLOT_OPTIONS.find((o) => o.id === slotId);
          if (!opt) return null;
          const isMain = Boolean(opt.isMainTab);
          const active = activeToolId
            ? activeToolId === slotId
            : (isMain && activeTab === slotId) || pressedToolId === slotId;
          const badge = isMain ? (tabBadges?.[slotId as MainTabId] ?? 0) : 0;
          const label = isMain
            ? mainLabelMap[slotId as Exclude<MainTabId, 'more'>]
            : lang === 'uk'
              ? opt.labelUk
              : opt.labelEn;
          return (
            <motion.button
              key={slotId}
              type="button"
              whileTap={animationsOn ? { scale: 0.88 } : { scale: 0.95 }}
              onClick={() => {
                if (isMain) {
                  onChangeTab(slotId as MainTabId);
                } else {
                  setPressedToolId(slotId);
                  window.setTimeout(() => {
                    onOpenTool?.(slotId);
                    window.setTimeout(() => setPressedToolId(null), 180);
                  }, 110);
                }
              }}
              className={`relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full py-2 transition-colors ${
                active ? 'text-white' : 'text-white/60 hover:text-white/90'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="tcBottomNavDroplet"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-purple-300/45 bg-gradient-to-b from-[#9d6bff]/55 to-[#6d28d9]/80 shadow-[0_4px_20px_rgba(139,92,246,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]"
                />
              )}
              <motion.span
                animate={
                  pressedToolId === slotId
                    ? { scale: [1, 1.2, 1], y: [0, -2, 0] }
                    : { scale: 1, y: 0 }
                }
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="relative z-10 flex h-5 items-center justify-center"
              >
                <TabIcon id={slotId} active={active} />
              </motion.span>
              <span className="relative z-10 text-[0.64rem] font-bold tracking-tight">
                {label}
              </span>
              {badge > 0 && (
                <span className="absolute right-1.5 top-0.5 z-20 flex min-w-[20px] items-center justify-center rounded-full border-2 border-[#080412] bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-1.5 py-[1px] font-mono text-[0.6rem] font-black leading-tight text-white shadow-[0_0_12px_rgba(249,115,22,0.7)]">
                  +{badge}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Separate circular "Ще" button with spring & glow pulse when Animations are ON */}
      <motion.button
        type="button"
        whileTap={animationsOn ? { scale: 0.88 } : undefined}
        animate={
          animationsOn
            ? {
                scale: isMoreActive ? 1.04 : 1,
                boxShadow: isMoreActive
                  ? [
                      '0 12px 32px rgba(0,0,0,0.55), 0 0 18px rgba(139,92,246,0.55)',
                      '0 12px 32px rgba(0,0,0,0.55), 0 0 28px rgba(168,85,247,0.85)',
                      '0 12px 32px rgba(0,0,0,0.55), 0 0 18px rgba(139,92,246,0.55)'
                    ]
                  : '0 12px 32px rgba(0,0,0,0.55)'
              }
            : undefined
        }
        transition={
          animationsOn
            ? isMoreActive
              ? { boxShadow: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }, scale: { type: 'spring', stiffness: 420, damping: 24 } }
              : { type: 'spring', stiffness: 420, damping: 28 }
            : { duration: 0 }
        }
        onClick={() => onChangeTab('more')}
        className={`pointer-events-auto relative flex h-[60px] w-[60px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-full border border-white/15 bg-[#120b24]/85 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-colors ${
          isMoreActive ? 'text-white' : 'text-white/60 hover:text-white/90'
        }`}
      >
        {isMoreActive && (
          <motion.div
            initial={animationsOn ? { scale: 0.8, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={animationsOn ? { type: 'spring', stiffness: 420, damping: 26 } : { duration: 0 }}
            className="absolute inset-1.5 rounded-full border border-purple-300/45 bg-gradient-to-b from-[#9d6bff]/55 to-[#6d28d9]/80 shadow-[0_4px_20px_rgba(139,92,246,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]"
          />
        )}
        <motion.span
          animate={{ rotate: isMoreActive ? 45 : 0, scale: isMoreActive ? (animationsOn ? 1.12 : 1.04) : 1 }}
          transition={animationsOn ? { type: 'spring', stiffness: 360, damping: 20 } : { duration: 0 }}
          className="relative z-10 flex items-center justify-center"
        >
          <TabIcon id="more" active={isMoreActive} />
        </motion.span>
        <span className="relative z-10 text-[0.64rem] font-bold tracking-tight">{t.navMore}</span>

        {moreBadgeCount > 0 && (
          <motion.span
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute -right-1 -top-1.5 z-20 flex min-w-[26px] items-center justify-center rounded-full border-[2.5px] border-[#080412] bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-1.5 py-0.5 font-mono text-[0.66rem] font-black leading-none text-white shadow-[0_0_16px_rgba(249,115,22,0.75)]"
          >
            +{moreBadgeCount}
          </motion.span>
        )}
      </motion.button>
    </nav>
  );
}
