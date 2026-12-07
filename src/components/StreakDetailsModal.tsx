import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { getUserPrefs } from '../utils/userPrefs';

interface StreakDetailsModalProps {
  streakDays: number;
  freezes: number;
  frozenDates?: number[];
  isTodayCompleted?: boolean;
  dayOffset?: number;
  todayScheduleDoneCount?: number;
  todayQuickTasksDoneCount?: number;
  previousStreak?: number;
  repairAvailableUntil?: number | null;
  timeBalance?: number;
  onRepairStreak?: () => void;
  onStartWager?: () => void;
  wagerStartStreak?: number | null;
  onStartAction?: () => void;
  onClose: () => void;
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const MONTHS_UK = [
  'січень',
  'лютий',
  'березень',
  'квітень',
  'травень',
  'червень',
  'липень',
  'серпень',
  'вересень',
  'жовтень',
  'листопад',
  'грудень'
];

export function StreakDetailsModal({
  streakDays,
  freezes,
  frozenDates = [],
  isTodayCompleted = true,
  dayOffset = 0,
  todayScheduleDoneCount = 0,
  todayQuickTasksDoneCount = 0,
  previousStreak = 0,
  repairAvailableUntil = null,
  timeBalance = 0,
  onRepairStreak,
  onStartWager,
  wagerStartStreak = null,
  onStartAction,
  onClose
}: StreakDetailsModalProps) {
  const SHOW_SOCIAL_MVP = false;
  const teamStreaksEnabled = SHOW_SOCIAL_MVP && getUserPrefs().teamStreaks;
  const [tab, setTab] = useState<'yours' | 'friends'>('yours');
  const [widgetPromoDismissed, setWidgetPromoDismissed] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('tc3_widget_promo_dismissed') || '0') || 0;
    } catch {
      return 0;
    }
  });
  const [widgetHintShown, setWidgetHintShown] = useState(false);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + dayOffset);
    return d;
  }, [dayOffset]);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0 .. Sun=6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const isDateInStreak = (day: number | null) => {
    if (day === null || streakDays <= 0) return false;
    const cellTime = new Date(viewYear, viewMonth, day).getTime();
    const diffDays = Math.round((today.getTime() - cellTime) / 86400000);
    if (isTodayCompleted) {
      return diffDays >= 0 && diffDays < streakDays;
    }
    return diffDays >= 1 && diffDays <= streakDays;
  };

  const isTodayUnlit = (day: number | null) => {
    if (day === null || isTodayCompleted || !isCurrentMonth) return false;
    return day === today.getDate();
  };

  const isDateFrozen = (day: number | null) => {
    if (day === null || !isCurrentMonth) return false;
    return frozenDates.includes(day);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between px-4 pb-2 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити"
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
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
          </svg>
        </button>

        <h1 className="text-[1.05rem] font-extrabold tracking-tight text-white">Серія</h1>

        <button
          type="button"
          aria-label="Поділитись"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
            <polyline points="16 6 12 2 8 6" />
            <line x1="12" x2="12" y1="2" y2="15" />
          </svg>
        </button>
      </header>

      {/* Tabs: ВАШ | З ДРУЗЯМИ (controlled by Параметри -> Командні відрізки) */}
      {teamStreaksEnabled && (
        <div className="grid shrink-0 grid-cols-2 border-b border-white/10 px-4">
          <button
            type="button"
            onClick={() => setTab('yours')}
            className={`cursor-pointer border-b-2 py-2.5 text-[0.76rem] font-extrabold uppercase tracking-wider transition-colors ${
              tab === 'yours'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            Ваш
          </button>
          <button
            type="button"
            onClick={() => setTab('friends')}
            className={`cursor-pointer border-b-2 py-2.5 text-[0.76rem] font-extrabold uppercase tracking-wider transition-colors ${
              tab === 'friends'
                ? 'border-purple-400 text-purple-300'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            З друзями
          </button>
        </div>
      )}

      {/* Content */}
      {tab === 'yours' ? (
        <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-4">
          {/* Hero Streak Banner */}
          {isTodayCompleted ? (
            <div className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-amber-500/25 via-orange-600/20 to-purple-950/60 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[2.2rem] font-black leading-none text-amber-300">
                    {streakDays}
                  </p>
                  <p className="mt-1 text-[0.95rem] font-extrabold text-white">
                    -денна серія!
                  </p>
                </div>
                <span className="text-5xl drop-shadow-[0_0_20px_rgba(245,158,11,0.55)]">🔥</span>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/12 bg-black/45 p-3">
                <span className="text-2xl">❄️</span>
                <p className="text-[0.78rem] leading-snug text-white/85">
                  Ви маєте в подарунок{' '}
                  <span className="font-extrabold text-sky-300">{freezes} заморозки</span>!
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-[#121622] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[2.4rem] font-black leading-none text-white/40">
                    {streakDays}
                  </p>
                  <p className="mt-1 text-[0.95rem] font-extrabold text-white/55">
                    -денна серія!
                  </p>
                </div>
                <span className="select-none text-5xl opacity-30 grayscale">🔥</span>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/40 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-amber-400/80 bg-amber-500/15 text-lg">
                  🕒
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.78rem] font-semibold leading-snug text-white/85">
                    Виконайте 3 завдання в розкладі або 4 задачі сьогодні, щоб запалити вогник!
                  </p>
                  <p className="mt-1 font-mono text-[0.68rem] text-white/55">
                    Розклад: {Math.min(3, todayScheduleDoneCount)}/3 | Задачі:{' '}
                    {Math.min(4, todayQuickTasksDoneCount)}/4
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartAction?.();
                    }}
                    className="mt-1.5 cursor-pointer text-[0.72rem] font-black uppercase tracking-wider text-sky-400 transition-colors hover:text-sky-300"
                  >
                    РОЗПОЧАТИ ДІЮ
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Calendar */}
          <div className="space-y-2">
            <h2 className="px-1 text-[0.92rem] font-extrabold text-white">Календар</h2>
            <div className="tc-card p-3.5">
              <div className="mb-3 flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Попередній місяць"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm text-white/75 transition-colors hover:border-purple-400/50 hover:text-white"
                >
                  ‹
                </button>
                <span className="text-[0.82rem] font-extrabold capitalize text-white">
                  {MONTHS_UK[viewMonth]} {viewYear} р.
                </span>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Наступний місяць"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm text-white/75 transition-colors hover:border-purple-400/50 hover:text-white"
                >
                  ›
                </button>
              </div>

              <div className="grid grid-cols-7 gap-y-2 text-center">
                {WEEKDAYS.map((wd) => (
                  <span key={wd} className="pb-1 text-[0.66rem] font-bold text-white/45">
                    {wd}
                  </span>
                ))}
                {calendarCells.map((day, idx) => {
                  if (day === null) return <span key={`empty-${idx}`} className="h-8" />;
                  const isFrozen = isDateFrozen(day);
                  const isFire = !isFrozen && isDateInStreak(day);
                  const isInStreak = isFrozen || isFire;

                  const col = idx % 7;
                  const prevDay = col > 0 ? calendarCells[idx - 1] : null;
                  const nextDay =
                    col < 6 && idx + 1 < calendarCells.length ? calendarCells[idx + 1] : null;

                  const prevFrozen = isDateFrozen(prevDay);
                  const nextFrozen = isDateFrozen(nextDay);
                  const prevFire = !prevFrozen && isDateInStreak(prevDay);
                  const nextFire = !nextFrozen && isDateInStreak(nextDay);

                  if (!isInStreak) {
                    if (isTodayUnlit(day)) {
                      return (
                        <span
                          key={day}
                          className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white/18 font-mono text-[0.76rem] font-extrabold text-white ring-1 ring-white/25"
                        >
                          {day}
                        </span>
                      );
                    }
                    return (
                      <span
                        key={day}
                        className="mx-auto flex h-8 w-8 items-center justify-center rounded-full font-mono text-[0.74rem] font-bold text-white/55"
                      >
                        {day}
                      </span>
                    );
                  }

                  if (isFrozen) {
                    return (
                      <div key={day} className="relative flex h-8 items-center justify-center">
                        <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-cyan-200/80 bg-gradient-to-b from-sky-300 via-cyan-400 to-blue-500 font-mono text-[0.76rem] font-black text-white shadow-[0_0_16px_rgba(56,189,248,0.6)]">
                          <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
                            {day}
                          </span>
                          <span className="pointer-events-none absolute -bottom-1 -right-1 text-[9px] leading-none">
                            ❄️
                          </span>
                        </div>
                      </div>
                    );
                  }

                  const isSingleFire = !prevFire && !nextFire;
                  const shapeClass = isSingleFire
                    ? 'mx-auto w-8 rounded-full border border-amber-200/60'
                    : !prevFire && nextFire
                      ? 'rounded-l-full border-y border-l border-amber-200/60'
                      : prevFire && !nextFire
                        ? 'rounded-r-full border-y border-r border-amber-200/60'
                        : 'rounded-none border-y border-amber-200/60';

                  return (
                    <div key={day} className="relative flex h-8 items-center justify-center">
                      <div
                        className={`relative z-10 flex h-8 w-full items-center justify-center bg-gradient-to-b from-amber-400 to-orange-500 font-mono text-[0.76rem] font-black text-white shadow-[0_0_14px_rgba(245,158,11,0.35)] ${shapeClass}`}
                      >
                        {prevFire && nextFire && day % 2 === 0 && (
                          <span className="pointer-events-none absolute -top-0.5 right-0.5 text-[7px] text-amber-100/90">
                            ✦
                          </span>
                        )}
                        <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
                          {day}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Streak Repair (48h window after broken streak) */}
          {streakDays === 0 &&
            previousStreak > 0 &&
            repairAvailableUntil &&
            repairAvailableUntil > Date.now() && (
              <div className="tc-card space-y-2.5 border-rose-400/45 bg-rose-950/30 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[0.82rem] font-extrabold text-rose-200">
                    🩹 Відновлення серії ({previousStreak} дн.)
                  </p>
                  <span className="rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[0.62rem] font-bold text-rose-200">
                    48 год
                  </span>
                </div>
                <p className="text-[0.74rem] text-white/70">
                  Ти ще можеш повернути втрачену серію з {previousStreak} дн. за 400 $TIME!
                </p>
                <button
                  type="button"
                  disabled={timeBalance < 400}
                  onClick={() => onRepairStreak?.()}
                  className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 font-mono text-[0.76rem] font-black text-black disabled:opacity-40"
                >
                  {timeBalance >= 400
                    ? '🔥 Відновити за 400 $TIME'
                    : `Потрібно 400 $TIME (є ${timeBalance})`}
                </button>
              </div>
            )}

          {/* Streak Wager (50 -> 100 $TIME for 7 days) */}
          <div className="tc-card space-y-2 border-amber-400/30 bg-amber-950/15 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[0.82rem] font-extrabold text-amber-200">
                🎯 Ставка на 7-денну серію
              </p>
              <span className="font-mono text-[0.7rem] font-black text-amber-300">
                50 → 100 $TIME
              </span>
            </div>
            {wagerStartStreak !== null ? (
              <p className="text-[0.74rem] text-emerald-300 font-bold">
                ✓ Ставка активна! Прогрес: {Math.min(7, Math.max(0, streakDays - wagerStartStreak))}/7 днів
              </p>
            ) : (
              <>
                <p className="text-[0.72rem] text-white/60">
                  Постав 50 $TIME, протримайся 7 днів без пропусків і забери 100 $TIME!
                </p>
                <button
                  type="button"
                  disabled={timeBalance < 50}
                  onClick={() => onStartWager?.()}
                  className="w-full cursor-pointer rounded-xl border border-amber-400/45 bg-amber-500/20 py-2 font-mono text-[0.74rem] font-extrabold text-amber-200 hover:bg-amber-500/30 disabled:opacity-40"
                >
                  Поставити 50 $TIME
                </button>
              </>
            )}
          </div>

          {/* Smart Non-Spammy Home Screen Widget Promo (max 2 dismissals) */}
          {widgetPromoDismissed < 2 && (
            <div className="tc-card space-y-2.5 border-purple-400/35 bg-purple-950/25 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[0.82rem] font-extrabold text-white">
                    📱 Віджет Вогника на екран телефону
                  </p>
                  <p className="mt-0.5 text-[0.72rem] leading-snug text-white/65">
                    Люди з віджетом на 50% частіше тримають серію. Віджет TIME CAPITAL (2×2)
                    автоматично змінює колір ввечері, щоб ти не забув!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = widgetPromoDismissed + 1;
                    setWidgetPromoDismissed(next);
                    try {
                      localStorage.setItem('tc3_widget_promo_dismissed', String(next));
                    } catch {
                      // ignore
                    }
                  }}
                  className="shrink-0 cursor-pointer text-xs text-white/45 hover:text-white"
                  aria-label="Не зараз"
                >
                  ✕
                </button>
              </div>
              {widgetHintShown ? (
                <p className="rounded-xl border border-purple-400/30 bg-black/35 px-3 py-2 text-[0.7rem] text-purple-200">
                  На головному екрані Android затисни порожнє місце → <strong>Віджети</strong> →{' '}
                  <strong>TIME CAPITAL · Вогник (2×2)</strong>.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setWidgetHintShown(true)}
                  className="w-full cursor-pointer rounded-xl border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 py-2.5 text-[0.74rem] font-extrabold text-white shadow-[0_0_16px_rgba(139,92,246,0.45)] transition active:scale-95"
                >
                  Як додати віджет (2×2)
                </button>
              )}
            </div>
          )}

          {/* Клуб наполегливих */}
          <div className="space-y-2">
            <h2 className="px-1 text-[0.92rem] font-extrabold text-white">Клуб наполегливих</h2>
            <div className="tc-card flex items-center gap-3.5 p-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-2xl opacity-75">
                🔒
              </span>
              <p className="text-[0.78rem] leading-relaxed text-white/65">
                Досягніть 7-денної серії, щоб стати учасником Клубу наполегливих і отримувати
                ексклюзивні винагороди.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between px-5 pb-6 pt-6 text-center">
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="mb-5 flex h-28 w-28 items-center justify-center rounded-3xl border border-purple-400/35 bg-purple-600/20 text-5xl shadow-[0_0_36px_rgba(139,92,246,0.3)]">
              🔥
            </div>
            <h2 className="max-w-xs text-[1.05rem] font-extrabold leading-snug text-white">
              Розпочинайте <span className="text-purple-300">командні серії</span>, аби щодня
              рухатися до своєї мети!
            </h2>
          </div>

          <button type="button" className="tc-btn-primary">
            + Додати друзів
          </button>
        </div>
      )}
    </motion.div>
  );
}
