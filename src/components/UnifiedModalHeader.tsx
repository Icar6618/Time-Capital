import type { ReactNode } from 'react';

interface UnifiedModalHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightSlot?: ReactNode;
}

export function UnifiedModalHeader({
  title,
  subtitle,
  onBack,
  rightSlot
}: UnifiedModalHeaderProps) {
  return (
    <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Назад"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90 transition-colors hover:bg-white/[0.12] active:scale-95"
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

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[1.28rem] font-black tracking-tight text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-[0.68rem] font-medium text-white/50">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {rightSlot && (
        <div className="flex shrink-0 items-center justify-end">
          {rightSlot}
        </div>
      )}
    </header>
  );
}
