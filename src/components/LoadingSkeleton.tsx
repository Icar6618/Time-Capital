/**
 * Exact glass-silhouette ("shadow of the design") skeletons for TIME CAPITAL 3.0.
 */

export function HomeScreenSkeleton() {
  return (
    <div className="fixed inset-0 z-[115] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* TopBar Silhouette */}
      <div className="flex shrink-0 items-center justify-between gap-2 rounded-b-[26px] border-b border-white/10 bg-white/[0.03] px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="flex items-center gap-3">
          <div className="tc-skeleton h-11 w-11 rounded-full" />
          <div className="space-y-1.5">
            <div className="tc-skeleton h-3.5 w-24 rounded-full" />
            <div className="tc-skeleton h-2.5 w-16 rounded-full" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="tc-skeleton h-9 w-12 rounded-full" />
          <div className="tc-skeleton h-10 w-10 rounded-full" />
          <div className="tc-skeleton h-10 w-10 rounded-full" />
          <div className="tc-skeleton h-10 w-10 rounded-full" />
        </div>
      </div>

      {/* Main Scroll Area Silhouette */}
      <div className="flex-1 space-y-3.5 overflow-hidden px-4 pt-4">
        {/* 1. Day Balance Card Silhouette */}
        <div className="rounded-[26px] border border-purple-400/20 bg-white/[0.035] p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="tc-skeleton h-3 w-28 rounded-full" />
              <div className="tc-skeleton h-7 w-36 rounded-full" />
            </div>
            <div className="tc-skeleton h-14 w-14 rounded-full" />
          </div>
          <div className="mt-4 tc-skeleton h-2.5 w-full rounded-full" />
        </div>

        {/* 2. Habits / Quick Widget Card Silhouette */}
        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <div className="tc-skeleton h-3.5 w-32 rounded-full" />
            <div className="tc-skeleton h-5 w-10 rounded-full" />
          </div>
          <div className="mt-3.5 flex items-center gap-2.5">
            <div className="tc-skeleton h-10 flex-1 rounded-2xl" />
            <div className="tc-skeleton h-10 flex-1 rounded-2xl" />
            <div className="tc-skeleton h-10 flex-1 rounded-2xl" />
          </div>
        </div>

        {/* 3. Daily Missions Block Silhouette */}
        <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="tc-skeleton h-3.5 w-36 rounded-full" />
            <div className="tc-skeleton h-4 w-12 rounded-full" />
          </div>
          {[1, 2].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-white/[0.025] p-3"
            >
              <div className="flex-1 space-y-2">
                <div className="tc-skeleton h-3 w-44 rounded-full" />
                <div className="tc-skeleton h-1.5 w-full rounded-full" />
              </div>
              <div className="tc-skeleton h-8 w-16 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* BottomNav Silhouette */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-5 pt-2">
        <div className="flex flex-1 items-center justify-around rounded-full border border-white/12 bg-white/[0.04] px-2 py-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="tc-skeleton h-6 w-6 rounded-full" />
              <div className="tc-skeleton h-2 w-10 rounded-full" />
            </div>
          ))}
        </div>
        <div className="tc-skeleton h-14 w-14 shrink-0 rounded-full border border-white/12" />
      </div>
    </div>
  );
}

export function ModalLoadingFallback() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-32 rounded-full" />
        <div className="tc-skeleton h-8 w-14 rounded-full" />
      </div>

      {/* Body Silhouette */}
      <div className="flex-1 space-y-3.5 px-4 pt-4">
        <div className="rounded-[24px] border border-purple-400/20 bg-white/[0.035] p-4 space-y-3">
          <div className="tc-skeleton h-3.5 w-28 rounded-full" />
          <div className="tc-skeleton h-6 w-48 rounded-full" />
          <div className="tc-skeleton h-10 w-full rounded-full" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-3.5 space-y-3">
            <div className="tc-skeleton h-3 w-16 rounded-full" />
            <div className="tc-skeleton h-6 w-20 rounded-full" />
          </div>
          <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-3.5 space-y-3">
            <div className="tc-skeleton h-3 w-16 rounded-full" />
            <div className="tc-skeleton h-6 w-20 rounded-full" />
          </div>
        </div>

        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex h-18 items-center gap-3 rounded-[22px] border border-white/10 bg-white/[0.03] px-3.5"
            >
              <div className="tc-skeleton h-11 w-11 shrink-0 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <div className="tc-skeleton h-3.5 w-36 rounded-full" />
                <div className="tc-skeleton h-2.5 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ScheduleScreenSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent px-4 pt-[max(env(safe-area-inset-top,0px),42px)] text-white">
      {/* Top 2-Tab Switcher (Schedule | Life Calendar) */}
      <div className="grid grid-cols-2 gap-2 rounded-full border border-white/10 bg-white/[0.03] p-1">
        <div className="tc-skeleton h-9 rounded-full" />
        <div className="tc-skeleton h-9 rounded-full opacity-55" />
      </div>

      {/* Title + Templates Pill */}
      <div className="mt-4 flex items-center justify-between">
        <div className="tc-skeleton h-6 w-36 rounded-full" />
        <div className="tc-skeleton h-8 w-24 rounded-full" />
      </div>

      {/* 4-Mode Switcher (Day / Week / Month / Year) */}
      <div className="mt-3 grid grid-cols-4 gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="tc-skeleton h-7 rounded-full" />
        ))}
      </div>

      {/* 7-Day Strip Silhouette */}
      <div className="mt-3 rounded-[24px] border border-white/10 bg-white/[0.03] p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <div className="tc-skeleton h-7 w-7 rounded-full" />
          <div className="tc-skeleton h-4 w-28 rounded-full" />
          <div className="tc-skeleton h-7 w-7 rounded-full" />
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div className="tc-skeleton h-2.5 w-5 rounded-full" />
              <div className="tc-skeleton h-9 w-9 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Timeline Task Cards Silhouette */}
      <div className="mt-3.5 flex-1 space-y-2.5 overflow-hidden">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-white/[0.03] p-3.5"
          >
            <div className="flex items-center gap-3">
              <div className="tc-skeleton h-10 w-10 shrink-0 rounded-2xl" />
              <div className="space-y-2">
                <div className="tc-skeleton h-3.5 w-36 rounded-full" />
                <div className="tc-skeleton h-2.5 w-20 rounded-full" />
              </div>
            </div>
            <div className="tc-skeleton h-7 w-7 shrink-0 rounded-full" />
          </div>
        ))}
      </div>

      {/* Add Task CTA Silhouette */}
      <div className="pb-24 pt-3">
        <div className="tc-skeleton h-12 w-full rounded-full" />
      </div>
    </div>
  );
}

export function ChallengesScreenSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent px-4 pt-[max(env(safe-area-inset-top,0px),42px)] text-white">
      {/* Top Tabs + Counter */}
      <div className="flex items-center justify-between gap-2">
        <div className="grid flex-1 grid-cols-3 gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1">
          <div className="tc-skeleton h-8 rounded-full" />
          <div className="tc-skeleton h-8 rounded-full opacity-60" />
          <div className="tc-skeleton h-8 rounded-full opacity-60" />
        </div>
        <div className="tc-skeleton h-9 w-20 shrink-0 rounded-full" />
      </div>

      {/* Filter Pills Row */}
      <div className="mt-3.5 flex items-center gap-2 overflow-hidden">
        <div className="tc-skeleton h-8 w-20 shrink-0 rounded-full" />
        <div className="tc-skeleton h-8 w-24 shrink-0 rounded-full" />
        <div className="tc-skeleton h-8 w-24 shrink-0 rounded-full" />
        <div className="tc-skeleton h-8 w-20 shrink-0 rounded-full" />
      </div>

      {/* Quest Cards Silhouette */}
      <div className="mt-4 flex-1 space-y-3 overflow-hidden">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="space-y-3 rounded-[24px] border border-white/10 bg-white/[0.035] p-4"
          >
            <div className="flex items-center justify-between">
              <div className="tc-skeleton h-5 w-28 rounded-full" />
              <div className="tc-skeleton h-5 w-16 rounded-full" />
            </div>
            <div className="space-y-2">
              <div className="tc-skeleton h-4 w-52 rounded-full" />
              <div className="tc-skeleton h-3 w-full rounded-full" />
              <div className="tc-skeleton h-3 w-3/4 rounded-full" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <div className="tc-skeleton h-6 w-24 rounded-full" />
              <div className="tc-skeleton h-9 w-28 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HabitTrackerSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-36 rounded-full" />
        <div className="tc-skeleton h-9 w-9 rounded-full" />
      </div>

      <div className="flex-1 space-y-3.5 overflow-hidden px-4 pt-3.5">
        {/* 2-Tab Switcher (Good | Quit) */}
        <div className="grid grid-cols-2 gap-2 rounded-full border border-white/10 bg-white/[0.03] p-1">
          <div className="tc-skeleton h-9 rounded-full" />
          <div className="tc-skeleton h-9 rounded-full opacity-55" />
        </div>

        {/* 3 Habit Cards with 7-Day Heatmap Row */}
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="space-y-3 rounded-[24px] border border-white/10 bg-white/[0.035] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="tc-skeleton h-11 w-11 shrink-0 rounded-2xl" />
                  <div className="space-y-2">
                    <div className="tc-skeleton h-4 w-32 rounded-full" />
                    <div className="tc-skeleton h-2.5 w-20 rounded-full" />
                  </div>
                </div>
                <div className="tc-skeleton h-9 w-9 shrink-0 rounded-full" />
              </div>

              {/* 7-Day Dots */}
              <div className="grid grid-cols-7 gap-1.5 pt-1">
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <div key={d} className="tc-skeleton h-7 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function NotesTasksSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-28 rounded-full" />
        <div className="flex items-center gap-2">
          <div className="tc-skeleton h-9 w-9 rounded-full" />
          <div className="tc-skeleton h-9 w-9 rounded-full" />
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-hidden px-4 pt-3.5">
        {/* 2-Tab Switcher (Notes | Quick Tasks) */}
        <div className="grid grid-cols-2 gap-2 rounded-full border border-white/10 bg-white/[0.03] p-1">
          <div className="tc-skeleton h-9 rounded-full" />
          <div className="tc-skeleton h-9 rounded-full opacity-55" />
        </div>

        {/* Search Input Silhouette */}
        <div className="tc-skeleton h-10 w-full rounded-2xl" />

        {/* Folder Filter Pills */}
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="tc-skeleton h-7 w-14 shrink-0 rounded-full" />
          <div className="tc-skeleton h-7 w-24 shrink-0 rounded-full" />
          <div className="tc-skeleton h-7 w-24 shrink-0 rounded-full" />
          <div className="tc-skeleton h-7 w-20 shrink-0 rounded-full" />
        </div>

        {/* 2-Column Note Grid Silhouette */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="space-y-2.5 rounded-[22px] border border-white/10 bg-white/[0.035] p-3.5"
            >
              <div className="tc-skeleton h-4 w-28 rounded-full" />
              <div className="tc-skeleton h-2.5 w-full rounded-full" />
              <div className="tc-skeleton h-2.5 w-5/6 rounded-full" />
              <div className="tc-skeleton h-2.5 w-2/3 rounded-full" />
              <div className="pt-2">
                <div className="tc-skeleton h-5 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating + FAB Silhouette */}
      <div className="pointer-events-none absolute bottom-6 right-5">
        <div className="tc-skeleton h-14 w-14 rounded-full" />
      </div>
    </div>
  );
}

export function TimersScreenSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-28 rounded-full" />
        <div className="tc-skeleton h-9 w-9 rounded-full" />
      </div>

      <div className="flex-1 space-y-3.5 overflow-hidden px-4 pt-3.5">
        {/* 3-Tab Switcher (Focus | Kitchen | My Presets) */}
        <div className="grid grid-cols-3 gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1">
          <div className="tc-skeleton h-8 rounded-full" />
          <div className="tc-skeleton h-8 rounded-full opacity-55" />
          <div className="tc-skeleton h-8 rounded-full opacity-55" />
        </div>

        {/* Central Timer Dial Card */}
        <div className="flex flex-col items-center space-y-4 rounded-[26px] border border-purple-400/20 bg-white/[0.035] p-5">
          {/* Timer / Stopwatch Toggle */}
          <div className="grid w-56 grid-cols-2 gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1">
            <div className="tc-skeleton h-7 rounded-full" />
            <div className="tc-skeleton h-7 rounded-full opacity-55" />
          </div>

          {/* Circular Dial */}
          <div className="tc-skeleton h-44 w-44 rounded-full border-4 border-purple-400/20" />

          {/* Reset & Start Buttons */}
          <div className="grid w-full grid-cols-2 gap-3">
            <div className="tc-skeleton h-11 rounded-full" />
            <div className="tc-skeleton h-11 rounded-full" />
          </div>

          {/* Quick +1/+5/+10/+15 Pills */}
          <div className="grid w-full grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="tc-skeleton h-8 rounded-full" />
            ))}
          </div>
        </div>

        {/* Preset Cards Silhouette */}
        <div className="space-y-2.5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="flex h-16 items-center gap-3 rounded-[22px] border border-white/10 bg-white/[0.03] px-3.5"
            >
              <div className="tc-skeleton h-10 w-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="tc-skeleton h-3.5 w-36 rounded-full" />
                <div className="tc-skeleton h-2.5 w-48 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FinancialFlowSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-36 rounded-full" />
        <div className="tc-skeleton h-9 w-9 rounded-full" />
      </div>

      <div className="flex-1 space-y-3.5 overflow-hidden px-4 pt-3.5">
        {/* Currency Pills */}
        <div className="flex items-center gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="tc-skeleton h-8 w-14 shrink-0 rounded-full" />
          ))}
        </div>

        {/* Hero Balance & Time Value Card */}
        <div className="space-y-3.5 rounded-[26px] border border-purple-400/20 bg-white/[0.035] p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="tc-skeleton h-3 w-28 rounded-full" />
              <div className="tc-skeleton h-8 w-40 rounded-full" />
            </div>
            <div className="tc-skeleton h-10 w-20 rounded-2xl" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="tc-skeleton h-14 rounded-2xl" />
            <div className="tc-skeleton h-14 rounded-2xl" />
          </div>
        </div>

        {/* Filter Tabs (All | Active | Dev) */}
        <div className="grid grid-cols-3 gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1">
          <div className="tc-skeleton h-8 rounded-full" />
          <div className="tc-skeleton h-8 rounded-full opacity-55" />
          <div className="tc-skeleton h-8 rounded-full opacity-55" />
        </div>

        {/* 3 Stream Cards */}
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-white/[0.03] p-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="tc-skeleton h-11 w-11 shrink-0 rounded-2xl" />
                <div className="space-y-2">
                  <div className="tc-skeleton h-3.5 w-32 rounded-full" />
                  <div className="tc-skeleton h-2.5 w-24 rounded-full" />
                </div>
              </div>
              <div className="tc-skeleton h-5 w-16 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CalculatorsScreenSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Row */}
      <div className="flex shrink-0 items-center justify-between px-4 pb-2 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-9 w-9 rounded-full" />
      </div>

      <div className="flex-1 space-y-3.5 overflow-hidden px-4 pt-1">
        {/* Big Title */}
        <div className="tc-skeleton h-7 w-40 rounded-full" />

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="tc-skeleton h-8 w-14 shrink-0 rounded-full" />
          <div className="tc-skeleton h-8 w-36 shrink-0 rounded-full" />
          <div className="tc-skeleton h-8 w-32 shrink-0 rounded-full" />
        </div>

        {/* 2-Column Grid of 6 Calculator Cards */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="flex h-32 flex-col justify-between rounded-[22px] border border-white/10 bg-white/[0.035] p-3.5"
            >
              <div className="space-y-2">
                <div className="tc-skeleton h-4 w-28 rounded-full" />
                <div className="tc-skeleton h-2.5 w-full rounded-full" />
                <div className="tc-skeleton h-2.5 w-3/4 rounded-full" />
              </div>
              <div className="tc-skeleton h-2.5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 2-Tab Bar */}
      <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-white/10 px-6 py-3">
        <div className="tc-skeleton mx-auto h-8 w-24 rounded-xl" />
        <div className="tc-skeleton mx-auto h-8 w-24 rounded-xl opacity-55" />
      </div>
    </div>
  );
}

export function TimeStoreSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-32 rounded-full" />
        <div className="tc-skeleton h-8 w-16 rounded-full" />
      </div>

      <div className="flex-1 space-y-3.5 overflow-hidden px-4 pt-4">
        <div className="tc-skeleton h-3 w-44 rounded-full" />

        {/* 3 Main Store Section Cards */}
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-[24px] border border-white/10 bg-white/[0.035] p-4"
            >
              <div className="flex items-center gap-3">
                <div className="tc-skeleton h-12 w-12 shrink-0 rounded-2xl" />
                <div className="space-y-2">
                  <div className="tc-skeleton h-4 w-36 rounded-full" />
                  <div className="tc-skeleton h-2.5 w-44 rounded-full" />
                </div>
              </div>
              <div className="tc-skeleton h-6 w-16 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RecipeVaultSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-32 rounded-full" />
        <div className="tc-skeleton h-8 w-16 rounded-full" />
      </div>

      <div className="flex-1 space-y-3 overflow-hidden px-4 pt-3.5">
        {/* 3-Tab Switcher */}
        <div className="grid grid-cols-3 gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1">
          <div className="tc-skeleton h-9 rounded-full" />
          <div className="tc-skeleton h-9 rounded-full opacity-55" />
          <div className="tc-skeleton h-9 rounded-full opacity-55" />
        </div>

        {/* Add Recipe CTA */}
        <div className="tc-skeleton h-11 w-full rounded-full" />

        {/* Search Input */}
        <div className="tc-skeleton h-10 w-full rounded-2xl" />

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="tc-skeleton h-7 w-14 shrink-0 rounded-full" />
          <div className="tc-skeleton h-7 w-22 shrink-0 rounded-full" />
          <div className="tc-skeleton h-7 w-28 shrink-0 rounded-full" />
          <div className="tc-skeleton h-7 w-24 shrink-0 rounded-full" />
        </div>

        {/* Recipe Hero Card */}
        <div className="overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.035]">
          <div className="tc-skeleton h-40 w-full rounded-none" />
          <div className="space-y-3 p-4">
            <div className="tc-skeleton h-5 w-48 rounded-full" />
            <div className="tc-skeleton h-3 w-full rounded-full" />
            <div className="flex items-center gap-2">
              <div className="tc-skeleton h-6 w-16 rounded-full" />
              <div className="tc-skeleton h-6 w-16 rounded-full" />
              <div className="tc-skeleton h-6 w-20 rounded-full" />
            </div>
            <div className="tc-skeleton h-11 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CookVsBuySkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-36 rounded-full" />
        <div className="tc-skeleton h-9 w-9 rounded-full" />
      </div>

      <div className="flex-1 space-y-3.5 overflow-hidden px-4 pt-3.5">
        {/* Dish Header Card */}
        <div className="flex items-center gap-3 rounded-[24px] border border-white/10 bg-white/[0.035] p-3.5">
          <div className="tc-skeleton h-14 w-14 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <div className="tc-skeleton h-8 w-full rounded-xl" />
            <div className="tc-skeleton h-3 w-40 rounded-full" />
          </div>
        </div>

        {/* Homemade Section Card */}
        <div className="space-y-3 rounded-[24px] border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center justify-between">
            <div className="tc-skeleton h-4 w-36 rounded-full" />
            <div className="tc-skeleton h-4 w-16 rounded-full" />
          </div>
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="tc-skeleton h-9 flex-1 rounded-xl" />
              <div className="tc-skeleton h-9 w-16 rounded-xl" />
              <div className="tc-skeleton h-9 w-14 rounded-xl" />
            </div>
          ))}
          <div className="tc-skeleton h-10 w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="tc-skeleton h-11 rounded-xl" />
            <div className="tc-skeleton h-11 rounded-xl" />
          </div>
        </div>

        {/* Buy Ready Section Card */}
        <div className="space-y-3 rounded-[24px] border border-white/10 bg-white/[0.035] p-4">
          <div className="tc-skeleton h-4 w-32 rounded-full" />
          <div className="tc-skeleton h-9 w-full rounded-xl" />
          <div className="grid grid-cols-3 gap-2">
            <div className="tc-skeleton h-10 rounded-xl" />
            <div className="tc-skeleton h-10 rounded-xl" />
            <div className="tc-skeleton h-10 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TravelGearSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-28 rounded-full" />
        <div className="tc-skeleton h-8 w-16 rounded-full" />
      </div>

      <div className="flex-1 space-y-3 overflow-hidden px-4 pt-3.5">
        {/* Active Trip Hero Card */}
        <div className="space-y-3 rounded-[24px] border border-purple-400/20 bg-white/[0.035] p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="tc-skeleton h-2.5 w-32 rounded-full" />
              <div className="tc-skeleton h-5 w-28 rounded-full" />
            </div>
            <div className="tc-skeleton h-8 w-20 rounded-full" />
          </div>
          <div className="tc-skeleton h-2 w-full rounded-full" />
          <div className="flex flex-wrap gap-2">
            <div className="tc-skeleton h-8 w-24 rounded-full" />
            <div className="tc-skeleton h-8 w-28 rounded-full" />
            <div className="tc-skeleton h-8 w-24 rounded-full" />
          </div>
        </div>

        {/* 3-Tab Switcher */}
        <div className="grid grid-cols-3 gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1">
          <div className="tc-skeleton h-8 rounded-full" />
          <div className="tc-skeleton h-8 rounded-full opacity-55" />
          <div className="tc-skeleton h-8 rounded-full opacity-55" />
        </div>

        {/* Search */}
        <div className="tc-skeleton h-10 w-full rounded-2xl" />

        {/* 3 Gear Item Cards */}
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-white/[0.03] p-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="tc-skeleton h-6 w-6 rounded-lg" />
                <div className="tc-skeleton h-10 w-10 rounded-xl" />
                <div className="space-y-1.5">
                  <div className="tc-skeleton h-3.5 w-32 rounded-full" />
                  <div className="tc-skeleton h-2.5 w-16 rounded-full" />
                </div>
              </div>
              <div className="tc-skeleton h-7 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Strategy5x5Skeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-32 rounded-full" />
        <div className="tc-skeleton h-8 w-16 rounded-full" />
      </div>

      <div className="flex-1 overflow-hidden px-4 pt-5">
        <div className="flex flex-col items-center space-y-5 rounded-[28px] border border-purple-400/25 bg-white/[0.035] p-6">
          {/* Mascot Square */}
          <div className="tc-skeleton h-24 w-24 rounded-3xl" />

          {/* Title Block */}
          <div className="flex w-full flex-col items-center space-y-2.5">
            <div className="tc-skeleton h-3 w-32 rounded-full" />
            <div className="tc-skeleton h-6 w-60 rounded-full" />
            <div className="tc-skeleton h-6 w-36 rounded-full" />
          </div>

          {/* Horizon Curve Area */}
          <div className="tc-skeleton h-24 w-full rounded-3xl" />

          {/* Description Lines */}
          <div className="w-full space-y-2">
            <div className="tc-skeleton mx-auto h-3 w-11/12 rounded-full" />
            <div className="tc-skeleton mx-auto h-3 w-4/5 rounded-full" />
            <div className="tc-skeleton mx-auto h-3 w-3/4 rounded-full" />
          </div>

          {/* CTA Button */}
          <div className="tc-skeleton h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function HistoryAlbumSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-32 rounded-full" />
        <span className="w-9" />
      </div>

      <div className="flex-1 space-y-3.5 overflow-hidden px-4 pt-4">
        {/* 3-Col Summary Stats Card */}
        <div className="grid grid-cols-3 gap-2 rounded-[24px] border border-white/10 bg-white/[0.035] p-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="tc-skeleton h-6 w-10 rounded-full" />
              <div className="tc-skeleton h-2.5 w-16 rounded-full" />
            </div>
          ))}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="tc-skeleton h-8 w-24 shrink-0 rounded-full" />
          <div className="tc-skeleton h-8 w-20 shrink-0 rounded-full" />
          <div className="tc-skeleton h-8 w-20 shrink-0 rounded-full" />
          <div className="tc-skeleton h-8 w-24 shrink-0 rounded-full" />
        </div>

        {/* Album Memory Cards */}
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="space-y-3 rounded-[24px] border border-white/10 bg-white/[0.035] p-4"
            >
              <div className="flex items-center justify-between">
                <div className="tc-skeleton h-4 w-32 rounded-full" />
                <div className="tc-skeleton h-4 w-16 rounded-full" />
              </div>
              <div className="tc-skeleton h-32 w-full rounded-2xl" />
              <div className="tc-skeleton h-3 w-3/4 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TimeCapsuleSkeleton() {
  return (
    <div className="fixed inset-0 z-[110] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white">
      {/* Header Silhouette */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="tc-skeleton h-9 w-9 rounded-full" />
        <div className="tc-skeleton h-5 w-32 rounded-full" />
        <span className="w-9" />
      </div>

      <div className="flex-1 space-y-4 overflow-hidden px-4 pt-4">
        {/* 2-Tab Switcher (My Capsules | + Create New) */}
        <div className="grid grid-cols-2 gap-2 rounded-full border border-white/10 bg-white/[0.03] p-1">
          <div className="tc-skeleton h-9 rounded-full" />
          <div className="tc-skeleton h-9 rounded-full opacity-55" />
        </div>

        {/* Capsule Main Card */}
        <div className="flex flex-col items-center space-y-4 rounded-[26px] border border-purple-400/20 bg-white/[0.035] p-6">
          <div className="tc-skeleton h-16 w-16 rounded-full" />
          <div className="tc-skeleton h-5 w-40 rounded-full" />
          <div className="w-full space-y-2">
            <div className="tc-skeleton mx-auto h-3 w-5/6 rounded-full" />
            <div className="tc-skeleton mx-auto h-3 w-2/3 rounded-full" />
          </div>
          <div className="tc-skeleton h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
