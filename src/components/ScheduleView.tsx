import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
const LifeCalendarModal = lazy(() =>
  import('./LifeCalendarModal').then((m) => ({ default: m.LifeCalendarModal }))
);
import { AnimatePresence } from 'framer-motion';
import { AddTaskModal } from './AddTaskModal';
import { ScheduleTemplatesModal } from './ScheduleTemplatesModal';
import { incrementTieredBadge } from '../data/tieredAchievements';
import { recordSocialActivity } from '../utils/socialEngine';
import {
  connectGoogleCalendarOAuth,
  downloadTasksAsIcs,
  fetchGoogleCalendarEvents,
  getGoogleCalendarAccessToken,
  getLastGoogleSyncTime,
  parseIcsEvents,
  type CalendarSyncTask
} from '../utils/googleCalendarSync';

export interface ScheduleTask {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  startTime: string;
  durationMin: number;
  done: boolean;
  questNodeId?: string;
}

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

const WEEKDAY_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

function addMinutes(timeStr: string, mins: number): string {
  const [h, m] = timeStr.split(':').map(Number);
  const total = (h || 0) * 60 + (m || 0) + mins;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

interface ScheduleViewProps {
  onQuickNoteClick?: () => void;
  onTaskCompleted?: () => void;
  extraTasks?: ScheduleTask[];
  initialWeekOffset?: number | null;
  onClearInitialWeekOffset?: () => void;
  onOpenQuest?: (questNodeId: string) => void;
  onOpenLifeCalendar?: () => void;
}

export function ScheduleView({
  onQuickNoteClick,
  onTaskCompleted,
  extraTasks = [],
  initialWeekOffset,
  onClearInitialWeekOffset,
  onOpenQuest,
  onOpenLifeCalendar
}: ScheduleViewProps) {
  const todayMonIndex = (new Date().getDay() + 6) % 7;
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month' | 'year'>('week');
  const [topSection, setTopSection] = useState<'schedule' | 'lifeCalendar'>('schedule');
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [selectedDay, setSelectedDay] = useState<number>(todayMonIndex);
  const [isGcalOpen, setIsGcalOpen] = useState(false);
  const [hasGcalToken, setHasGcalToken] = useState(false);
  const [isGcalSyncing, setIsGcalSyncing] = useState(false);
  const [gcalStatus, setGcalStatus] = useState<string | null>(null);
  const [gcalLastSync, setGcalLastSync] = useState<string | null>(() => getLastGoogleSyncTime());

  useEffect(() => {
    if (!isGcalOpen) return;
    getGoogleCalendarAccessToken().then((t) => setHasGcalToken(Boolean(t)));
    setGcalLastSync(getLastGoogleSyncTime());
  }, [isGcalOpen]);
  const [customDateKey, setCustomDateKey] = useState<string | null>(null);
  const [viewMonthDate, setViewMonthDate] = useState<Date>(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [viewYearNum, setViewYearNum] = useState<number>(() => new Date().getFullYear());
  const [filter, setFilter] = useState<'upcoming' | 'done' | 'all'>('upcoming');
  const [tasks, setTasks] = useState<ScheduleTask[]>([
    {
      id: 't-1',
      dateKey: toDateKey(new Date()),
      title: 'Глибокий фокус',
      startTime: '09:00',
      durationMin: 45,
      done: false
    }
  ]);

  const [isAdding, setIsAdding] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);

  useEffect(() => {
    if (initialWeekOffset === null || initialWeekOffset === undefined) return;
    setWeekOffset(initialWeekOffset);
    setSelectedDay(0);
    onClearInitialWeekOffset?.();
  }, [initialWeekOffset, onClearInitialWeekOffset]);

  useEffect(() => {
    if (extraTasks.length === 0) return;
    setTasks((prev) => {
      const extraById = new Map(extraTasks.map((t) => [t.id, t]));
      let changed = false;
      const updated = prev.map((t) => {
        const match = extraById.get(t.id);
        if (match && match.done && !t.done) {
          changed = true;
          return { ...t, done: true };
        }
        return t;
      });
      const existingIds = new Set(prev.map((t) => t.id));
      const fresh = extraTasks.filter((t) => !existingIds.has(t.id));
      if (fresh.length > 0) return [...updated, ...fresh];
      return changed ? updated : prev;
    });
  }, [extraTasks]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Sync all scheduled task dates to localStorage so Life Calendar highlights those weeks in green
  useEffect(() => {
    try {
      const dateKeys = Array.from(new Set(tasks.map((t) => t.dateKey).filter(Boolean)));
      localStorage.setItem('tc3_schedule_task_dates_v1', JSON.stringify(dateKeys));
    } catch {
      // ignore
    }
  }, [tasks]);

  const weekDates = useMemo(() => {
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7) + weekOffset * 7);
    const todayKey = toDateKey(now);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateKey = toDateKey(d);
      return {
        label: WEEKDAY_SHORT[i],
        dayNum: d.getDate(),
        monthNum: d.getMonth() + 1,
        dateKey,
        isToday: dateKey === todayKey
      };
    });
  }, [weekOffset]);

  const weekRangeLabel = `${String(weekDates[0].dayNum).padStart(2, '0')}.${String(
    weekDates[0].monthNum
  ).padStart(2, '0')} - ${String(weekDates[6].dayNum).padStart(2, '0')}.${String(
    weekDates[6].monthNum
  ).padStart(2, '0')}`;

  const selectedDateKey =
    viewMode === 'week'
      ? weekDates[selectedDay]?.dateKey ?? toDateKey(new Date())
      : customDateKey ?? weekDates[selectedDay]?.dateKey ?? toDateKey(new Date());
  const dayTasks = tasks.filter((t) => t.dateKey === selectedDateKey);
  const upcomingCount = dayTasks.filter((t) => !t.done).length;
  const doneCount = dayTasks.filter((t) => t.done).length;

  const visibleTasks = dayTasks.filter((t) => {
    if (filter === 'upcoming') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  const handleToggleDone = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    const nextTasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setTasks(nextTasks);
    if (target && !target.done) {
      onTaskCompleted?.();
      try {
        const now = new Date();
        const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        recordSocialActivity(25);
        if (now.getHours() < 9) {
          const rawEarly = localStorage.getItem('tc3_early_start_dates_v1');
          const earlyDates: string[] = rawEarly ? JSON.parse(rawEarly) : [];
          if (!earlyDates.includes(todayKey)) {
            localStorage.setItem('tc3_early_start_dates_v1', JSON.stringify([...earlyDates, todayKey]));
            incrementTieredBadge('early_start', 1);
          }
        }
        const sameDayTasks = nextTasks.filter((t) => t.dateKey === target.dateKey);
        if (sameDayTasks.length > 0 && sameDayTasks.every((t) => t.done)) {
          const rawPerf = localStorage.getItem('tc3_perfect_day_dates_v1');
          const perfDates: string[] = rawPerf ? JSON.parse(rawPerf) : [];
          if (!perfDates.includes(target.dateKey)) {
            localStorage.setItem('tc3_perfect_day_dates_v1', JSON.stringify([...perfDates, target.dateKey]));
            incrementTieredBadge('perfect_day', 1);
          }
        }
      } catch {
        // ignore
      }
    }
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const mergeImportedTasks = (incoming: CalendarSyncTask[]): number => {
    let addedCount = 0;
    setTasks((prev) => {
      const existingKeys = new Set(
        prev.map((t) => `${t.dateKey}|${t.startTime}|${t.title.trim().toLowerCase()}`)
      );
      const fresh: ScheduleTask[] = [];
      for (const item of incoming) {
        const sig = `${item.dateKey}|${item.startTime}|${item.title.trim().toLowerCase()}`;
        if (!existingKeys.has(sig)) {
          existingKeys.add(sig);
          fresh.push(item);
        }
      }
      addedCount = fresh.length;
      return fresh.length > 0 ? [...prev, ...fresh] : prev;
    });
    return addedCount;
  };

  const handleConnectGoogleCalendar = async () => {
    setIsGcalSyncing(true);
    setGcalStatus(null);
    const { error } = await connectGoogleCalendarOAuth();
    setIsGcalSyncing(false);
    if (error) {
      setGcalStatus(error);
    } else {
      setGcalStatus('Перенаправлення на Google...');
    }
  };

  const handleLiveGoogleSync = async () => {
    setIsGcalSyncing(true);
    setGcalStatus(null);
    const { tasks: imported, error } = await fetchGoogleCalendarEvents(7, 30);
    setIsGcalSyncing(false);
    if (error) {
      setGcalStatus(error);
      return;
    }
    const added = mergeImportedTasks(imported);
    setGcalLastSync(getLastGoogleSyncTime());
    setGcalStatus(
      added > 0
        ? `Імпортовано нових подій: ${added} (всього знайдено ${imported.length})`
        : `Усі події (${imported.length}) вже є у твоєму розкладі`
    );
  };

  const handleIcsFileUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseIcsEvents(text);
      if (parsed.length === 0) {
        setGcalStatus('У файлі .ics не знайдено подій (VEVENT).');
        return;
      }
      const added = mergeImportedTasks(parsed);
      setGcalStatus(
        added > 0
          ? `Імпортовано з .ics: ${added} нових подій (знайдено ${parsed.length})`
          : `Усі події з файлу (${parsed.length}) вже є у розкладі`
      );
    } catch {
      setGcalStatus('Не вдалося прочитати файл .ics.');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Unified Mode Switcher: Weekly Schedule | Life Calendar */}
      <div className="grid shrink-0 grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-black/40 p-1">
        <button
          type="button"
          onClick={() => setTopSection('schedule')}
          className={`cursor-pointer rounded-xl py-2 text-[0.76rem] font-extrabold transition-all ${
            topSection === 'schedule'
              ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
              : 'text-white/60 hover:bg-white/[0.04] hover:text-white'
          }`}
        >
          Розклад тижня
        </button>
        <button
          type="button"
          onClick={() => setTopSection('lifeCalendar')}
          className={`cursor-pointer rounded-xl py-2 text-[0.76rem] font-extrabold transition-all ${
            topSection === 'lifeCalendar'
              ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
              : 'text-white/60 hover:bg-white/[0.04] hover:text-white'
          }`}
        >
          Календар життя
        </button>
      </div>

      {topSection === 'lifeCalendar' ? (
        <Suspense fallback={<div className="py-12 text-center text-sm text-white/50">Завантаження...</div>}>
          <LifeCalendarModal
            embedded
            scheduledDateKeys={tasks.map((t) => t.dateKey)}
            onOpenWeekSchedule={() => setTopSection('schedule')}
            onClose={() => setTopSection('schedule')}
          />
        </Suspense>
      ) : (
        <>

      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h1 className="text-[1.15rem] font-extrabold tracking-tight text-white">
          {viewMode === 'day'
            ? 'Розклад дня'
            : viewMode === 'month'
              ? 'Розклад місяця'
              : viewMode === 'year'
                ? `Розклад ${viewYearNum} року`
                : 'Розклад тижня'}
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setGcalStatus(null);
              setIsGcalOpen(true);
            }}
            className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 text-[0.74rem] font-bold text-white/90 transition-colors hover:bg-white/[0.12] active:scale-95"
            title="Синхронізація з Google Календарем"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span>Google</span>
          </button>
          <button
            type="button"
            onClick={() => setIsTemplatesOpen(true)}
            className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-[0.76rem] font-bold text-white/90 transition-colors hover:bg-white/[0.12] active:scale-95"
          >
            <span>Шаблони</span>
          </button>
        </div>
      </div>

      {/* Period Selector: День | Тиждень | Місяць | Рік */}
      <div className="grid shrink-0 grid-cols-4 gap-1 rounded-2xl border border-white/10 bg-black/35 p-1">
        {(
          [
            { id: 'day', label: 'День' },
            { id: 'week', label: 'Тиждень' },
            { id: 'month', label: 'Місяць' },
            { id: 'year', label: 'Рік' }
          ] as const
        ).map((m) => {
          const active = viewMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setViewMode(m.id);
                if (m.id === 'week') setCustomDateKey(null);
              }}
              className={`cursor-pointer rounded-xl py-1.5 text-[0.72rem] font-extrabold transition-all ${
                active
                  ? 'border border-purple-400/55 bg-purple-600/35 text-white shadow-[0_0_12px_rgba(139,92,246,0.35)]'
                  : 'text-white/55 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Month View Calendar Grid */}
      {viewMode === 'month' &&
        (() => {
          const y = viewMonthDate.getFullYear();
          const m = viewMonthDate.getMonth();
          const monthsUk = [
            'Січень',
            'Лютий',
            'Березень',
            'Квітень',
            'Травень',
            'Червень',
            'Липень',
            'Серпень',
            'Вересень',
            'Жовтень',
            'Листопад',
            'Грудень'
          ];
          const firstOffset = (new Date(y, m, 1).getDay() + 6) % 7;
          const totalDays = new Date(y, m + 1, 0).getDate();
          const cells: Array<number | null> = [
            ...Array(firstOffset).fill(null),
            ...Array.from({ length: totalDays }, (_, i) => i + 1)
          ];
          return (
            <div className="tc-card space-y-2.5 p-3.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setViewMonthDate(new Date(y, m - 1, 1))}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-xs text-white/75 hover:border-purple-400/50"
                >
                  ‹
                </button>
                <span className="text-[0.82rem] font-extrabold text-white">
                  {monthsUk[m]} {y}
                </span>
                <button
                  type="button"
                  aria-label="Наступний місяць"
                  onClick={() => setViewMonthDate(new Date(y, m + 1, 1))}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-xs text-white/75 hover:border-purple-400/50"
                >
                  ›
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAY_SHORT.map((wd) => (
                  <span key={wd} className="pb-1 text-[0.62rem] font-bold text-white/45">
                    {wd}
                  </span>
                ))}
                {cells.map((day, i) => {
                  if (!day) return <span key={`me-${i}`} />;
                  const dk = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const hasTasks = tasks.some((t) => t.dateKey === dk);
                  const active = selectedDateKey === dk;
                  return (
                    <button
                      key={dk}
                      type="button"
                      onClick={() => setCustomDateKey(dk)}
                      className={`relative mx-auto flex h-8 w-8 cursor-pointer flex-col items-center justify-center rounded-full font-mono text-[0.72rem] font-bold transition-all ${
                        active
                          ? 'bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] text-white shadow-[0_0_14px_rgba(139,92,246,0.65)]'
                          : 'text-white/75 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span>{day}</span>
                      {hasTasks && (
                        <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

      {/* Year View Grid */}
      {viewMode === 'year' && (
        <div className="tc-card space-y-3 p-3.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewYearNum((y) => y - 1)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-xs text-white/75"
            >
              ‹
            </button>
            <span className="font-mono text-[0.86rem] font-extrabold text-white">
              {viewYearNum} рік
            </span>
            <button
              type="button"
              onClick={() => setViewYearNum((y) => y + 1)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-xs text-white/75"
            >
              ›
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              'Січень',
              'Лютий',
              'Березень',
              'Квітень',
              'Травень',
              'Червень',
              'Липень',
              'Серпень',
              'Вересень',
              'Жовтень',
              'Листопад',
              'Грудень'
            ].map((mLabel, mIdx) => {
              const prefix = `${viewYearNum}-${String(mIdx + 1).padStart(2, '0')}-`;
              const count = tasks.filter((t) => t.dateKey.startsWith(prefix)).length;
              return (
                <button
                  key={mLabel}
                  type="button"
                  onClick={() => {
                    setViewMonthDate(new Date(viewYearNum, mIdx, 1));
                    setViewMode('month');
                  }}
                  className="cursor-pointer rounded-2xl border border-white/10 bg-black/35 p-2.5 text-left transition-colors hover:border-purple-400/55"
                >
                  <p className="text-[0.74rem] font-extrabold text-white">{mLabel}</p>
                  <p className="mt-1 font-mono text-[0.64rem] text-purple-300">
                    {count > 0 ? `${count} завд.` : 'Порожньо'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Day View Compact Switcher */}
      {viewMode === 'day' && (
        <div className="tc-card flex items-center justify-between px-4 py-2.5">
          <button
            type="button"
            onClick={() => {
              const d = new Date(selectedDateKey);
              d.setDate(d.getDate() - 1);
              setCustomDateKey(toDateKey(d));
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm text-white/75 hover:border-purple-400/50"
          >
            ‹
          </button>
          <span className="font-mono text-[0.82rem] font-extrabold text-white">
            {selectedDateKey.split('-').reverse().join('.')}
          </span>
          <button
            type="button"
            onClick={() => {
              const d = new Date(selectedDateKey);
              d.setDate(d.getDate() + 1);
              setCustomDateKey(toDateKey(d));
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm text-white/75 hover:border-purple-400/50"
          >
            ›
          </button>
        </div>
      )}

      {/* Week Range + 7 Day Pills + Filter Tabs inside unified Liquid Glass card */}
      <div className={`tc-card shrink-0 space-y-3 p-3.5 ${viewMode !== 'week' ? 'hidden' : ''}`}>
        <div className="flex items-center justify-between px-0.5">
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w - 1)}
            aria-label="Попередній тиждень"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-xs text-white/75 transition-colors hover:border-purple-400/50 hover:text-white"
          >
            ‹
          </button>
          <span className="font-mono text-[0.78rem] font-bold text-white/80">
            {weekRangeLabel}
          </span>
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w + 1)}
            aria-label="Наступний тиждень"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-xs text-white/75 transition-colors hover:border-purple-400/50 hover:text-white"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {weekDates.map((d, idx) => {
            const active = selectedDay === idx;
            const hasTasks = tasks.some((t) => t.dateKey === d.dateKey);
            return (
              <button
                key={d.label}
                type="button"
                onClick={() => setSelectedDay(idx)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl border py-2 backdrop-blur-md transition-all ${
                  active
                    ? 'border-purple-300/60 bg-gradient-to-b from-[#9d6bff]/45 to-[#6d28d9]/70 shadow-[0_4px_18px_rgba(139,92,246,0.4)]'
                    : 'border-white/10 bg-white/[0.04] hover:border-white/25'
                }`}
              >
                <span className="text-[0.62rem] font-semibold text-white/60">{d.label}</span>
                <span className="font-mono text-[0.86rem] font-black text-white">{d.dayNum}</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasTasks
                      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                      : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-3 rounded-full border border-white/12 bg-white/[0.04] p-1">
          {(
            [
              { id: 'upcoming', label: `Попереду (${upcomingCount})` },
              { id: 'done', label: `Виконані (${doneCount})` },
              { id: 'all', label: `Усі (${dayTasks.length})` }
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer rounded-full py-1.5 text-[0.72rem] font-bold transition-all ${
                  active
                    ? 'border border-purple-300/45 bg-gradient-to-b from-[#9d6bff]/55 to-[#6d28d9]/80 text-white shadow-[0_2px_12px_rgba(139,92,246,0.4)]'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-2.5">
        {visibleTasks.length === 0 ? (
          <div className="tc-card p-6 text-center text-[0.82rem] text-white/50">
            На цей день завдань поки немає.
          </div>
        ) : (
          visibleTasks.map((task) => {
            const endTime = addMinutes(task.startTime, task.durationMin);
            return (
              <div key={task.id} className="flex items-start gap-2.5">
                {/* Left Time + Radio */}
                <div className="flex w-11 shrink-0 flex-col items-center pt-1">
                  <span className="font-mono text-[0.72rem] font-bold text-white/65">
                    {task.startTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleDone(task.id)}
                    aria-label="Позначити виконаним"
                    className={`mt-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                      task.done
                        ? 'border-emerald-400 bg-emerald-500 text-black'
                        : 'border-white/25 bg-black/40 hover:border-purple-400'
                    }`}
                  >
                    {task.done && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Task Card */}
                <div
                  onClick={() => {
                    if (task.questNodeId && onOpenQuest) {
                      onOpenQuest(task.questNodeId);
                    }
                  }}
                  className={`tc-card flex-1 space-y-3 p-3.5 transition-all ${
                    task.questNodeId
                      ? 'cursor-pointer border-purple-400/35 hover:border-purple-300/70'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-[0.66rem] font-bold text-white/75">
                      Зараз | {task.durationMin} хв
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(task.id);
                      }}
                      aria-label="Видалити"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/60 transition-colors hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-400"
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
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-purple-400/35 bg-purple-500/20 text-sm">
                      🎯
                    </span>
                    <p
                      className={`text-[0.95rem] font-extrabold ${
                        task.done ? 'text-white/45 line-through' : 'text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="font-mono text-[0.74rem] text-white/50">
                      {task.startTime} - {endTime}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div className="h-24 shrink-0" />
      </div>

      {/* Bottom Add Task Button (fixed right above BottomNav) */}
      <div className="pointer-events-none fixed bottom-[76px] left-1/2 z-10 w-[calc(100%-2rem)] max-w-[398px] -translate-x-1/2">
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="tc-btn-primary pointer-events-auto py-3.5 text-[0.8rem]"
        >
          + Додати завдання
        </button>
      </div>

      {/* Delete Task Confirmation Modal */}
      {confirmDeleteId && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-card w-full max-w-xs space-y-4 p-5 text-center"
          >
            <p className="text-[1rem] font-extrabold text-white">Точно видалити завдання?</p>
            <p className="text-[0.76rem] text-white/55">Цю дію неможливо скасувати.</p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="tc-btn-secondary flex-1 py-2.5 text-[0.76rem]"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeleteTask(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="flex-1 cursor-pointer rounded-full border border-rose-400/50 bg-rose-500/25 py-2.5 text-[0.76rem] font-extrabold uppercase tracking-wider text-rose-200 hover:bg-rose-500/40"
              >
                Видалити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Templates Modal */}
      <AnimatePresence>
        {isTemplatesOpen && (
          <ScheduleTemplatesModal
            currentDayTasks={dayTasks.map((t) => ({
              title: t.title,
              startTime: t.startTime,
              durationMin: t.durationMin
            }))}
            onApplyTemplate={(blocks) => {
              setTasks((prev) => [
                ...prev.filter((t) => t.dateKey !== selectedDateKey),
                ...blocks.map((b, idx) => ({
                  id: `tpl-${Date.now()}-${idx}`,
                  dateKey: selectedDateKey,
                  title: `${b.icon} ${b.title}`,
                  startTime: b.startTime,
                  durationMin: b.durationMin,
                  done: false
                }))
              ]);
              setIsTemplatesOpen(false);
            }}
            onClose={() => setIsTemplatesOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Google Calendar Sync & .ics Modal */}
      {isGcalOpen && (
        <div
          onClick={() => setIsGcalOpen(false)}
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] space-y-4 rounded-3xl border border-purple-400/25 bg-[#120922]/95 p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[1.02rem] font-black text-white">Google Календар</h3>
                <p className="text-[0.7rem] text-white/55">
                  Жива синхронізація та імпорт / експорт .ics
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsGcalOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-xs text-white/75 hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            {/* Option 1: Live Google Calendar API */}
            <div className="space-y-2.5 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[0.78rem] font-extrabold text-white">1. Жива синхронізація (API)</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.62rem] font-bold ${
                    hasGcalToken
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-white/10 text-white/60'
                  }`}
                >
                  {hasGcalToken ? 'Підключено' : 'Не підключено'}
                </span>
              </div>
              <p className="text-[0.7rem] leading-relaxed text-white/60">
                Автоматично підтягує події з твого основного Google Календаря на 30 днів уперед.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isGcalSyncing}
                  onClick={handleConnectGoogleCalendar}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] py-2 text-[0.74rem] font-bold text-white hover:bg-white/12 disabled:opacity-50"
                >
                  {hasGcalToken ? 'Перепідключити' : 'Підключити Google'}
                </button>
                <button
                  type="button"
                  disabled={isGcalSyncing || !hasGcalToken}
                  onClick={handleLiveGoogleSync}
                  className="cursor-pointer rounded-xl border border-purple-400/45 bg-purple-600/35 py-2 text-[0.74rem] font-extrabold text-white hover:bg-purple-600/50 disabled:opacity-40"
                >
                  {isGcalSyncing ? 'Синхронізація...' : 'Синхронізувати'}
                </button>
              </div>
              {gcalLastSync && (
                <p className="text-[0.64rem] text-white/45">
                  Остання синхронізація: {new Date(gcalLastSync).toLocaleString('uk-UA')}
                </p>
              )}
            </div>

            {/* Option 2: .ics File Import / Export */}
            <div className="space-y-2.5 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5">
              <p className="text-[0.78rem] font-extrabold text-white">2. Файл .ics (iCal)</p>
              <p className="text-[0.7rem] leading-relaxed text-white/60">
                Працює миттєво без додаткових налаштувань: імпортуй експорт із Google / Apple Календаря або збережи свій розклад у .ics.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex cursor-pointer items-center justify-center rounded-xl border border-purple-400/35 bg-purple-500/20 py-2 text-[0.74rem] font-extrabold text-purple-100 hover:bg-purple-500/30">
                  <span>Імпорт .ics</span>
                  <input
                    type="file"
                    accept=".ics,text/calendar"
                    className="hidden"
                    onChange={(e) => {
                      handleIcsFileUpload(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    downloadTasksAsIcs(tasks);
                    setGcalStatus(`Експортовано ${tasks.length} подій у файл .ics`);
                  }}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] py-2 text-[0.74rem] font-bold text-white/90 hover:bg-white/12"
                >
                  Експорт .ics ({tasks.length})
                </button>
              </div>
            </div>

            {gcalStatus && (
              <div className="rounded-xl border border-purple-400/30 bg-purple-500/15 px-3 py-2 text-[0.74rem] font-semibold text-purple-100">
                {gcalStatus}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      <AnimatePresence>
        {isAdding && (
          <AddTaskModal
            selectedDateKey={selectedDateKey}
            existingTasks={tasks}
            onClose={() => setIsAdding(false)}
            onSave={(data) => {
              setTasks((prev) => [
                ...prev,
                {
                  id: `t-${Date.now()}`,
                  dateKey: data.dateKey,
                  title: data.title,
                  startTime: data.startTime,
                  durationMin: data.durationMin,
                  done: false
                }
              ]);
              setIsAdding(false);
            }}
          />
        )}
      </AnimatePresence>
        </>
      )}
    </div>
  );
}
