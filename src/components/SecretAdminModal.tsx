import { useState } from 'react';
import { motion } from 'framer-motion';
import { clearAllMediaDb } from '../utils/mediaDb';

export type AdminQuickRoute =
  | 'home'
  | 'schedule'
  | 'notes'
  | 'ai'
  | 'streak'
  | 'missions'
  | 'finance'
  | 'life-calendar'
  | 'timers'
  | 'time-capsule'
  | 'profile'
  | 'complete-profile'
  | 'more'
  | 'settings';

interface SecretAdminModalProps {
  level: number;
  streakDays: number;
  xp: number;
  timeBalance: number;
  freezes: number;
  frozenDates?: number[];
  onSetLevelAndXp: (level: number, xp: number) => void;
  onAdjustStreak: (delta: number) => void;
  onAddXp: (delta: number) => void;
  onAddTime: (delta: number) => void;
  onAddFreeze: () => void;
  onSimulateMissedDay?: () => string;
  onSkipDayWithoutFreeze?: () => string;
  onSimulateNewDayUnlit?: () => string;
  onActivateXp2x: () => void;
  onUnlockAll: () => void;
  onOpenRoute: (route: AdminQuickRoute) => void;
  onResetAll: () => void;
  onClose: () => void;
}

const LEVEL_PRESETS = [
  { label: 'День 1', sub: 'Lvl 1 (0 XP)', level: 1, xp: 0 },
  { label: 'День 2', sub: 'Lvl 2 (500 XP)', level: 2, xp: 500 },
  { label: 'День 3', sub: 'Lvl 3 (1000 XP)', level: 3, xp: 1000 },
  { label: 'День 5', sub: 'Lvl 4 (1500 XP)', level: 4, xp: 1500 },
  { label: 'День 7', sub: 'Lvl 5 (2000 XP)', level: 5, xp: 2000 }
];

const QUICK_ROUTES: { id: AdminQuickRoute; label: string }[] = [
  { id: 'home', label: 'Баланс часу' },
  { id: 'schedule', label: 'Розклад' },
  { id: 'notes', label: 'Нотатки' },
  { id: 'ai', label: 'AI Чат' },
  { id: 'streak', label: 'Вогник і Заморозка' },
  { id: 'missions', label: 'Виклики' },
  { id: 'finance', label: 'Фінансовий потік' },
  { id: 'life-calendar', label: 'Календар життя' },
  { id: 'timers', label: 'Таймери та секундомір' },
  { id: 'time-capsule', label: 'Капсула часу' },
  { id: 'profile', label: 'Профіль' },
  { id: 'complete-profile', label: 'Заповнити профіль' },
  { id: 'more', label: 'Меню «Ще»' },
  { id: 'settings', label: 'Налаштування' }
];

export function SecretAdminModal({
  level,
  streakDays,
  xp,
  timeBalance,
  freezes,
  frozenDates = [],
  onSetLevelAndXp,
  onAdjustStreak,
  onAddXp,
  onAddTime,
  onAddFreeze,
  onSimulateMissedDay,
  onSkipDayWithoutFreeze,
  onSimulateNewDayUnlit,
  onActivateXp2x,
  onUnlockAll,
  onOpenRoute,
  onResetAll,
  onClose
}: SecretAdminModalProps) {
  const [freezeTestLog, setFreezeTestLog] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);

  const handleWipeAllData = () => {
    if (!confirmWipe) {
      setConfirmWipe(true);
      return;
    }
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('tc3_')) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      clearAllMediaDb().catch(() => {});
    } catch {
      // ignore
    }
    window.location.reload();
  };
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[95] mx-auto flex max-w-[430px] flex-col bg-[#080412]/98 text-white backdrop-blur-xl"
    >
      <div className="pointer-events-none absolute left-1/2 top-10 h-60 w-60 -translate-x-1/2 rounded-full bg-amber-500/15 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-400/50 bg-amber-500/15 text-lg text-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.3)]">
            🛡️
          </span>
          <div>
            <p className="text-[0.62rem] font-extrabold uppercase tracking-widest text-amber-300">
              Таємний режим адміністратора
            </p>
            <h1 className="text-[0.94rem] font-extrabold text-white">
              Тест рівнів, серії та сторінок
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити адмін-панель"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white"
        >
          ✕
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-3.5">
        {/* 4 Live Metrics */}
        <div className="grid grid-cols-4 gap-2">
          <div className="tc-card p-2.5 text-center">
            <p className="text-[0.62rem] text-white/45">Рівень</p>
            <p className="mt-0.5 font-mono text-[0.92rem] font-black text-white">Lvl {level}</p>
          </div>
          <div className="tc-card p-2.5 text-center">
            <p className="text-[0.62rem] text-white/45">Серія</p>
            <p className="mt-0.5 font-mono text-[0.92rem] font-black text-amber-300">
              {streakDays} дн.
            </p>
          </div>
          <div className="tc-card p-2.5 text-center">
            <p className="text-[0.62rem] text-white/45">XP</p>
            <p className="mt-0.5 font-mono text-[0.92rem] font-black text-purple-200">{xp}</p>
          </div>
          <div className="tc-card p-2.5 text-center">
            <p className="text-[0.62rem] text-white/45">$TIME</p>
            <p className="mt-0.5 font-mono text-[0.92rem] font-black text-emerald-300">
              {timeBalance.toLocaleString('en-US')}
            </p>
          </div>
        </div>

        {/* Керування серією */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[0.76rem] font-extrabold text-white">
              🔥 Керування серією
            </span>
            <span className="font-mono text-[0.68rem] text-white/45">
              Днів у серії: {streakDays}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAdjustStreak(1)}
              className="tc-card flex cursor-pointer items-center justify-center gap-1.5 py-2.5 text-[0.76rem] font-extrabold text-amber-200 hover:border-amber-400/45"
            >
              <span>🔥</span>
              <span>+1 день серії</span>
            </button>
            <button
              type="button"
              onClick={() => onAdjustStreak(-1)}
              className="tc-card flex cursor-pointer items-center justify-center gap-1.5 py-2.5 text-[0.76rem] font-extrabold text-white/70 hover:border-white/25 hover:text-white"
            >
              <span>🔥</span>
              <span>−1 день серії</span>
            </button>
          </div>
        </div>

        {/* Симуляція XP, $TIME, XP 2x та Заморозки */}
        <div className="space-y-2">
          <span className="px-1 text-[0.76rem] font-extrabold text-white">
            ⚡ Симуляція XP, $TIME та Заморозки
          </span>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onAddXp(100)}
              className="cursor-pointer rounded-2xl border border-purple-400/45 bg-purple-600/25 py-2.5 font-mono text-[0.76rem] font-extrabold text-purple-100 hover:bg-purple-600/35"
            >
              +100 XP
            </button>
            <button
              type="button"
              onClick={() => onAddTime(1000)}
              className="cursor-pointer rounded-2xl border border-amber-400/45 bg-amber-500/20 py-2.5 font-mono text-[0.76rem] font-extrabold text-amber-200 hover:bg-amber-500/30"
            >
              +1,000 $TIME
            </button>
            <button
              type="button"
              onClick={onAddFreeze}
              className="cursor-pointer rounded-2xl border border-cyan-400/45 bg-cyan-500/15 py-2.5 font-mono text-[0.74rem] font-extrabold text-cyan-200 hover:bg-cyan-500/25"
            >
              ❄️ +1 ({freezes}/2)
            </button>
          </div>

          {/* Тест заморозки пропущеного дня */}
          <div className="tc-card space-y-2 border-cyan-400/25 bg-cyan-950/20 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.74rem] font-extrabold text-cyan-200">
                ❄️ Тест заморозки дня
              </span>
              <span className="font-mono text-[0.68rem] text-cyan-300/80">
                Доступно: {freezes}/2 {frozenDates.length > 0 ? `(Заморожено: ${frozenDates.join(', ')})` : ''}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (onSimulateMissedDay) {
                    setFreezeTestLog(onSimulateMissedDay());
                  }
                }}
                className="cursor-pointer rounded-xl border border-rose-400/45 bg-rose-500/15 px-2.5 py-2 text-[0.72rem] font-extrabold text-rose-200 transition-colors hover:bg-rose-500/25"
              >
                ⏭️ Пропустити день
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddFreeze();
                  const next = Math.min(2, freezes + 1);
                  setFreezeTestLog(
                    freezes >= 2
                      ? '❄️ У тебе вже максимум заморозок (2/2).'
                      : `❄️ Заморозку поповнено! Доступно: ${next}/2.`
                  );
                }}
                className="cursor-pointer rounded-xl border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-2 text-[0.72rem] font-extrabold text-cyan-100 transition-colors hover:bg-cyan-500/30"
              >
                ❄️ Поповнити ({freezes}/2)
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (onSimulateNewDayUnlit) {
                    setFreezeTestLog(onSimulateNewDayUnlit());
                  }
                }}
                className="cursor-pointer rounded-xl border border-amber-400/40 bg-amber-500/15 px-2.5 py-2 text-[0.72rem] font-extrabold text-amber-200 transition-colors hover:bg-amber-500/25"
              >
                🕒 Наступний день (без вогника)
              </button>
              <button
                type="button"
                onClick={() => onOpenRoute('streak')}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2 text-[0.72rem] font-extrabold text-white/85 transition-colors hover:border-cyan-400/45 hover:text-white"
              >
                📅 Календар серії →
              </button>
            </div>
            {freezeTestLog && (
              <p className="rounded-lg border border-cyan-400/25 bg-black/35 px-2.5 py-1.5 text-[0.7rem] leading-snug text-cyan-100">
                {freezeTestLog}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onActivateXp2x}
              className="cursor-pointer rounded-2xl border border-purple-400/40 bg-purple-500/15 py-2.5 text-[0.74rem] font-extrabold text-purple-200 hover:bg-purple-500/25"
            >
              ⚡ Активувати XP 2x (10 хв)
            </button>
            <button
              type="button"
              onClick={onUnlockAll}
              className="cursor-pointer rounded-2xl border border-emerald-400/40 bg-emerald-500/15 py-2.5 text-[0.74rem] font-extrabold text-emerald-200 hover:bg-emerald-500/25"
            >
              🔓 Відкрити все (Профі)
            </button>
          </div>
        </div>

        {/* Відкрити будь-яку сторінку */}
        <div className="space-y-2">
          <span className="px-1 text-[0.76rem] font-extrabold text-white">
            ↗️ Відкрити будь-яку сторінку (навіть заблоковану)
          </span>

          <div className="grid grid-cols-2 gap-2">
            {QUICK_ROUTES.map((route) => (
              <button
                key={route.id}
                type="button"
                onClick={() => onOpenRoute(route.id)}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-left text-[0.74rem] font-bold text-white/85 transition-colors hover:border-purple-400/50 hover:bg-purple-500/15 hover:text-white"
              >
                <span className="truncate">{route.label}</span>
                <span className="shrink-0 text-xs text-white/40">↗</span>
              </button>
            ))}
          </div>
        </div>

        {/* Reset Progress & Full Device Wipe */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={onResetAll}
            className="w-full cursor-pointer rounded-2xl border border-rose-500/45 bg-rose-500/15 py-3 text-[0.78rem] font-extrabold text-rose-200 transition-colors hover:bg-rose-500/25"
          >
            ↺ Скинути прогресію на чистий День 1 (0 XP)
          </button>
          <button
            type="button"
            onClick={handleWipeAllData}
            className={`w-full cursor-pointer rounded-2xl border py-3 text-[0.78rem] font-black uppercase tracking-wider transition ${
              confirmWipe
                ? 'border-rose-400 bg-rose-600 text-white shadow-lg shadow-rose-900/50'
                : 'border-rose-500/45 bg-rose-950/40 text-rose-200 hover:bg-rose-500/25'
            }`}
          >
            {confirmWipe
              ? '⚠️ Підтвердити: стерти ВСІ дані та перезавантажити'
              : '🗑️ Стерти всі дані додатку'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
