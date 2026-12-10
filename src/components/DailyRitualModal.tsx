import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  getLast7DaysRituals,
  getTodayRitual,
  getTodayRitualKey,
  saveEveningRitual,
  saveMorningRitual,
  type DailyRitualDay
} from '../utils/dailyRitual';
import { recordSocialActivity } from '../utils/socialEngine';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import { UnifiedModalHeader } from './UnifiedModalHeader';

interface DailyRitualModalProps {
  initialMode?: 'morning' | 'evening';
  onReward: (xpDelta: number, timeDelta: number) => void;
  onAddTaskToSchedule?: (title: string, dateKey: string) => void;
  onClose: () => void;
}

const ENERGY_OPTIONS = [
  { val: 1, icon: '😴', label: 'Низька' },
  { val: 2, icon: '😐', label: 'Середня' },
  { val: 3, icon: '🙂', label: 'Норма' },
  { val: 4, icon: '⚡', label: 'Висока' },
  { val: 5, icon: '🔥', label: 'Максимум' }
];

const MOOD_OPTIONS = [
  { val: 1, icon: '😔' },
  { val: 2, icon: '😕' },
  { val: 3, icon: '🙂' },
  { val: 4, icon: '😊' },
  { val: 5, icon: '🤩' }
];

const SLEEP_OPTIONS = [5, 6, 7, 8, 9];

export function DailyRitualModal({
  initialMode,
  onReward,
  onAddTaskToSchedule,
  onClose
}: DailyRitualModalProps) {
  const defaultMode: 'morning' | 'evening' =
    initialMode ?? (new Date().getHours() >= 17 ? 'evening' : 'morning');

  const [mode, setMode] = useState<'morning' | 'evening'>(defaultMode);
  const [today, setToday] = useState<DailyRitualDay>(() => getTodayRitual());
  const [history, setHistory] = useState<DailyRitualDay[]>(() => getLast7DaysRituals());

  // Morning state
  const [energy, setEnergy] = useState<number>(today.morning?.energy ?? 4);
  const [sleepHours, setSleepHours] = useState<number>(today.morning?.sleepHours ?? 7);
  const [mood, setMood] = useState<number>(today.morning?.mood ?? 4);
  const [mainGoal, setMainGoal] = useState<string>(today.morning?.mainGoal ?? '');
  const [addToSchedule, setAddToSchedule] = useState<boolean>(true);

  // Evening state
  const [mainGoalDone, setMainGoalDone] = useState<boolean>(today.evening?.mainGoalDone ?? true);
  const [win, setWin] = useState<string>(today.evening?.win ?? '');
  const [lesson, setLesson] = useState<string>(today.evening?.lesson ?? '');
  const [dayRating, setDayRating] = useState<number>(today.evening?.dayRating ?? 4);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const handleSaveMorning = () => {
    const trimmed = mainGoal.trim();
    if (!trimmed) {
      showToast('Запиши 1 головну перемогу дня');
      return;
    }
    const isFirstToday = !today.morning;
    const saved = saveMorningRitual({
      energy,
      sleepHours,
      mood,
      mainGoal: trimmed,
      addedToSchedule: addToSchedule,
      completedAt: Date.now()
    });
    setToday(saved);
    setHistory(getLast7DaysRituals());

    if (isFirstToday) {
      onReward(20, 10);
      recordSocialActivity(20);
      if (addToSchedule && onAddTaskToSchedule) {
        onAddTaskToSchedule(trimmed, getTodayRitualKey());
      }
      playAppSound('success');
      triggerHaptic('medium');
      showToast('☀️ Ранковий ритуал завершено! +20 XP · +10 $TIME');
    } else {
      playAppSound('tap');
      showToast('Ранковий ритуал оновлено ✓');
    }
  };

  const handleSaveEvening = () => {
    const trimmedWin = win.trim();
    if (!trimmedWin) {
      showToast('Напиши хоча б 1 річ, за яку хвалиш себе сьогодні');
      return;
    }
    const isFirstToday = !today.evening;
    const saved = saveEveningRitual({
      mainGoalDone,
      win: trimmedWin,
      lesson: lesson.trim(),
      dayRating,
      completedAt: Date.now()
    });
    setToday(saved);
    setHistory(getLast7DaysRituals());

    if (isFirstToday) {
      onReward(25, 15);
      recordSocialActivity(25);
      playAppSound('success');
      triggerHaptic('medium');
      showToast('🌙 Вечірній ритуал завершено! +25 XP · +15 $TIME');
    } else {
      playAppSound('tap');
      showToast('Вечірній підсумок оновлено ✓');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-[120] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white"
    >
      <UnifiedModalHeader title="Ритуал дня" onBack={onClose} />

      {toast && (
        <div className="mx-4 mt-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-center text-[0.76rem] font-bold text-emerald-200">
          {toast}
        </div>
      )}

      <div className="flex-1 space-y-3.5 overflow-y-auto px-4 pb-10 pt-3.5">
        {/* 2-Mode Switcher: Morning | Evening */}
        <div className="grid grid-cols-2 gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1">
          <button
            type="button"
            onClick={() => {
              playAppSound('tap');
              setMode('morning');
            }}
            className={`cursor-pointer rounded-full py-2 text-[0.78rem] font-extrabold transition-all ${
              mode === 'morning'
                ? 'bg-gradient-to-r from-amber-500/80 to-orange-500/80 text-white shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                : 'text-white/60 hover:text-white'
            }`}
          >
            ☀️ Ранок {today.morning ? '✓' : ''}
          </button>
          <button
            type="button"
            onClick={() => {
              playAppSound('tap');
              setMode('evening');
            }}
            className={`cursor-pointer rounded-full py-2 text-[0.78rem] font-extrabold transition-all ${
              mode === 'evening'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_16px_rgba(147,51,234,0.45)]'
                : 'text-white/60 hover:text-white'
            }`}
          >
            🌙 Вечір {today.evening ? '✓' : ''}
          </button>
        </div>

        {/* MORNING RITUAL (30 sec) */}
        {mode === 'morning' && (
          <div className="tc-card space-y-4 p-4">
            <div>
              <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-amber-300/90">
                ☀️ Ранковий фокус • 30 сек
              </p>
              <h2 className="mt-0.5 text-[1.02rem] font-black text-white">
                Який твій рівень енергії сьогодні?
              </h2>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {ENERGY_OPTIONS.map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    playAppSound('tap');
                    setEnergy(opt.val);
                  }}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border py-2.5 transition-all ${
                    energy === opt.val
                      ? 'border-amber-400/70 bg-amber-500/20 text-white shadow-[0_0_14px_rgba(245,158,11,0.3)]'
                      : 'border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="text-xl">{opt.icon}</span>
                  <span className="text-[0.58rem] font-bold">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Sleep & Mood Compact Row */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <span className="block text-[0.7rem] font-extrabold text-white/75">
                  💤 Сон (год)
                </span>
                <div className="grid grid-cols-5 gap-1">
                  {SLEEP_OPTIONS.map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => {
                        playAppSound('tap');
                        setSleepHours(hrs);
                      }}
                      className={`cursor-pointer rounded-xl border py-1.5 font-mono text-[0.72rem] font-black transition-all ${
                        sleepHours === hrs
                          ? 'border-sky-400/70 bg-sky-500/20 text-sky-200'
                          : 'border-white/10 bg-white/[0.03] text-white/55'
                      }`}
                    >
                      {hrs === 9 ? '9+' : hrs}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[0.7rem] font-extrabold text-white/75">
                  🎭 Настрій
                </span>
                <div className="grid grid-cols-5 gap-1">
                  {MOOD_OPTIONS.map((m) => (
                    <button
                      key={m.val}
                      type="button"
                      onClick={() => {
                        playAppSound('tap');
                        setMood(m.val);
                      }}
                      className={`cursor-pointer rounded-xl border py-1 text-base transition-all ${
                        mood === m.val
                          ? 'border-purple-400/70 bg-purple-500/25'
                          : 'border-white/10 bg-white/[0.03] opacity-60'
                      }`}
                    >
                      {m.icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[0.74rem] font-extrabold text-white/80">
                1 головна перемога дня (MIT)
              </label>
              <input
                type="text"
                value={mainGoal}
                onChange={(e) => setMainGoal(e.target.value)}
                placeholder="Напр.: Завершити презентацію / Пробігти 5 км..."
                className="w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 py-3 text-[0.84rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />
            </div>

            {!today.morning && onAddTaskToSchedule && (
              <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                <input
                  type="checkbox"
                  checked={addToSchedule}
                  onChange={(e) => setAddToSchedule(e.target.checked)}
                  className="h-4 w-4 accent-purple-500"
                />
                <span className="text-[0.76rem] font-semibold text-white/80">
                  Автоматично додати в Розклад на сьогодні
                </span>
              </label>
            )}

            {(() => {
              const morningLocked = new Date().getHours() >= 9 && !today.morning;
              return (
                <button
                  type="button"
                  disabled={morningLocked}
                  onClick={handleSaveMorning}
                  className="tc-btn-primary py-3.5 text-[0.84rem] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {morningLocked
                    ? '🔒 Зафіксувати ранок можна лише до 09:00'
                    : today.morning
                      ? 'Оновити ранковий фокус ✓'
                      : 'Зафіксувати ранок (+20 XP · +10 $TIME)'}
                </button>
              );
            })()}
          </div>
        )}

        {/* EVENING RITUAL (30 sec) */}
        {mode === 'evening' && (
          <div className="tc-card space-y-4 p-4">
            <div>
              <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-300/90">
                🌙 Вечірня рефлексія • 30 сек
              </p>
              <h2 className="mt-0.5 text-[1.02rem] font-black text-white">
                Підсумуй свій день
              </h2>
            </div>

            {today.morning && (
              <button
                type="button"
                onClick={() => {
                  playAppSound('tap');
                  setMainGoalDone((v) => !v);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  mainGoalDone
                    ? 'border-emerald-400/50 bg-emerald-500/15'
                    : 'border-white/12 bg-white/[0.04]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[0.64rem] font-extrabold uppercase tracking-wider text-white/55">
                    Головна ціль ранку
                  </p>
                  <p className="truncate text-[0.86rem] font-extrabold text-white">
                    {today.morning.mainGoal}
                  </p>
                </div>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-black ${
                    mainGoalDone
                      ? 'border-emerald-300 bg-emerald-500 text-black'
                      : 'border-white/25 text-transparent'
                  }`}
                >
                  ✓
                </span>
              </button>
            )}

            <div className="space-y-1.5">
              <label className="block text-[0.74rem] font-extrabold text-white/80">
                1 річ, за яку я хвалю себе сьогодні
              </label>
              <textarea
                rows={2}
                value={win}
                onChange={(e) => setWin(e.target.value)}
                placeholder="Напр.: Не здався і довів задачу до кінця..."
                className="w-full resize-none rounded-2xl border border-white/12 bg-black/45 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[0.74rem] font-extrabold text-white/80">
                1 урок дня (необовʼязково)
              </label>
              <input
                type="text"
                value={lesson}
                onChange={(e) => setLesson(e.target.value)}
                placeholder="Що завтра зробити ще краще?"
                className="w-full rounded-2xl border border-white/12 bg-black/45 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-[0.74rem] font-extrabold text-white/80">Оцінка дня</p>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => {
                      playAppSound('tap');
                      setDayRating(star);
                    }}
                    className={`cursor-pointer rounded-xl border py-2 font-mono text-[0.84rem] font-black transition-all ${
                      dayRating >= star
                        ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-white/[0.03] text-white/40'
                    }`}
                  >
                    ★ {star}
                  </button>
                ))}
              </div>
            </div>

            {(() => {
              const eveningLocked = new Date().getHours() < 22 && !today.evening;
              return (
                <button
                  type="button"
                  disabled={eveningLocked}
                  onClick={handleSaveEvening}
                  className="tc-btn-primary py-3.5 text-[0.84rem] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {eveningLocked
                    ? '🔒 Завершити вечір можна лише після 22:00'
                    : today.evening
                      ? 'Оновити вечірній підсумок ✓'
                      : 'Завершити день (+25 XP · +15 $TIME)'}
                </button>
              );
            })()}
          </div>
        )}

        {/* 7-Day Ritual History Strip */}
        <div className="tc-card space-y-2.5 p-4">
          <p className="text-[0.72rem] font-extrabold uppercase tracking-wider text-white/55">
            Останні 7 днів ритуалів
          </p>
          <div className="grid grid-cols-7 gap-1.5">
            {history.map((day) => {
              const hasM = Boolean(day.morning);
              const hasE = Boolean(day.evening);
              const dayNum = day.dateKey.slice(-2);
              return (
                <div
                  key={day.dateKey}
                  className={`flex flex-col items-center gap-1 rounded-xl border py-2 ${
                    hasM && hasE
                      ? 'border-emerald-400/45 bg-emerald-500/15'
                      : hasM || hasE
                        ? 'border-amber-400/35 bg-amber-500/10'
                        : 'border-white/8 bg-white/[0.02]'
                  }`}
                >
                  <span className="font-mono text-[0.64rem] font-bold text-white/60">{dayNum}</span>
                  <span className="text-[0.68rem]">
                    {hasM && hasE ? '✨' : hasM ? '☀️' : hasE ? '🌙' : '·'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
