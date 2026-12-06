import { motion } from 'framer-motion';

export type MainTabId = 'home' | 'schedule' | 'ai' | 'missions' | 'more';

interface BottomNavProps {
  activeTab: MainTabId;
  onChangeTab: (tab: MainTabId) => void;
  tabBadges?: Partial<Record<MainTabId, number>>;
}

const PRIMARY_TABS: Array<{ id: Exclude<MainTabId, 'more'>; label: string }> = [
  { id: 'home', label: 'Головна' },
  { id: 'schedule', label: 'Розклад' },
  { id: 'ai', label: 'AI Чат' },
  { id: 'missions', label: 'Виклики' }
];

function TabIcon({ id, active }: { id: MainTabId; active: boolean }) {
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
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <rect width="7" height="7" x="3" y="3" rx="1.5" />
      <rect width="7" height="7" x="14" y="3" rx="1.5" />
      <rect width="7" height="7" x="14" y="14" rx="1.5" />
      <rect width="7" height="7" x="3" y="14" rx="1.5" />
    </svg>
  );
}

export function BottomNav({ activeTab, onChangeTab, tabBadges }: BottomNavProps) {
  const isMoreActive = activeTab === 'more';
  const moreBadgeCount = tabBadges?.more ?? 0;

  return (
    <nav className="pointer-events-none fixed bottom-0 left-1/2 z-20 flex w-full max-w-[430px] -translate-x-1/2 items-center gap-2.5 px-3 pb-3 pt-1.5">
      {/* Main 4-tab Liquid Glass pill */}
      <div className="pointer-events-auto flex flex-1 items-center rounded-full border border-white/15 bg-[#120b24]/85 p-1 shadow-[0_12px_32px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
        {PRIMARY_TABS.map((tab) => {
          const active = activeTab === tab.id;
          const badge = tabBadges?.[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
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
              <span className="relative z-10">
                <TabIcon id={tab.id} active={active} />
              </span>
              <span className="relative z-10 text-[0.64rem] font-bold tracking-tight">
                {tab.label}
              </span>
              {badge > 0 && (
                <span className="absolute right-1.5 top-0.5 z-20 flex min-w-[20px] items-center justify-center rounded-full border-2 border-[#080412] bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-1.5 py-[1px] font-mono text-[0.6rem] font-black leading-tight text-white shadow-[0_0_12px_rgba(249,115,22,0.7)]">
                  +{badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Separate circular "Ще" button with 45° rotating diamond animation & +N badge */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.93 }}
        onClick={() => onChangeTab('more')}
        className={`pointer-events-auto relative flex h-[60px] w-[60px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-full border border-white/15 bg-[#120b24]/85 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-colors ${
          isMoreActive ? 'text-white' : 'text-white/60 hover:text-white/90'
        }`}
      >
        {isMoreActive && (
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-1.5 rounded-full border border-purple-300/45 bg-gradient-to-b from-[#9d6bff]/55 to-[#6d28d9]/80 shadow-[0_4px_20px_rgba(139,92,246,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]"
          />
        )}
        <motion.span
          animate={{ rotate: isMoreActive ? 45 : 0, scale: isMoreActive ? 1.06 : 1 }}
          transition={{ type: 'spring', stiffness: 380, damping: 22 }}
          className="relative z-10 flex items-center justify-center"
        >
          <TabIcon id="more" active={isMoreActive} />
        </motion.span>
        <span className="relative z-10 text-[0.64rem] font-bold tracking-tight">Ще</span>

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
