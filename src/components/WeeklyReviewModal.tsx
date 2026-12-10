import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { UnifiedModalHeader } from './UnifiedModalHeader';
import { getLast7DaysRituals } from '../utils/dailyRitual';
import {
  getCurrentWeekKey,
  getCurrentWeekReview,
  renderWeeklyShareCardBlob,
  saveWeeklyReview
} from '../utils/weeklyReview';
import { recordSocialActivity } from '../utils/socialEngine';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

interface WeeklyReviewModalProps {
  streakDays: number;
  tasksDoneWeek: number;
  focusMinWeek: number;
  onReward: (xpDelta: number, timeDelta: number) => void;
  onScheduleNextWeekFocus?: (title: string, dateKey: string) => void;
  onClose: () => void;
}

function getNextMondayDateKey(): string {
  const d = new Date();
  const day = d.getDay();
  const diffToMon = day === 0 ? 1 : 8 - day;
  d.setDate(d.getDate() + diffToMon);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function WeeklyReviewModal({
  streakDays,
  tasksDoneWeek,
  focusMinWeek,
  onReward,
  onScheduleNextWeekFocus,
  onClose
}: WeeklyReviewModalProps) {
  const existing = useMemo(() => getCurrentWeekReview(), []);
  const weekKey = useMemo(() => getCurrentWeekKey(), []);

  const energySummary = useMemo(() => {
    const days = getLast7DaysRituals();
    const withEnergy = days.filter((d) => (d.morning?.energy ?? 0) > 0);
    const withSleep = days.filter((d) => (d.morning?.sleepHours ?? 0) > 0);
    const avgEnergy = withEnergy.length
      ? withEnergy.reduce((s, d) => s + (d.morning?.energy ?? 0), 0) / withEnergy.length
      : 0;
    const avgSleep = withSleep.length
      ? withSleep.reduce((s, d) => s + (d.morning?.sleepHours ?? 0), 0) / withSleep.length
      : 0;
    return { avgEnergy, avgSleep };
  }, []);

  const [mainWin, setMainWin] = useState(existing?.mainWin ?? '');
  const [nextWeekFocus, setNextWeekFocus] = useState(existing?.nextWeekFocus ?? '');
  const [step, setStep] = useState<'form' | 'share'>(existing ? 'share' : 'form');
  const [isExporting, setIsExporting] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const focusHours = (focusMinWeek / 60).toFixed(1);
  const avgEnergyText = energySummary.avgEnergy ? `${energySummary.avgEnergy.toFixed(1)}/5` : '—';
  const avgSleepText = energySummary.avgSleep ? `${energySummary.avgSleep.toFixed(1)}г` : '—';

  const handleComplete = () => {
    if (!mainWin.trim()) return;
    const isFirstTime = !existing;
    saveWeeklyReview({
      weekKey,
      mainWin: mainWin.trim(),
      nextWeekFocus: nextWeekFocus.trim() || 'Тримати ритм і берегти енергію',
      tasksDone: tasksDoneWeek,
      focusMin: focusMinWeek,
      avgEnergy: energySummary.avgEnergy,
      avgSleep: energySummary.avgSleep,
      streakDays,
      completedAt: Date.now()
    });
    if (isFirstTime) {
      onReward(50, 25);
      recordSocialActivity(50);
    }
    if (nextWeekFocus.trim() && onScheduleNextWeekFocus) {
      onScheduleNextWeekFocus(`🎯 Фокус тижня: ${nextWeekFocus.trim()}`, getNextMondayDateKey());
    }
    playAppSound('success');
    triggerHaptic('medium');
    setStep('share');
  };

  const handleShareOrDownload = async (mode: 'share' | 'download') => {
    setIsExporting(true);
    setShareToast(null);
    try {
      const blob = await renderWeeklyShareCardBlob({
        weekKey,
        tasksDone: tasksDoneWeek,
        focusHours,
        streakDays,
        avgEnergy: avgEnergyText,
        avgSleep: avgSleepText,
        mainWin: mainWin.trim() || 'Стабільний рух вперед щодня!',
        nextWeekFocus: nextWeekFocus.trim() || 'Тримати ритм і берегти енергію.'
      });
      if (!blob) return;

      const file = new File([blob], `time-capital-${weekKey}.png`, { type: 'image/png' });

      if (mode === 'share' && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: 'Мій підсумок тижня — TIME CAPITAL 3.0',
          text: `🔥 Серія: ${streakDays} дн. | ✅ Задач: ${tasksDoneWeek} | 🏆 ${mainWin.trim()}`,
          files: [file]
        });
        setShareToast('Картку надіслано!');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `time-capital-${weekKey}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setShareToast('PNG-картку збережено! Готово для Stories або Telegram.');
      }
      playAppSound('success');
    } catch {
      setShareToast('Не вдалося поділитися — спробуй завантажити PNG.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      className="fixed inset-0 z-[130] mx-auto flex w-full max-w-[430px] flex-col bg-transparent text-white"
    >
      <UnifiedModalHeader
        title="Підсумок тижня"
        subtitle={`${weekKey} • 60 сек рефлексії`}
        onBack={onClose}
      />

      <div className="flex-1 overflow-y-auto px-4 pb-28 pt-2">
        {step === 'form' ? (
          <div className="space-y-4">
            {/* Compact week snapshot */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-3">
                <p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-white/55">
                  Виконано задач
                </p>
                <p className="mt-1 text-2xl font-black text-purple-300">{tasksDoneWeek}</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-3">
                <p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-white/55">
                  Серія днів
                </p>
                <p className="mt-1 text-2xl font-black text-amber-300">🔥 {streakDays}</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-3">
                <p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-white/55">
                  Фокус за тиждень
                </p>
                <p className="mt-1 text-xl font-black text-sky-300">{focusHours} год</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-3">
                <p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-white/55">
                  Енергія • Сон
                </p>
                <p className="mt-1 text-xl font-black text-emerald-300">
                  {avgEnergyText} • {avgSleepText}
                </p>
              </div>
            </div>

            {/* Reflection inputs */}
            <div className="tc-card space-y-3 p-4">
              <div>
                <label className="mb-1.5 block text-[0.76rem] font-extrabold text-white">
                  Головна перемога тижня
                </label>
                <textarea
                  value={mainWin}
                  onChange={(e) => setMainWin(e.target.value)}
                  rows={2}
                  placeholder="Чим ти найбільше пишаєшся за ці 7 днів?"
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-[0.84rem] text-white placeholder:text-white/35 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[0.76rem] font-extrabold text-white">
                  Головний фокус на наступний тиждень
                </label>
                <input
                  type="text"
                  value={nextWeekFocus}
                  onChange={(e) => setNextWeekFocus(e.target.value)}
                  placeholder="Напр.: Лягати до 23:00 і закрити головний проєкт"
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-[0.84rem] text-white placeholder:text-white/35 focus:border-purple-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={!mainWin.trim()}
              onClick={handleComplete}
              className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-purple-600 to-amber-500 py-3.5 text-[0.88rem] font-extrabold text-white shadow-lg transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {existing ? 'Оновити картку тижня →' : 'Завершити тиждень · +50 XP · +25 $TIME'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Visual Share Card Preview */}
            <div className="relative overflow-hidden rounded-[28px] border border-purple-400/35 bg-gradient-to-br from-[#1b0b33] via-[#120722] to-[#0b0414] p-5 shadow-2xl">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-purple-500/25 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-amber-500/20 blur-3xl" />

              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-3 py-1 text-[0.62rem] font-extrabold uppercase tracking-widest text-purple-200">
                    TIME CAPITAL 3.0 • {weekKey}
                  </span>
                  <span className="text-[0.72rem] font-extrabold text-amber-300">✨ Підсумок</span>
                </div>

                <div>
                  <h3 className="text-xl font-black tracking-tight text-white">ПІДСУМОК ТИЖНЯ</h3>
                  <p className="text-[0.72rem] text-white/60">Мій прогрес за останні 7 днів</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3">
                    <p className="text-[0.58rem] font-extrabold uppercase text-white/55">Задач</p>
                    <p className="text-lg font-black text-purple-300">{tasksDoneWeek}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3">
                    <p className="text-[0.58rem] font-extrabold uppercase text-white/55">Серія</p>
                    <p className="text-lg font-black text-amber-300">🔥 {streakDays} дн</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3">
                    <p className="text-[0.58rem] font-extrabold uppercase text-white/55">Фокус</p>
                    <p className="text-lg font-black text-sky-300">{focusHours} год</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3">
                    <p className="text-[0.58rem] font-extrabold uppercase text-white/55">Енергія</p>
                    <p className="text-lg font-black text-emerald-300">{avgEnergyText}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-purple-400/30 bg-purple-500/15 p-3.5">
                  <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-amber-200">
                    🏆 Головна перемога
                  </p>
                  <p className="mt-1 text-[0.86rem] font-bold leading-snug text-white">
                    {mainWin || 'Стабільний рух вперед щодня!'}
                  </p>
                </div>

                {nextWeekFocus && (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                    <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-indigo-300">
                      🎯 Фокус наступного тижня
                    </p>
                    <p className="mt-0.5 text-[0.78rem] text-white/85">{nextWeekFocus}</p>
                  </div>
                )}
              </div>
            </div>

            {shareToast && (
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-center text-[0.76rem] font-bold text-emerald-200">
                {shareToast}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleShareOrDownload('share')}
                className="cursor-pointer rounded-2xl bg-gradient-to-r from-purple-600 to-amber-500 py-3.5 text-[0.82rem] font-extrabold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-50"
              >
                {isExporting ? 'Генерація...' : '📤 Поділитися'}
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleShareOrDownload('download')}
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/[0.08] py-3.5 text-[0.82rem] font-extrabold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
              >
                💾 Зберегти PNG
              </button>
            </div>

            <button
              type="button"
              onClick={() => setStep('form')}
              className="w-full cursor-pointer py-2 text-center text-[0.76rem] font-bold text-white/55 hover:text-white"
            >
              ✏️ Редагувати текст підсумку
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
