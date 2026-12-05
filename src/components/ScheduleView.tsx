import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AddTaskModal } from './AddTaskModal';

export interface ScheduleTask {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  startTime: string;
  durationMin: number;
  done: boolean;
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
}

export function ScheduleView({ onQuickNoteClick }: ScheduleViewProps) {
  const todayMonIndex = (new Date().getDay() + 6) % 7;
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [selectedDay, setSelectedDay] = useState<number>(todayMonIndex);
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
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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

  const selectedDateKey = weekDates[selectedDay]?.dateKey ?? toDateKey(new Date());
  const dayTasks = tasks.filter((t) => t.dateKey === selectedDateKey);
  const upcomingCount = dayTasks.filter((t) => !t.done).length;
  const doneCount = dayTasks.filter((t) => t.done).length;

  const visibleTasks = dayTasks.filter((t) => {
    if (filter === 'upcoming') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  const handleToggleDone = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h1 className="text-[1.15rem] font-extrabold tracking-tight text-white">
          Розклад тижня
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-3.5 text-[0.76rem] font-bold text-white/90 transition-colors hover:border-purple-400/50 hover:text-white active:scale-95"
          >
            <span>⚡</span>
            <span>Шаблони</span>
          </button>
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
      </div>

      {/* Week Range + 7 Day Pills + Filter Tabs inside unified Liquid Glass card */}
      <div className="tc-card shrink-0 space-y-3 p-3.5">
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
                    d.isToday ? 'bg-emerald-400' : 'bg-transparent'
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
                <div className="tc-card flex-1 space-y-3 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-[0.66rem] font-bold text-white/75">
                      Зараз | {task.durationMin} хв
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(task.id)}
                      aria-label="Видалити"
                      className="cursor-pointer text-xs text-white/40 hover:text-rose-400"
                    >
                      🗑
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

      {/* Add Task Modal */}
      <AnimatePresence>
        {isAdding && (
          <AddTaskModal
            selectedDateKey={selectedDateKey}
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
    </div>
  );
}
