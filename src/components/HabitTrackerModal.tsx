import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

export type HabitKind = 'build' | 'quit';

export interface HabitItem {
  id: string;
  kind: HabitKind;
  title: string;
  icon: string;
  color: string;
  /** YYYY-MM-DD keys when completed (for 'build' habits) */
  completedDates: string[];
  /** ISO date YYYY-MM-DD when user started (can be years ago!) */
  quitStartDate?: string;
  /** Exact timestamp in ms for live ticking timer */
  startedAtMs?: number;
  /** Optional daily savings label (e.g., "150 ₴" or "40 хв") */
  dailySavingsLabel?: string;
}

const HABITS_STORAGE_KEY = 'tc3_habits_v1';
const HABITS_HOME_PIN_KEY = 'tc3_habits_home_pin';

const HABIT_COLORS = [
  '#8b5cf6',
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#ec4899',
  '#ef4444',
  '#06b6d4',
  '#eab308'
];

const HABIT_ICONS = ['💧', '📚', '🏋️', '🧘', '🏃', '🥗', '💤', '💻', '🚭', '🍬', '📱', '☕'];

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function loadHabits(): HabitItem[] {
  try {
    const raw = localStorage.getItem(HABITS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function computeHabitStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  const d = new Date();
  let streak = 0;
  // If not done today yet, check starting from yesterday
  if (!set.has(toDateKey(d))) {
    d.setDate(d.getDate() - 1);
  }
  while (set.has(toDateKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function computeDaysSince(isoDate?: string): number {
  if (!isoDate) return 0;
  const start = new Date(`${isoDate}T00:00:00`);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

function formatElapsedTimer(startMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
  const totalDays = Math.floor(diffSec / 86400);
  const years = Math.floor(totalDays / 365);
  const days = totalDays % 365;
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const hms = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
    secs
  ).padStart(2, '0')}`;
  if (years > 0) return `${years} р. ${days} дн. ${hms}`;
  if (totalDays > 0) return `${totalDays} дн. ${hms}`;
  return hms;
}

interface HabitTrackerModalProps {
  onClose: () => void;
  onHabitCompleted?: () => void;
}

export function HabitTrackerModal({ onClose, onHabitCompleted }: HabitTrackerModalProps) {
  const [habits, setHabits] = useState<HabitItem[]>(() => loadHabits());
  const [tab, setTab] = useState<HabitKind>('build');
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newIcon, setNewIcon] = useState('💧');
  const [newColor, setNewColor] = useState('#8b5cf6');
  const [newSavings, setNewSavings] = useState('');
  const [newStartDate, setNewStartDate] = useState<string>(() => toDateKey(new Date()));
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [expandedHabitId, setExpandedHabitId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<HabitItem | null>(null);
  const [confirmResetQuit, setConfirmResetQuit] = useState<HabitItem | null>(null);
  const [isPinnedHome, setIsPinnedHome] = useState<boolean>(
    () => localStorage.getItem(HABITS_HOME_PIN_KEY) === '1'
  );
  const [toast, setToast] = useState<string | null>(null);

  const todayKey = toDateKey(new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
      window.dispatchEvent(new CustomEvent('tc3-habits-changed'));
    } catch {
      // ignore
    }
  }, [habits]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  // Last 84 days (12 weeks) for GitHub-style Heatmap
  const heatmapDays = useMemo(() => {
    const out: string[] = [];
    const now = new Date();
    for (let i = 83; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      out.push(toDateKey(d));
    }
    return out;
  }, []);

  const visibleHabits = useMemo(
    () => habits.filter((h) => h.kind === tab),
    [habits, tab]
  );

  const handleCreateHabit = () => {
    const clean = newTitle.trim();
    if (!clean) return;
    const chosenDate = newStartDate || todayKey;
    const isToday = chosenDate === todayKey;
    const startedAtMs = isToday ? Date.now() : new Date(`${chosenDate}T00:00:00`).getTime();
    const item: HabitItem = {
      id: `hab_${Date.now()}`,
      kind: tab,
      title: clean,
      icon: newIcon,
      color: newColor,
      completedDates: [],
      quitStartDate: chosenDate,
      startedAtMs,
      dailySavingsLabel: tab === 'quit' ? newSavings.trim() || undefined : undefined
    };
    setHabits((prev) => [item, ...prev]);
    setNewTitle('');
    setNewSavings('');
    setNewStartDate(todayKey);
    setIsCreating(false);
    playAppSound('success');
    triggerHaptic('light');
    showToast(tab === 'build' ? '✅ Звичку додано!' : '🛡️ Таймер відмови запущено!');
  };

  const handleToggleToday = (id: string) => {
    let didComplete = false;
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const exists = h.completedDates.includes(todayKey);
        if (!exists) didComplete = true;
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== todayKey)
            : [...h.completedDates, todayKey]
        };
      })
    );
    playAppSound(didComplete ? 'success' : 'tap');
    triggerHaptic('light');
    if (didComplete) {
      onHabitCompleted?.();
    }
  };

  const handleTogglePinHome = () => {
    const next = !isPinnedHome;
    setIsPinnedHome(next);
    try {
      localStorage.setItem(HABITS_HOME_PIN_KEY, next ? '1' : '0');
      window.dispatchEvent(new CustomEvent('tc3-habits-changed'));
    } catch {
      // ignore
    }
    playAppSound('success');
    showToast(next ? '📌 Звички закріплено на Головній!' : 'Прибрано з Головної');
  };

  const handleExportCsv = () => {
    try {
      const rows = [
        ['ID', 'Type', 'Title', 'CurrentStreakOrDaysClean', 'TotalCompletions', 'QuitStartDate']
      ];
      habits.forEach((h) => {
        rows.push([
          h.id,
          h.kind,
          `"${h.title.replace(/"/g, '""')}"`,
          String(
            h.kind === 'build'
              ? computeHabitStreak(h.completedDates)
              : computeDaysSince(h.quitStartDate)
          ),
          String(h.completedDates.length),
          h.quitStartDate || ''
        ]);
      });
      const csv = rows.map((r) => r.join(',')).join('\n');
      const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `time-capital-habits-${todayKey}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      playAppSound('success');
      showToast('📊 Таблицю звичок (CSV) експортовано!');
    } catch {
      showToast('Не вдалося експортувати CSV');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between px-4 pb-2.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              playAppSound('tap');
              onClose();
            }}
            aria-label="Назад"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/85 active:scale-95"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <h1 className="text-[1.28rem] font-black tracking-tight text-white">
            Трекер звичок
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setIsCreating((v) => !v)}
          aria-label="Додати звичку"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-purple-400/50 bg-purple-600/30 text-white shadow-[0_0_16px_rgba(168,85,247,0.35)] transition active:scale-95"
        >
          {isCreating ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          )}
        </button>
      </header>

      {/* Body */}
      <div className="flex-1 space-y-3.5 overflow-y-auto px-4 pb-10 pt-2">
        {/* Mode Switcher: Good Habits | Quit Bad Habits */}
        <div className="grid grid-cols-2 gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1">
          <button
            type="button"
            onClick={() => setTab('build')}
            className={`cursor-pointer rounded-full py-2 text-[0.76rem] font-extrabold transition ${
              tab === 'build'
                ? 'border border-purple-300/45 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_14px_rgba(124,58,237,0.45)]'
                : 'text-white/60 hover:text-white'
            }`}
          >
            ✅ Хороші ({habits.filter((h) => h.kind === 'build').length})
          </button>
          <button
            type="button"
            onClick={() => setTab('quit')}
            className={`cursor-pointer rounded-full py-2 text-[0.74rem] font-extrabold transition ${
              tab === 'quit'
                ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white'
                : 'text-white/60 hover:text-white'
            }`}
          >
            🛡️ Відмова ({habits.filter((h) => h.kind === 'quit').length})
          </button>
        </div>

        {/* Create Habit Form */}
        {isCreating && (
          <div className="tc-card space-y-3 p-4">
            <p className="text-[0.72rem] font-black uppercase tracking-wider text-purple-300">
              {tab === 'build' ? 'Нова корисна звичка' : 'Відмова від шкідливої звички'}
            </p>
            <div className="flex items-center gap-2">
              <span
                style={{ borderColor: `${newColor}99`, backgroundColor: `${newColor}28` }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-xl"
              >
                {newIcon}
              </span>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateHabit()}
                placeholder={
                  tab === 'build'
                    ? 'Напр.: Пити 2л води / Читати 20 хв'
                    : 'Напр.: Без цукру / Без соцмереж зранку'
                }
                className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-black/40 px-3 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />
            </div>

            {tab === 'quit' && (
              <input
                type="text"
                value={newSavings}
                onChange={(e) => setNewSavings(e.target.value)}
                placeholder="Що економиш на день? (напр.: 120 ₴ або 45 хв)"
                className="w-full rounded-2xl border border-white/12 bg-black/40 px-3 py-2 text-[0.78rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />
            )}

            <div>
              <label className="text-[0.66rem] font-extrabold uppercase tracking-wider text-white/55">
                📅 Дата початку (можна вказати роки назад)
              </label>
              <input
                type="date"
                max={todayKey}
                value={newStartDate}
                onChange={(e) => setNewStartDate(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/12 bg-black/40 px-3 py-2 font-mono text-[0.78rem] font-bold text-white focus:border-purple-400/60 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-1.5">
              {HABIT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewColor(c)}
                  style={{ backgroundColor: c }}
                  className={`h-6 w-6 cursor-pointer rounded-full transition-transform ${
                    newColor === c ? 'scale-110 ring-2 ring-white' : 'opacity-75'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {HABIT_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setNewIcon(ic)}
                  className={`flex h-9 cursor-pointer items-center justify-center rounded-xl border text-base ${
                    newIcon === ic
                      ? 'border-purple-400/80 bg-purple-500/25'
                      : 'border-white/10 bg-white/[0.04]'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={HABIT_ICONS.includes(newIcon) ? '' : newIcon}
              onChange={(e) => {
                const match = e.target.value.match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/u);
                if (match && match[0]) {
                  setNewIcon(match[0]);
                } else if (!e.target.value) {
                  setNewIcon(HABIT_ICONS[0]);
                }
              }}
              placeholder="Або встав свій емодзі (лише емодзі, без тексту)..."
              className="w-full rounded-2xl border border-white/12 bg-black/40 px-3 py-2 text-[0.78rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
            />

            <button
              type="button"
              onClick={handleCreateHabit}
              className="tc-btn-primary w-full py-2.5 text-[0.8rem]"
            >
              + Створити звичку
            </button>
          </div>
        )}

        {/* Habits List */}
        {visibleHabits.length === 0 ? (
          <div className="tc-card space-y-2 p-6 text-center">
            <p className="text-2xl">{tab === 'build' ? '🌱' : '🛡️'}</p>
            <p className="text-[0.88rem] font-extrabold text-white">
              {tab === 'build' ? 'Ще немає звичок' : 'Ще немає лічильників відмови'}
            </p>
            <p className="text-[0.74rem] text-white/60">
              Натисни «+» зверху, щоб додати першу звичку та почати серію!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleHabits.map((h) => {
              const doneToday = h.completedDates.includes(todayKey);
              const streak = computeHabitStreak(h.completedDates);
              const startMs =
                h.startedAtMs ??
                (h.quitStartDate ? new Date(`${h.quitStartDate}T00:00:00`).getTime() : null);
              const elapsedText = startMs ? formatElapsedTimer(startMs, nowMs) : null;
              const isExpanded = expandedHabitId === h.id;
              const doneSet = new Set(h.completedDates);

              return (
                <div key={h.id} className="tc-card space-y-3 p-3.5">
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        style={{ borderColor: `${h.color}88`, backgroundColor: `${h.color}24` }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-xl"
                      >
                        {h.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[0.9rem] font-extrabold text-white">
                          {h.title}
                        </p>
                        {h.kind === 'build' ? (
                          <>
                            <p className="mt-0.5 text-[0.7rem] font-bold text-purple-200/75">
                              🔥 Серія: {streak} дн. · Всього: {h.completedDates.length}
                            </p>
                            {elapsedText && h.quitStartDate && h.quitStartDate < todayKey && (
                              <p className="mt-0.5 font-mono text-[0.66rem] font-bold text-emerald-300/90">
                                ⏱️ У звичці вже: {elapsedText}
                              </p>
                            )}
                          </>
                        ) : (
                          <>
                            <p className="mt-0.5 font-mono text-[0.76rem] font-black text-emerald-300">
                              ⏱️ {elapsedText || '00:00:00'}
                            </p>
                            {h.dailySavingsLabel && (
                              <p className="mt-0.5 text-[0.66rem] font-semibold text-white/60">
                                💰 Економія: {h.dailySavingsLabel}/день
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {h.kind === 'build' ? (
                        <button
                          type="button"
                          onClick={() => handleToggleToday(h.id)}
                          style={
                            doneToday
                              ? { backgroundColor: h.color, borderColor: h.color }
                              : undefined
                          }
                          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border text-sm font-black transition active:scale-90 ${
                            doneToday
                              ? 'text-white shadow-[0_0_16px_rgba(139,92,246,0.5)]'
                              : 'border-white/20 bg-white/[0.05] text-white/40 hover:border-purple-400/60'
                          }`}
                        >
                          ✓
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmResetQuit(h)}
                          className="cursor-pointer rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[0.66rem] font-bold text-white/65 hover:text-rose-300"
                        >
                          ↺ Зрив
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(h)}
                        aria-label="Видалити"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-xs text-white/35 hover:bg-white/10 hover:text-rose-400"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* GitHub-style 12-week Heatmap for 'build' habits */}
                  {h.kind === 'build' && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setExpandedHabitId(isExpanded ? null : h.id)}
                        className="mb-1.5 cursor-pointer text-[0.66rem] font-bold text-white/45 hover:text-purple-200"
                      >
                        {isExpanded ? '▾ Сховати Heatmap (12 тижнів)' : '▸ Показати Heatmap (12 тижнів)'}
                      </button>
                      {isExpanded && (
                        <div className="grid grid-cols-12 gap-1 rounded-2xl border border-white/8 bg-black/30 p-2.5">
                          {heatmapDays.map((dk) => {
                            const active = doneSet.has(dk);
                            return (
                              <div
                                key={dk}
                                title={dk}
                                style={active ? { backgroundColor: h.color } : undefined}
                                className={`h-3.5 w-full rounded-[4px] ${
                                  active ? 'shadow-[0_0_6px_rgba(168,85,247,0.5)]' : 'bg-white/[0.07]'
                                }`}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Utility Actions: Pin to Home & Export CSV */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleTogglePinHome}
            className={`tc-card cursor-pointer !rounded-2xl py-3 text-[0.74rem] font-extrabold active:scale-95 ${
              isPinnedHome ? '!border-emerald-400/55 text-emerald-200' : 'text-purple-200'
            }`}
          >
            {isPinnedHome ? '✓ На Головній' : '📌 На Головну'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="tc-card cursor-pointer !rounded-2xl py-3 text-[0.74rem] font-extrabold text-white/85 active:scale-95"
          >
            📊 Експорт CSV
          </button>
        </div>
      </div>

      {/* Confirm Delete Habit */}
      {confirmDelete && (
        <div
          onClick={() => setConfirmDelete(null)}
          className="fixed inset-0 z-[125] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-modal-glass w-full max-w-sm space-y-4 rounded-[26px] border border-rose-400/35 p-5 text-center shadow-2xl"
          >
            <h3 className="text-[0.98rem] font-extrabold text-white">Видалити звичку?</h3>
            <p className="text-[0.78rem] text-white/65">
              Ти точно хочеш видалити «{confirmDelete.title}» та її історію?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.8rem] font-bold text-white/80"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => {
                  setHabits((prev) => prev.filter((x) => x.id !== confirmDelete.id));
                  setConfirmDelete(null);
                  playAppSound('tap');
                }}
                className="cursor-pointer rounded-full bg-rose-600/80 py-2.5 text-[0.8rem] font-extrabold text-white"
              >
                Видалити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Reset Quit Habit */}
      {confirmResetQuit && (
        <div
          onClick={() => setConfirmResetQuit(null)}
          className="fixed inset-0 z-[125] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-modal-glass w-full max-w-sm space-y-4 rounded-[26px] border border-amber-400/35 p-5 text-center shadow-2xl"
          >
            <h3 className="text-[0.98rem] font-extrabold text-white">Скинути лічильник?</h3>
            <p className="text-[0.78rem] text-white/65">
              Почати відлік «{confirmResetQuit.title}» заново із сьогоднішнього дня?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetQuit(null)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.8rem] font-bold text-white/80"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => {
                  setHabits((prev) =>
                    prev.map((x) =>
                      x.id === confirmResetQuit.id
                        ? { ...x, quitStartDate: todayKey, startedAtMs: Date.now() }
                        : x
                    )
                  );
                  setConfirmResetQuit(null);
                  playAppSound('tap');
                  showToast('Таймер перезапущено. Не здавайся! 💪');
                }}
                className="cursor-pointer rounded-full bg-amber-600/80 py-2.5 text-[0.8rem] font-extrabold text-white"
              >
                Скинути
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[130] mx-auto flex max-w-[380px] justify-center px-4">
          <div className="tc-modal-glass rounded-full border border-purple-400/45 px-4 py-2 text-[0.76rem] font-extrabold text-white shadow-xl">
            {toast}
          </div>
        </div>
      )}
    </motion.div>
  );
}
