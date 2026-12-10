import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { getMascotSrc } from '../utils/mascot';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import { getLast7DaysRituals } from '../utils/dailyRitual';

export interface WeeklyAnalyticsTaskItem {
  id: string;
  dateKey: string;
  title: string;
  durationMin?: number;
  done?: boolean;
}

interface WeeklyAnalyticsModalProps {
  streakDays: number;
  timeBalance: number;
  scheduledTasks: WeeklyAnalyticsTaskItem[];
  notesCount: number;
  onOpenWeeklyReview?: (tasksDoneWeek: number, focusMinWeek: number) => void;
  onClose: () => void;
}

const DAY_LABELS_UK = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function readExtraScheduleTasks(): WeeklyAnalyticsTaskItem[] {
  const out: WeeklyAnalyticsTaskItem[] = [];
  try {
    const raw = localStorage.getItem('tc3_schedule_tasks_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item === 'object' && item.dateKey) {
            out.push({
              id: String(item.id || Math.random()),
              dateKey: String(item.dateKey),
              title: String(item.title || ''),
              durationMin: Number(item.durationMin || 30),
              done: Boolean(item.done)
            });
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return out;
}

function readCompletedQuickTasksCount(): number {
  try {
    const raw = localStorage.getItem('tc3_quick_tasks_v1');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return 0;
    return parsed.filter((t) => t && t.done).length;
  } catch {
    return 0;
  }
}

function readCompletedSkillsCount(): number {
  try {
    const raw = localStorage.getItem('tc3_completed_skill_ids_v1');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function readHabitsAnalytics(): {
  byDate: Record<string, number>;
  buildCount: number;
  quitCount: number;
  bestQuitDays: number;
} {
  const byDate: Record<string, number> = {};
  let buildCount = 0;
  let quitCount = 0;
  let bestQuitDays = 0;
  try {
    const raw = localStorage.getItem('tc3_habits_v1');
    if (!raw) return { byDate, buildCount, quitCount, bestQuitDays };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { byDate, buildCount, quitCount, bestQuitDays };
    const nowMs = Date.now();
    for (const h of parsed) {
      if (!h || typeof h !== 'object') continue;
      if (h.kind === 'build') {
        buildCount += 1;
        if (Array.isArray(h.completedDates)) {
          for (const dk of h.completedDates) {
            if (typeof dk === 'string') {
              byDate[dk] = (byDate[dk] || 0) + 1;
            }
          }
        }
      } else if (h.kind === 'quit') {
        quitCount += 1;
        const startMs = h.quitStartAt ? new Date(h.quitStartAt).getTime() : NaN;
        if (!Number.isNaN(startMs)) {
          const days = Math.max(0, Math.floor((nowMs - startMs) / 86400000));
          if (days > bestQuitDays) bestQuitDays = days;
        }
      }
    }
  } catch {
    // ignore
  }
  return { byDate, buildCount, quitCount, bestQuitDays };
}

function readStrategy5x5Analytics(): {
  hasStrategy: boolean;
  goalsDone: number;
  goalsTotal: number;
  vision: string;
} {
  try {
    const raw = localStorage.getItem('tc3_strategy_5x5_v1');
    if (!raw) return { hasStrategy: false, goalsDone: 0, goalsTotal: 0, vision: '' };
    const parsed = JSON.parse(raw);
    const goals = Array.isArray(parsed?.backcasting?.oneYearGoals)
      ? parsed.backcasting.oneYearGoals
      : [];
    const goalsDone = goals.filter((g: { completed?: boolean }) => Boolean(g?.completed)).length;
    const vision = String(parsed?.future?.['5']?.what || parsed?.future?.['5']?.where || '').trim();
    return {
      hasStrategy: Boolean(parsed?.completedAt || vision || goals.length > 0),
      goalsDone,
      goalsTotal: goals.length,
      vision
    };
  } catch {
    return { hasStrategy: false, goalsDone: 0, goalsTotal: 0, vision: '' };
  }
}

function readTimeCapsulesCount(): number {
  try {
    const raw = localStorage.getItem('tc3_time_capsules_v1');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function WeeklyAnalyticsModal({
  streakDays,
  timeBalance,
  scheduledTasks,
  notesCount,
  onOpenWeeklyReview,
  onClose
}: WeeklyAnalyticsModalProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(6); // today
  const [showMascotCard, setShowMascotCard] = useState<boolean>(true);

  const energyStats = useMemo(() => {
    const rituals = getLast7DaysRituals();
    const MOOD_EMOJI: Record<number, string> = { 1: '😣', 2: '😕', 3: '🙂', 4: '😄', 5: '🤩' };
    const DAY_FULL_UK: Record<string, string> = {
      Пн: 'понеділок',
      Вт: 'вівторок',
      Ср: 'середу',
      Чт: 'четвер',
      Пт: 'пʼятницю',
      Сб: 'суботу',
      Нд: 'неділю'
    };

    const items = rituals.map((r) => {
      const [y, m, d] = r.dateKey.split('-').map(Number);
      const dt = new Date(y, (m || 1) - 1, d || 1);
      const label = DAY_LABELS_UK[dt.getDay()];
      return {
        dateKey: r.dateKey,
        label,
        fullLabel: DAY_FULL_UK[label] || label,
        energy: r.morning?.energy ?? 0,
        sleepHours: r.morning?.sleepHours ?? 0,
        mood: r.morning?.mood ?? 0,
        moodEmoji: r.morning?.mood ? MOOD_EMOJI[r.morning.mood] || '🙂' : '—',
        mitDone: Boolean(r.evening?.mainGoalDone)
      };
    });

    const withEnergy = items.filter((x) => x.energy > 0);
    const withSleep = items.filter((x) => x.sleepHours > 0);
    const withMood = items.filter((x) => x.mood > 0);

    const avgEnergy = withEnergy.length
      ? withEnergy.reduce((s, x) => s + x.energy, 0) / withEnergy.length
      : 0;
    const avgSleep = withSleep.length
      ? withSleep.reduce((s, x) => s + x.sleepHours, 0) / withSleep.length
      : 0;
    const avgMood = withMood.length
      ? withMood.reduce((s, x) => s + x.mood, 0) / withMood.length
      : 0;

    const bestEnergyDay = withEnergy.length
      ? [...withEnergy].sort((a, b) => b.energy - a.energy)[0]
      : null;
    const lowestEnergyDay = withEnergy.length
      ? [...withEnergy].sort((a, b) => a.energy - b.energy)[0]
      : null;

    const insights: string[] = [];
    if (withEnergy.length === 0) {
      insights.push('Заповни ранковий чек-ін (сон, енергія, настрій) у «Ритуалі дня», щоб бачити персональні інсайти.');
    } else {
      if (bestEnergyDay) {
        insights.push(
          `Пік твоєї енергії — у ${bestEnergyDay.fullLabel} (${bestEnergyDay.energy}/5). Плануй найважливіші задачі саме на такі дні.`
        );
      }
      if (lowestEnergyDay && lowestEnergyDay.energy <= 2) {
        insights.push(
          `У ${lowestEnergyDay.fullLabel} енергія впала до ${lowestEnergyDay.energy}/5 — зменш навантаження на 30% і додай відпочинок.`
        );
      }
      if (avgSleep > 0) {
        if (avgSleep >= 7) {
          insights.push(`Середній сон ${avgSleep.toFixed(1)} год — це підтримує стабільний фокус і настрій.`);
        } else {
          insights.push(`Середній сон ${avgSleep.toFixed(1)} год (< 7 год) — недосип зазвичай знижує результат на 25–30%.`);
        }
      }
    }

    return {
      items,
      checkedInCount: withEnergy.length,
      avgEnergy,
      avgSleep,
      avgMood,
      insights
    };
  }, []);

  const analytics = useMemo(() => {
    const today = new Date();
    const extraTasks = readExtraScheduleTasks();
    const seen = new Set<string>();
    const allTasks: WeeklyAnalyticsTaskItem[] = [];

    for (const t of [...scheduledTasks, ...extraTasks]) {
      if (!t?.id || seen.has(t.id)) continue;
      seen.add(t.id);
      allTasks.push(t);
    }

    const habitsInfo = readHabitsAnalytics();
    const habitsByDate = habitsInfo.byDate;
    const strategyInfo = readStrategy5x5Analytics();
    const capsulesCount = readTimeCapsulesCount();

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const key = toDateKey(d);
      const dayTasks = allTasks.filter((t) => t.dateKey === key);
      const doneTasks = dayTasks.filter((t) => t.done);
      const habitsDone = habitsByDate[key] || 0;
      const focusMin =
        doneTasks.reduce((acc, t) => acc + (t.durationMin || 30), 0) + habitsDone * 10;
      const isLit = i >= Math.max(0, 7 - Math.min(7, streakDays));
      return {
        key,
        label: DAY_LABELS_UK[d.getDay()],
        dayNum: d.getDate(),
        isToday: i === 6,
        total: dayTasks.length,
        scheduledDone: doneTasks.length,
        done: doneTasks.length + habitsDone,
        habitsDone,
        focusMin,
        isLit
      };
    });

    const quickDone = readCompletedQuickTasksCount();
    const skillsDone = readCompletedSkillsCount();
    const totalHabitsDoneWeek = days.reduce((s, d) => s + d.habitsDone, 0);

    const totalScheduledOnlyDone = days.reduce((s, d) => s + d.scheduledDone, 0);
    const totalScheduledAll = days.reduce((s, d) => s + d.total, 0);
    const totalTasksDone =
      totalScheduledOnlyDone + totalHabitsDoneWeek + quickDone + strategyInfo.goalsDone;
    const totalFocusMin = days.reduce((s, d) => s + d.focusMin, 0) + quickDone * 10;
    const maxDone = Math.max(1, ...days.map((d) => d.done));
    const bestDay = [...days].sort((a, b) => b.done - a.done)[0];
    const totalPlanned = totalScheduledAll + strategyInfo.goalsTotal;
    const completionRate =
      totalPlanned > 0
        ? Math.min(100, Math.round(((totalScheduledOnlyDone + strategyInfo.goalsDone) / totalPlanned) * 100))
        : totalTasksDone > 0
          ? 100
          : 0;

    return {
      days,
      maxDone,
      totalTasksDone,
      totalScheduledDone: totalScheduledOnlyDone,
      totalScheduledAll,
      totalFocusMin,
      quickDone,
      skillsDone,
      totalHabitsDoneWeek,
      habitsBuildCount: habitsInfo.buildCount,
      habitsQuitCount: habitsInfo.quitCount,
      bestQuitDays: habitsInfo.bestQuitDays,
      strategyInfo,
      capsulesCount,
      bestDay,
      completionRate
    };
  }, [scheduledTasks, streakDays]);

  const selectedDay = analytics.days[selectedDayIdx] ?? analytics.days[6];

  const focusFormatted =
    analytics.totalFocusMin >= 60
      ? `${(analytics.totalFocusMin / 60).toFixed(1)} год`
      : `${analytics.totalFocusMin} хв`;

  const mascotInsight =
    analytics.totalTasksDone > 0
      ? `Чудовий ритм! Найпродуктивніший день тижня — ${analytics.bestDay.label} (${analytics.bestDay.done} дій). Тримай вогник і примножуй $TIME!`
      : analytics.strategyInfo.hasStrategy || analytics.habitsQuitCount > 0 || analytics.capsulesCount > 0
        ? `Фундамент закладено! У тебе вже активні стратегічні модулі (${analytics.capsulesCount} капсул, ${analytics.habitsQuitCount} таймерів чистоти). Виконай першу задачу або звичку сьогодні!`
        : 'Тиждень тільки набирає обертів! Виконай першу задачу у Розкладі, Швидких задачах або Трекері звичок — і графік оживе.';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),44px)] backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            playAppSound('tap');
            triggerHaptic('light');
            onClose();
          }}
          aria-label="Назад"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/90 transition active:scale-95"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div className="text-center">
          <h2 className="text-[1.02rem] font-black tracking-tight text-white">
            Аналітика тижня
          </h2>
          <p className="text-[0.7rem] font-semibold text-purple-200/70">
            Останні 7 днів
          </p>
        </div>

        <div className="flex h-10 items-center rounded-full border border-purple-400/30 bg-purple-500/15 px-3 text-[0.74rem] font-extrabold text-purple-200">
          {analytics.completionRate}%
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 pb-10 pt-4">
        {/* Mascot Motivation Card (Top, dismissible with ✕) */}
        {showMascotCard && (
          <div className="tc-card relative mb-4 flex items-center gap-3.5 p-4 pr-9">
            <button
              type="button"
              onClick={() => {
                playAppSound('tap');
                triggerHaptic('light');
                setShowMascotCard(false);
              }}
              aria-label="Закрити"
              className="absolute right-2.5 top-2.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[0.72rem] text-white/45 transition hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
            <img
              src={getMascotSrc(analytics.totalTasksDone > 0 ? 'top' : 'time_to_act')}
              alt="Mascot"
              className="h-16 w-16 shrink-0 rounded-2xl object-contain"
            />
            <div className="min-w-0">
              <p className="text-[0.7rem] font-extrabold uppercase tracking-wider text-purple-300">
                Підсумок від Хранителя Часу
              </p>
              <p className="mt-1 text-[0.78rem] font-medium leading-snug text-white/85">
                {mascotInsight}
              </p>
            </div>
          </div>
        )}

        {/* 2x2 KPI Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="tc-card p-3.5">
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-purple-200/70">
              Виконано задач
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-[1.5rem] font-black text-white">
                {analytics.totalTasksDone}
              </span>
              <span className="text-[0.72rem] font-bold text-emerald-300">
                за 7 дн.
              </span>
            </div>
          </div>

          <div className="tc-card p-3.5">
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-purple-200/70">
              У фокусі
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-[1.5rem] font-black text-white">
                {focusFormatted}
              </span>
            </div>
          </div>

          <div className="tc-card p-3.5">
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-purple-200/70">
              Баланс $TIME
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-[1.45rem] font-black text-amber-300">
                {timeBalance.toLocaleString()}
              </span>
              <span className="text-[0.7rem] font-extrabold text-amber-200/80">
                $TIME
              </span>
            </div>
          </div>

          <div className="tc-card p-3.5">
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-purple-200/70">
              Серія вогника
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-[1.45rem] font-black text-orange-300">
                🔥 {streakDays}
              </span>
              <span className="text-[0.72rem] font-bold text-orange-200/75">
                днів
              </span>
            </div>
          </div>
        </div>

        {/* 7-Day Bar Chart */}
        <div className="tc-card mt-4 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[0.9rem] font-black text-white">
                Графік виконаних задач
              </h3>
              <p className="text-[0.72rem] font-medium text-purple-200/65">
                {selectedDay.label}, {selectedDay.dayNum} — виконано{' '}
                <span className="font-bold text-white">{selectedDay.done}</span>{' '}
                ({selectedDay.focusMin} хв фокусу)
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 items-end gap-2">
            {analytics.days.map((day, idx) => {
              const pct = day.done > 0 ? Math.max(18, Math.round((day.done / analytics.maxDone) * 100)) : 8;
              const isSelected = idx === selectedDayIdx;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => {
                    playAppSound('tap');
                    triggerHaptic('light');
                    setSelectedDayIdx(idx);
                  }}
                  className="flex flex-col items-center gap-1.5 focus:outline-none"
                >
                  <span
                    className={`font-mono text-[0.68rem] font-bold ${
                      day.done > 0 ? 'text-purple-200' : 'text-white/30'
                    }`}
                  >
                    {day.done}
                  </span>
                  <div className="flex h-28 w-full items-end justify-center rounded-2xl bg-white/[0.04] p-1">
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-xl transition-all duration-300 ${
                        day.done > 0
                          ? isSelected
                            ? 'bg-gradient-to-t from-[#7c3aed] via-[#a855f7] to-[#e879f9] shadow-[0_0_16px_rgba(168,85,247,0.65)]'
                            : 'bg-gradient-to-t from-[#6d28d9]/80 to-[#a78bfa]/90'
                          : 'bg-white/10'
                      }`}
                    />
                  </div>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[0.68rem] font-extrabold ${
                      day.isToday
                        ? 'bg-purple-500/35 text-white ring-1 ring-purple-300/60'
                        : isSelected
                          ? 'text-white'
                          : 'text-white/55'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Streak Progress Row */}
        <div className="tc-card mt-4 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[0.88rem] font-black text-white">
              Прогрес серії за тиждень
            </h3>
            <span className="text-[0.74rem] font-bold text-orange-300">
              {Math.min(7, streakDays)}/7 днів
            </span>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-2">
            {analytics.days.map((day) => (
              <div
                key={`streak-${day.key}`}
                className={`flex flex-col items-center justify-center rounded-2xl border py-2 ${
                  day.isLit
                    ? 'border-orange-400/45 bg-orange-500/15 text-orange-200'
                    : 'border-white/10 bg-white/[0.03] text-white/35'
                }`}
              >
                <span className="text-[0.95rem] leading-none">
                  {day.isLit ? '🔥' : '·'}
                </span>
                <span className="mt-1 text-[0.62rem] font-bold">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Breakdown */}
        <div className="tc-card mt-4 space-y-3 p-4">
          <h3 className="text-[0.88rem] font-black text-white">
            Активність по модулях
          </h3>
          {[
            {
              label: 'Розклад і рецепти',
              value: analytics.totalScheduledDone,
              max: Math.max(5, analytics.totalScheduledAll),
              color: 'from-[#8b5cf6] to-[#c084fc]'
            },
            {
              label: 'Швидкі задачі',
              value: analytics.quickDone,
              max: Math.max(5, analytics.quickDone),
              color: 'from-[#10b981] to-[#34d399]'
            },
            {
              label: 'Нотатки та ідеї',
              value: notesCount,
              max: Math.max(5, notesCount),
              color: 'from-[#3b82f6] to-[#60a5fa]'
            },
            {
              label: 'Виконані звички (7 дн.)',
              value: analytics.totalHabitsDoneWeek,
              max: Math.max(7, analytics.totalHabitsDoneWeek),
              color: 'from-[#f97316] to-[#fbbf24]'
            },
            {
              label: 'Стратегія 5×5 (цілі на рік)',
              value: analytics.strategyInfo.goalsDone,
              valueLabel: `${analytics.strategyInfo.goalsDone}/${analytics.strategyInfo.goalsTotal}`,
              max: Math.max(3, analytics.strategyInfo.goalsTotal),
              color: 'from-[#a855f7] to-[#ec4899]'
            },
            {
              label: 'Відмова від звичок (рекорд дн.)',
              value: analytics.bestQuitDays,
              valueLabel:
                analytics.habitsQuitCount > 0
                  ? `${analytics.bestQuitDays} дн. (${analytics.habitsQuitCount})`
                  : '0',
              max: Math.max(30, analytics.bestQuitDays),
              color: 'from-[#ef4444] to-[#f97316]'
            },
            {
              label: 'Капсули часу (запечатано)',
              value: analytics.capsulesCount,
              max: Math.max(4, analytics.capsulesCount),
              color: 'from-[#06b6d4] to-[#8b5cf6]'
            },
            {
              label: 'Пройдені виклики',
              value: analytics.skillsDone,
              max: Math.max(5, analytics.skillsDone),
              color: 'from-[#f59e0b] to-[#fbbf24]'
            }
          ].map((row) => {
            const widthPct = row.value > 0 ? Math.min(100, Math.max(10, Math.round((row.value / row.max) * 100))) : 4;
            return (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between text-[0.76rem]">
                  <span className="font-bold text-white/85">{row.label}</span>
                  <span className="font-mono font-extrabold text-purple-200">
                    {'valueLabel' in row && row.valueLabel ? row.valueLabel : row.value}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${widthPct}%` }}
                    className={`h-full rounded-full bg-gradient-to-r ${row.color}`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Energy & Mood <-> Result */}
        <div className="mt-4 rounded-[24px] border border-white/15 bg-white/[0.04] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-[0.9rem] font-extrabold text-white">⚡ Енергія і Настрій ↔ Результат</h3>
              <p className="text-[0.68rem] text-white/55">
                Чек-інів за 7 днів: {energyStats.checkedInCount}/7
              </p>
            </div>
            <div className="flex items-center gap-2 text-[0.72rem] font-bold">
              <span className="rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-amber-200">
                ⚡ {energyStats.avgEnergy ? energyStats.avgEnergy.toFixed(1) : '—'}/5
              </span>
              <span className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 text-indigo-200">
                😴 {energyStats.avgSleep ? `${energyStats.avgSleep.toFixed(1)}г` : '—'}
              </span>
            </div>
          </div>

          {/* 7-day energy bars + mood */}
          <div className="mb-3 grid grid-cols-7 gap-1.5">
            {energyStats.items.map((item) => {
              const barH = item.energy > 0 ? Math.max(18, Math.round((item.energy / 5) * 44)) : 6;
              const barColor =
                item.energy >= 4
                  ? 'from-emerald-400 to-teal-300'
                  : item.energy === 3
                    ? 'from-amber-400 to-yellow-300'
                    : item.energy > 0
                      ? 'from-rose-500 to-orange-400'
                      : 'from-white/15 to-white/10';
              return (
                <div
                  key={item.dateKey}
                  className="flex flex-col items-center rounded-xl border border-white/10 bg-black/25 px-1 py-2"
                >
                  <span className="text-[0.82rem] leading-none">{item.moodEmoji}</span>
                  <div className="my-1.5 flex h-[44px] w-2.5 items-end overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{ height: `${barH}px` }}
                      className={`w-full rounded-full bg-gradient-to-t ${barColor}`}
                    />
                  </div>
                  <span className="text-[0.62rem] font-bold text-white/65">{item.label}</span>
                </div>
              );
            })}
          </div>

          {/* Insights */}
          <div className="space-y-1.5">
            {energyStats.insights.map((text, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-purple-400/20 bg-purple-500/10 px-3 py-2 text-[0.74rem] leading-snug text-purple-100"
              >
                💡 {text}
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Review + Share Card CTA */}
        {onOpenWeeklyReview && (
          <button
            type="button"
            onClick={() => {
              playAppSound('tap');
              triggerHaptic('light');
              onOpenWeeklyReview(analytics.totalTasksDone, analytics.totalFocusMin);
            }}
            className="mt-4 flex w-full cursor-pointer items-center justify-between rounded-[24px] border border-amber-400/35 bg-gradient-to-r from-purple-600/30 via-fuchsia-600/25 to-amber-500/25 p-4 text-left transition-transform active:scale-[0.99]"
          >
            <div>
              <p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-amber-300">
                ✨ Недільний ритуал • 60 сек
              </p>
              <p className="mt-0.5 text-[0.9rem] font-extrabold text-white">
                Підсумок тижня + Share Card
              </p>
              <p className="text-[0.7rem] text-white/65">
                Згенеруй картку прогресу для Telegram / Stories (+50 XP)
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1.5 text-[0.72rem] font-extrabold text-amber-200">
              Відкрити →
            </span>
          </button>
        )}
      </div>
    </motion.div>
  );
}
