import { useEffect, useState } from 'react';
import {
  AvatarFrameDef,
  FRAME_CHANGED_EVENT,
  getEquippedFrame
} from '../data/avatarFrames';
import {
  ACHIEVEMENT_UNLOCKED_EVENT,
  getTotalUnclaimedCollectibles
} from '../data/tieredAchievements';

interface TopBarProps {
  streakDays: number;
  avatarUrl?: string | null;
  profileTitle?: string;
  profileSubtitle?: string;
  onProfileClick?: () => void;
  onStreakClick?: () => void;
  onStatsClick?: () => void;
  onSocialClick?: () => void;
  socialUnreadCount?: number;
  onQuickNoteClick?: () => void;
}

export function TopBar({
  streakDays,
  avatarUrl,
  profileTitle = 'TIME CAPITAL',
  profileSubtitle = 'Заповніть профіль →',
  onProfileClick,
  onStreakClick,
  onStatsClick,
  onSocialClick,
  socialUnreadCount = 0,
  onQuickNoteClick
}: TopBarProps) {
  const [equippedFrame, setEquippedFrame] = useState<AvatarFrameDef | null>(() =>
    getEquippedFrame()
  );
  const [unclaimedAchievements, setUnclaimedAchievements] = useState<number>(() =>
    getTotalUnclaimedCollectibles()
  );

  useEffect(() => {
    const sync = () => {
      setEquippedFrame(getEquippedFrame());
      setUnclaimedAchievements(getTotalUnclaimedCollectibles());
    };
    window.addEventListener(FRAME_CHANGED_EVENT, sync);
    window.addEventListener(ACHIEVEMENT_UNLOCKED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(FRAME_CHANGED_EVENT, sync);
      window.removeEventListener(ACHIEVEMENT_UNLOCKED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <header className="tc-card absolute inset-x-0 top-0 z-20 flex shrink-0 items-center justify-between gap-2 !rounded-b-[26px] !rounded-t-none !border-t-0 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
      {/* 1. Profile (Avatar + Title) */}
      <button
        type="button"
        onClick={onProfileClick}
        className="flex min-w-0 cursor-pointer items-center gap-3 text-left transition-opacity hover:opacity-90 active:scale-[0.99]"
      >
        <div
          style={
            equippedFrame
              ? {
                  background: equippedFrame.ringStyle,
                  boxShadow: equippedFrame.glowStyle
                }
              : undefined
          }
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${
            equippedFrame
              ? 'p-[2.5px]'
              : 'bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] shadow-[0_0_20px_rgba(139,92,246,0.45)]'
          }`}
        >
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#120824]">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="h-full w-full rounded-full object-cover" />
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            )}
          </div>
          {unclaimedAchievements > 0 && (
            <span
              aria-label="Доступне нове досягнення"
              className="absolute -right-0.5 -top-0.5 z-20 h-3 w-3 rounded-full border-2 border-[#080412] bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
            />
          )}
          {equippedFrame?.badgeEmoji && unclaimedAchievements === 0 && (
            <span className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-[#080412] bg-[#160b2c] text-[0.58rem] shadow">
              {equippedFrame.badgeEmoji}
            </span>
          )}
          {!avatarUrl && (
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-white/20 bg-[#18102b] text-[0.55rem] text-white/85">
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
            </span>
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-[0.95rem] font-black tracking-tight text-white">
            {profileTitle}
          </p>
          {profileSubtitle && (
            <p className="truncate text-[0.74rem] font-medium text-purple-200/70">
              {profileSubtitle}
            </p>
          )}
        </div>
      </button>

      {/* Right actions: Streak, Stats, Quick Note */}
      <div className="flex shrink-0 items-center gap-2">
        {/* 3. Streak */}
        <button
          type="button"
          onClick={onStreakClick}
          aria-label="Вогник серії"
          className="relative flex h-10 cursor-pointer items-center gap-1 rounded-full border border-orange-400/35 bg-black/45 px-2.5 transition-colors hover:border-orange-400/65"
        >
          <span className="text-[0.95rem] leading-none">🔥</span>
          <span className="font-mono text-[0.84rem] font-extrabold text-orange-300">
            {streakDays}
          </span>
        </button>

        {/* 4. Stats */}
        <button
          type="button"
          onClick={onStatsClick}
          aria-label="Статистика"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white active:scale-95"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" x2="18" y1="20" y2="10" />
            <line x1="12" x2="12" y1="20" y2="4" />
            <line x1="6" x2="6" y1="20" y2="14" />
          </svg>
        </button>

        {/* 4.5. Social Hub */}
        {onSocialClick && (
          <button
            type="button"
            onClick={onSocialClick}
            aria-label="Соціальний хаб"
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white active:scale-95"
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
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            {socialUnreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-[#080412] bg-rose-500 px-1 font-mono text-[0.58rem] font-black text-white">
                {socialUnreadCount > 9 ? '9+' : socialUnreadCount}
              </span>
            )}
          </button>
        )}

        {/* 5. Quick Note (+) */}
        <button
          type="button"
          onClick={onQuickNoteClick}
          aria-label="Швидка нотатка"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-purple-400/50 bg-gradient-to-b from-[#9d6bff]/35 to-[#6d28d9]/45 text-white shadow-[0_0_18px_rgba(139,92,246,0.35)] transition-transform hover:scale-105 active:scale-95"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" x2="12" y1="5" y2="19" />
            <line x1="5" x2="19" y1="12" y2="12" />
          </svg>
        </button>
      </div>
    </header>
  );
}
