import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { incrementTieredBadge } from '../data/tieredAchievements';
import { recordSocialActivity } from '../utils/socialEngine';

type TimerCategory = 'focus' | 'home' | 'custom';
type ClockMode = 'timer' | 'stopwatch';
type AdjustUnit = 'min' | 'sec';

interface TimerPreset {
  id: string;
  title: string;
  subtitle?: string;
  seconds: number;
  icon: string;
  accent: string;
  badgeText?: string;
}

interface TimersModalProps {
  onClose: () => void;
  initialSeconds?: number;
  initialLabel?: string;
}

const FOCUS_PRESETS: TimerPreset[] = [
  {
    id: 'pomodoro',
    title: 'Pomodoro 25 хв',
    subtitle: '25 хв | Швидкий вхід у потік',
    seconds: 25 * 60,
    icon: '🔥',
    accent: '#8b5cf6'
  },
  {
    id: 'deep-work',
    title: 'Deep Work 50 хв',
    subtitle: '50 хв | Глибока робота над продуктом чи кодом',
    seconds: 50 * 60,
    icon: '✨',
    accent: '#6366f1'
  },
  {
    id: 'ultradian',
    title: 'Ультрадіанний спринт 90 хв',
    subtitle: '90 хв | Велика стратегічна сесія',
    seconds: 90 * 60,
    icon: '🕒',
    accent: '#a855f7'
  },
  {
    id: 'short-break',
    title: 'Коротка пауза / Перезавантаження 10 хв',
    subtitle: '10 хв | Перезавантаження без перенавантаження',
    seconds: 10 * 60,
    icon: '☕',
    accent: '#06b6d4'
  },
  {
    id: 'power-nap',
    title: 'Power Nap 20 хв',
    subtitle: '20 хв | Відновлення ресурсу та концентрації',
    seconds: 20 * 60,
    icon: '💧',
    accent: '#10b981'
  }
];

const HOME_PRESETS: TimerPreset[] = [
  { id: 'steak', title: 'Стейк Medium', seconds: 4 * 60 + 30, icon: '🔥', accent: '#8b5cf6' },
  { id: 'pasta', title: 'Паста Al Dente', seconds: 9 * 60, icon: '🍜', accent: '#f59e0b' },
  { id: 'eggs', title: 'Яйця всмятку', seconds: 6 * 60, icon: '🥚', accent: '#10b981' },
  { id: 'oven', title: 'Духовка / Овочі', seconds: 25 * 60, icon: '🍽️', accent: '#6366f1' },
  { id: 'v60', title: 'Кава V60', seconds: 2 * 60 + 45, icon: '☕', accent: '#3b82f6' },
  { id: 'dough', title: 'Тісто / Ферментація', seconds: 45 * 60, icon: '🕒', accent: '#a855f7' }
];

const CUSTOM_PRESET_ICONS = ['⏱️', '🔥', '📚', '💪', '🧘', '💻', '☕', '🎵', '🎯', '🍳', '🚀', '⚡'];

function formatClock(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
}

function formatShortDuration(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} хв`;
}

export function TimersModal({ onClose, initialSeconds, initialLabel }: TimersModalProps) {
  const [category, setCategory] = useState<TimerCategory>('focus');
  const [clockMode, setClockMode] = useState<ClockMode>('timer');
  const [adjustUnit, setAdjustUnit] = useState<AdjustUnit>('min');

  // Timer state
  const startSec = initialSeconds && initialSeconds > 0 ? initialSeconds : 25 * 60;
  const [totalSeconds, setTotalSeconds] = useState(startSec);
  const [remainingSeconds, setRemainingSeconds] = useState(startSec);
  const [activeLabel, setActiveLabel] = useState(initialLabel || 'Фокус-спринт 25 хв');
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Stopwatch state
  const [stopwatchSec, setStopwatchSec] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  // Custom presets
  const [customPresets, setCustomPresets] = useState<TimerPreset[]>([]);
  const [isCreatePresetOpen, setIsCreatePresetOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetMin, setPresetMin] = useState('15');
  const [presetSec, setPresetSec] = useState('0');
  const [presetIcon, setPresetIcon] = useState('⏱️');
  const [customIconInput, setCustomIconInput] = useState('');
  const [toastText, setToastText] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  useEffect(() => {
    if (!isTimerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          showToast('Таймер завершено 🔔');
          incrementTieredBadge('focus_sniper', 1);
          recordSocialActivity(35);
          try {
            const prevSec = Number(localStorage.getItem('tc3_total_focus_seconds_v1') || '0');
            const nextSec = prevSec + Math.max(60, totalSeconds);
            localStorage.setItem('tc3_total_focus_seconds_v1', String(nextSec));
            const prevHours = Math.floor(prevSec / 3600);
            const nextHours = Math.floor(nextSec / 3600);
            if (nextHours > prevHours) {
              incrementTieredBadge('time_lord', nextHours - prevHours);
            }
          } catch {
            // ignore
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerRunning]);

  useEffect(() => {
    if (!isStopwatchRunning) return;
    const id = window.setInterval(() => {
      setStopwatchSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isStopwatchRunning]);

  const selectPreset = (preset: TimerPreset) => {
    setClockMode('timer');
    setIsTimerRunning(false);
    setTotalSeconds(preset.seconds);
    setRemainingSeconds(preset.seconds);
    setActiveLabel(preset.title);
  };

  const adjustTimer = (delta: number) => {
    const step = adjustUnit === 'min' ? delta * 60 : delta;
    setIsTimerRunning(false);
    setRemainingSeconds((prev) => {
      const next = Math.max(10, Math.min(180 * 60, prev + step));
      setTotalSeconds(next);
      return next;
    });
  };

  const handleCreateCustomPreset = () => {
    const mins = Math.max(0, Number(presetMin) || 0);
    const secs = Math.max(0, Math.min(59, Number(presetSec) || 0));
    const total = Math.max(10, mins * 60 + secs);
    const title = presetName.trim() || `Інтервал ${mins} хв`;
    const finalIcon = customIconInput.trim() || presetIcon || '⏱️';
    const created: TimerPreset = {
      id: `cp-${Date.now()}`,
      title,
      subtitle: `${formatShortDuration(total)} | Власний пресет`,
      seconds: total,
      icon: finalIcon,
      accent: '#8b5cf6'
    };
    setCustomPresets((prev) => [...prev, created]);
    selectPreset(created);
    setPresetName('');
    setPresetMin('15');
    setPresetSec('0');
    setPresetIcon('⏱️');
    setCustomIconInput('');
    setIsCreatePresetOpen(false);
    setCategory('custom');
    showToast(`Пресет «${title}» збережено`);
  };

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const progress =
    clockMode === 'timer'
      ? totalSeconds > 0
        ? remainingSeconds / totalSeconds
        : 0
      : (stopwatchSec % 60) / 60;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-transparent text-white"
    >
      {/* Ambient Purple Glow */}
      <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header className="relative z-20 flex shrink-0 items-center justify-between px-4 pb-2.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Назад"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white"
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
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <h1 className="text-[1.15rem] font-extrabold tracking-tight text-white">Таймери</h1>
        </div>

        {clockMode === 'timer' && (
          <button
            type="button"
            onClick={() => setIsCreatePresetOpen(true)}
            aria-label="Створити власний пресет"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-purple-400/50 bg-purple-600/25 text-white shadow-[0_0_18px_rgba(139,92,246,0.45)] transition-transform hover:scale-105"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        )}
      </header>

      {/* Top 3 Category Tabs (tapping any tab switches to Timer mode & selects that category) */}
      <div className="relative z-20 shrink-0 px-4 pb-3 pt-0.5">
        <div className="grid grid-cols-3 rounded-full border border-white/10 bg-white/[0.04] p-1">
          {(
            [
              { id: 'focus', label: 'Фокус і робота' },
              { id: 'home', label: 'Побут і кухня' },
              { id: 'custom', label: 'Мої пресети' }
            ] as { id: TimerCategory; label: string }[]
          ).map((tab) => {
            const active = clockMode === 'timer' && category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setClockMode('timer');
                  setCategory(tab.id);
                }}
                className={`cursor-pointer rounded-full py-2 text-[0.72rem] font-extrabold transition-all ${
                  active
                    ? 'border border-purple-300/55 bg-purple-600/40 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-32">
        {/* Main Timer / Stopwatch Card */}
        <div className="tc-card space-y-5 p-4">
          {/* Mode Toggle: Таймер | Секундомір */}
          <div className="mx-auto grid w-fit grid-cols-2 gap-1 rounded-full border border-white/10 bg-black/45 p-1">
            <button
              type="button"
              onClick={() => setClockMode('timer')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[0.75rem] font-bold transition-all ${
                clockMode === 'timer'
                  ? 'border border-purple-400/55 bg-purple-600/35 text-white'
                  : 'text-white/55 hover:text-white'
              }`}
            >
              <span>⏱️</span>
              <span>Таймер</span>
            </button>
            <button
              type="button"
              onClick={() => setClockMode('stopwatch')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[0.75rem] font-bold transition-all ${
                clockMode === 'stopwatch'
                  ? 'border border-purple-400/55 bg-purple-600/35 text-white'
                  : 'text-white/55 hover:text-white'
              }`}
            >
              <span>🕒</span>
              <span>Секундомір</span>
            </button>
          </div>

          {/* Circular Ring Display */}
          <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 190 190">
              <circle
                cx="95"
                cy="95"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="7"
              />
              <circle
                cx="95"
                cy="95"
                r={radius}
                fill="none"
                stroke="url(#timerRingGrad)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
              <defs>
                <linearGradient id="timerRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#c084fc" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="font-mono text-[2.05rem] font-black tracking-tight text-white">
                {clockMode === 'timer'
                  ? formatClock(remainingSeconds)
                  : formatClock(stopwatchSec)}
              </span>
              <span className="mt-1 line-clamp-1 text-[0.72rem] font-semibold text-white/50">
                {clockMode === 'timer' ? activeLabel : 'Секундомір'}
              </span>
            </div>
          </div>

          {/* Reset & Start/Pause Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                if (clockMode === 'timer') {
                  setIsTimerRunning(false);
                  setRemainingSeconds(totalSeconds);
                } else {
                  setIsStopwatchRunning(false);
                  setStopwatchSec(0);
                  setLaps([]);
                }
              }}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.04] py-2.5 text-[0.82rem] font-bold text-white/85 transition-colors hover:border-purple-400/45 hover:text-white"
            >
              <span>↺</span>
              <span>Скинути</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (clockMode === 'timer') setIsTimerRunning((v) => !v);
                else setIsStopwatchRunning((v) => !v);
              }}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-purple-300/55 bg-gradient-to-r from-[#7c3aed] to-[#5b21b6] py-2.5 text-[0.82rem] font-extrabold text-white shadow-[0_6px_22px_rgba(139,92,246,0.48)] transition-transform hover:brightness-110 active:scale-[0.98]"
            >
              <span>
                {(clockMode === 'timer' ? isTimerRunning : isStopwatchRunning) ? '⏸' : '▶'}
              </span>
              <span>
                {(clockMode === 'timer' ? isTimerRunning : isStopwatchRunning)
                  ? 'Пауза'
                  : 'Старт'}
              </span>
            </button>
          </div>

          {/* Timer Quick Adjust Controls OR Stopwatch Lap Button */}
          {clockMode === 'timer' ? (
            <div className="space-y-2.5">
              <div className="mx-auto flex w-fit items-center gap-1 rounded-full border border-white/10 bg-black/45 p-1">
                <button
                  type="button"
                  onClick={() => setAdjustUnit('min')}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[0.7rem] font-extrabold transition-all ${
                    adjustUnit === 'min' ? 'bg-purple-600 text-white' : 'text-white/55'
                  }`}
                >
                  Хв
                </button>
                <span className="text-[0.65rem] text-white/25">/</span>
                <button
                  type="button"
                  onClick={() => setAdjustUnit('sec')}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[0.7rem] font-extrabold transition-all ${
                    adjustUnit === 'sec' ? 'bg-purple-600 text-white' : 'text-white/55'
                  }`}
                >
                  Сек
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[1, 5, 10, 15].map((val) => (
                  <button
                    key={`+${val}`}
                    type="button"
                    onClick={() => adjustTimer(val)}
                    className="cursor-pointer rounded-full border border-white/10 bg-white/[0.03] py-1.5 font-mono text-[0.72rem] font-bold text-white/80 hover:border-purple-400/45 hover:text-white"
                  >
                    +{val} {adjustUnit === 'min' ? 'хв' : 'с'}
                  </button>
                ))}
                {[-1, -5, -10, -15].map((val) => (
                  <button
                    key={`${val}`}
                    type="button"
                    onClick={() => adjustTimer(val)}
                    className="cursor-pointer rounded-full border border-white/10 bg-white/[0.03] py-1.5 font-mono text-[0.72rem] font-bold text-white/60 hover:border-purple-400/45 hover:text-white"
                  >
                    {val} {adjustUnit === 'min' ? 'хв' : 'с'}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setLaps((prev) => [stopwatchSec, ...prev])}
                className="w-full cursor-pointer rounded-full border border-white/12 bg-white/[0.04] py-2.5 text-[0.78rem] font-bold text-white/85 transition-colors hover:border-purple-400/50 hover:text-white"
              >
                Зафіксувати коло
              </button>

              {laps.length > 0 && (
                <div className="max-h-32 space-y-1.5 overflow-y-auto pt-1">
                  {laps.map((lapSec, idx) => (
                    <div
                      key={`${lapSec}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-black/35 px-3 py-1.5 font-mono text-[0.74rem]"
                    >
                      <span className="text-white/55">Коло {laps.length - idx}</span>
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-purple-200">{formatClock(lapSec)}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setLaps((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Видалити коло"
                          className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[0.7rem] text-white/40 transition-colors hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Presets Section (Timer mode only) */}
        {clockMode === 'timer' && category === 'focus' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-[0.92rem] font-extrabold text-white">Фокус і робота</h2>
            </div>

            <div className="space-y-2">
              {FOCUS_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  className="tc-card flex w-full cursor-pointer items-center justify-between gap-2.5 p-3.5 text-left transition-all hover:border-purple-400/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      style={{
                        backgroundColor: `${preset.accent}25`,
                        borderColor: `${preset.accent}60`
                      }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-base"
                    >
                      {preset.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[0.86rem] font-extrabold text-white">
                        {preset.title}
                      </p>
                      <p className="truncate text-[0.7rem] text-white/50">{preset.subtitle}</p>
                    </div>
                  </div>

                  {preset.badgeText && (
                    <span className="shrink-0 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[0.68rem] font-bold text-white/70">
                      {preset.badgeText}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {clockMode === 'timer' && category === 'home' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-[0.92rem] font-extrabold text-white">Побут і кухня</h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {HOME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  className="tc-card flex cursor-pointer items-center gap-2.5 p-3 text-left transition-all hover:border-purple-400/50"
                >
                  <span
                    style={{
                      backgroundColor: `${preset.accent}25`,
                      borderColor: `${preset.accent}60`
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm"
                  >
                    {preset.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[0.8rem] font-extrabold text-white">
                      {preset.title}
                    </p>
                    <p className="font-mono text-[0.68rem] text-white/50">
                      {formatShortDuration(preset.seconds)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {clockMode === 'timer' && category === 'custom' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-[0.92rem] font-extrabold text-white">Мої пресети</h2>
            </div>

            <button
              type="button"
              onClick={() => setIsCreatePresetOpen(true)}
              className="tc-card flex w-full cursor-pointer items-center justify-between p-3.5 text-left transition-colors hover:border-purple-400/50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </span>
                <div>
                  <p className="text-[0.86rem] font-extrabold text-white">Власний пресет</p>
                  <p className="text-[0.7rem] text-white/50">Налаштувати власний інтервал</p>
                </div>
              </div>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-white/40"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            {customPresets.length === 0 ? (
              <div className="tc-card p-4 text-center text-[0.76rem] text-white/50">
                У тебе ще немає власних пресетів. Створи свій перший інтервал вище.
              </div>
            ) : (
              <div className="space-y-2">
                {customPresets.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => selectPreset(preset)}
                    className="tc-card flex cursor-pointer items-center justify-between gap-2.5 p-3.5 hover:border-purple-400/50"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-purple-400/40 bg-purple-500/20 text-base">
                        {preset.icon}
                      </span>
                      <div>
                        <p className="text-[0.86rem] font-extrabold text-white">{preset.title}</p>
                        <p className="font-mono text-[0.7rem] text-white/50">
                          {formatShortDuration(preset.seconds)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCustomPresets((prev) => prev.filter((p) => p.id !== preset.id));
                      }}
                      className="cursor-pointer text-xs text-white/45 hover:text-rose-400"
                    >
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none absolute bottom-6 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-purple-400/45 bg-[#190c33]/95 px-4 py-2 text-[0.75rem] font-bold text-purple-100 shadow-lg backdrop-blur-md"
          >
            {toastText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Custom Preset Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isCreatePresetOpen && (
              <div
                className="fixed inset-0 z-[160] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
                onClick={() => setIsCreatePresetOpen(false)}
              >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-sm space-y-4 p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[1.02rem] font-extrabold text-white">Новий пресет таймера</h3>
                <button
                  type="button"
                  onClick={() => setIsCreatePresetOpen(false)}
                  className="cursor-pointer text-sm text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <label className="block space-y-1">
                <span className="text-[0.68rem] font-bold text-white/60">Назва інтервалу</span>
                <div className="tc-field h-10">
                  <input
                    type="text"
                    autoFocus
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                    placeholder="Наприклад, Читання 30 хв"
                    className="w-full bg-transparent text-[0.86rem] text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <span className="text-[0.68rem] font-bold text-white/60">Хвилини</span>
                  <div className="tc-field h-10">
                    <input
                      type="number"
                      min={0}
                      max={180}
                      value={presetMin}
                      onChange={(e) => setPresetMin(e.target.value)}
                      className="w-full bg-transparent font-mono text-[0.88rem] font-bold text-white focus:outline-none"
                    />
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-[0.68rem] font-bold text-white/60">Секунди</span>
                  <div className="tc-field h-10">
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={presetSec}
                      onChange={(e) => setPresetSec(e.target.value)}
                      className="w-full bg-transparent font-mono text-[0.88rem] font-bold text-white focus:outline-none"
                    />
                  </div>
                </label>
              </div>

              {/* Icon Picker + Custom Emoji Input */}
              <div className="space-y-2">
                <span className="text-[0.68rem] font-bold text-white/60">Іконка пресету</span>
                <div className="grid grid-cols-6 gap-1.5">
                  {CUSTOM_PRESET_ICONS.map((ic) => {
                    const active = !customIconInput.trim() && presetIcon === ic;
                    return (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => {
                          setPresetIcon(ic);
                          setCustomIconInput('');
                        }}
                        className={`flex h-9 cursor-pointer items-center justify-center rounded-xl border text-base transition-all ${
                          active
                            ? 'scale-105 border-purple-300/75 bg-purple-500/35 text-white shadow-[0_0_12px_rgba(168,85,247,0.45)]'
                            : 'border-white/10 bg-white/[0.04] hover:border-white/25'
                        }`}
                      >
                        {ic}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-400/45 bg-purple-500/20 text-lg">
                    {customIconInput.trim() || presetIcon}
                  </span>
                  <div className="tc-field h-10 flex-1">
                    <input
                      type="text"
                      maxLength={4}
                      value={customIconInput}
                      onChange={(e) => setCustomIconInput(e.target.value)}
                      placeholder="Або встав свій емодзі..."
                      className="w-full bg-transparent text-[0.82rem] text-white placeholder:text-white/35 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCreateCustomPreset}
                className="tc-btn-primary py-2.5 text-[0.76rem]"
              >
                Зберегти пресет
              </button>
            </motion.div>
          </div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
}
