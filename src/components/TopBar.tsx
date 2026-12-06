interface TopBarProps {
  streakDays: number;
  avatarUrl?: string | null;
  profileTitle?: string;
  profileSubtitle?: string;
  onProfileClick?: () => void;
  onStreakClick?: () => void;
  onStatsClick?: () => void;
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
  onQuickNoteClick
}: TopBarProps) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e0620]/32 px-4 pb-3 pt-4 shadow-[0_8px_28px_rgba(0,0,0,0.28)] backdrop-blur-xl backdrop-saturate-150">
      {/* 1. Profile (Avatar + Title) */}
      <button
        type="button"
        onClick={onProfileClick}
        className="flex min-w-0 cursor-pointer items-center gap-3 text-left transition-opacity hover:opacity-90 active:scale-[0.99]"
      >
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white shadow-[0_0_20px_rgba(139,92,246,0.45)]">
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
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-[#0b0714]" />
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
        </div>

        <div className="min-w-0">
          <p className="truncate text-[0.95rem] font-black tracking-tight text-white">
            {profileTitle}
          </p>
          <p className="truncate text-[0.74rem] font-medium text-purple-200/70">
            {profileSubtitle}
          </p>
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
