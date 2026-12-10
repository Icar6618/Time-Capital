import { useState } from 'react';
import { motion } from 'framer-motion';
import { UnifiedModalHeader } from './UnifiedModalHeader';
import {
  getDaysLeft,
  getGoalProgress,
  loadSprintGoals,
  saveSprintGoals,
  type SprintGoal
} from '../utils/sprintGoals';
import { recordSocialActivity } from '../utils/socialEngine';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

interface SprintGoalsModalProps {
  onReward: (xpDelta: number, timeDelta: number) => void;
  onAddMilestoneToSchedule: (title: string, dateKey: string) => void;
  onOpenTimers?: () => void;
  onClose: () => void;
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function SprintGoalsModal({
  onReward,
  onAddMilestoneToSchedule,
  onOpenTimers,
  onClose
}: SprintGoalsModalProps) {
  const [goals, setGoals] = useState<SprintGoal[]>(() => loadSprintGoals());
  const [isCreating, setIsCreating] = useState<boolean>(goals.length === 0);
  const [title, setTitle] = useState('');
  const [horizonDays, setHorizonDays] = useState<30 | 90>(30);
  const [milestonesText, setMilestonesText] = useState('');
  const [scheduledToast, setScheduledToast] = useState<string | null>(null);

  const persist = (next: SprintGoal[]) => {
    setGoals(next);
    saveSprintGoals(next);
  };

  const handleCreateGoal = () => {
    if (!title.trim()) return;
    const rawLines = milestonesText
      .split(/\n|;/)
      .map((s) => s.trim())
      .filter(Boolean);
    const milestones = (
      rawLines.length > 0
        ? rawLines
        : ['Зробити перший крок і план', 'Пройти половину шляху', 'Фіналізувати результат']
    ).map((m, idx) => ({
      id: `ms_${Date.now()}_${idx}`,
      title: m,
      done: false
    }));

    const now = Date.now();
    const targetMs = now + horizonDays * 24 * 60 * 60 * 1000;
    const targetDt = new Date(targetMs);
    const targetDateKey = `${targetDt.getFullYear()}-${String(targetDt.getMonth() + 1).padStart(2, '0')}-${String(targetDt.getDate()).padStart(2, '0')}`;
    const newGoal: SprintGoal = {
      id: `sg_${now}`,
      title: title.trim(),
      horizonDays,
      createdAt: now,
      targetDate: targetMs,
      milestones
    };

    persist([newGoal, ...goals]);
    onAddMilestoneToSchedule(`🏁 Дедлайн цілі (${horizonDays} дн): ${title.trim()}`, targetDateKey);
    setTitle('');
    setMilestonesText('');
    setIsCreating(false);
    setScheduledToast(`Ціль створено! Дедлайн (${targetDateKey}) додано в Календар.`);
    setTimeout(() => setScheduledToast(null), 3200);
    playAppSound('success');
    triggerHaptic('medium');
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    let awarded = false;
    const next = goals.map((g) => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        milestones: g.milestones.map((m) => {
          if (m.id !== milestoneId) return m;
          const nextDone = !m.done;
          if (nextDone) awarded = true;
          return { ...m, done: nextDone };
        })
      };
    });
    persist(next);
    if (awarded) {
      onReward(20, 10);
      recordSocialActivity(20);
      playAppSound('success');
      triggerHaptic('medium');
    } else {
      playAppSound('tap');
    }
  };

  const deleteGoal = (goalId: string) => {
    persist(goals.filter((g) => g.id !== goalId));
    playAppSound('tap');
  };

  const sendToSchedule = (milestoneTitle: string) => {
    onAddMilestoneToSchedule(milestoneTitle, getTodayKey());
    setScheduledToast(`«${milestoneTitle}» додано в Розклад на сьогодні!`);
    playAppSound('success');
    triggerHaptic('light');
    setTimeout(() => setScheduledToast(null), 2600);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      className="fixed inset-0 z-[130] mx-auto flex w-full max-w-[430px] flex-col bg-transparent text-white"
    >
      <UnifiedModalHeader
        title="Цілі 30 / 90 днів"
        subtitle="Місток від стратегії до щоденних кроків"
        onBack={onClose}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              playAppSound('tap');
              setIsCreating((v) => !v);
            }}
            className="cursor-pointer rounded-full border border-purple-400/40 bg-purple-600/25 px-3 py-1.5 text-[0.72rem] font-extrabold text-purple-100"
          >
            {isCreating ? 'Скасувати' : '+ Нова ціль'}
          </button>
        }
      />

      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-28 pt-2">
        {scheduledToast && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-center text-[0.76rem] font-bold text-emerald-200">
            ✓ {scheduledToast}
          </div>
        )}

        {isCreating && (
          <div className="tc-card space-y-3 p-4">
            <p className="text-[0.72rem] font-extrabold uppercase tracking-wider text-purple-300">
              Нова спринт-ціль
            </p>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Напр.: Запустити MVP проєкту або схуднути на 4 кг"
              className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-[0.86rem] text-white placeholder:text-white/35 focus:border-purple-400 focus:outline-none"
            />

            <div className="grid grid-cols-2 gap-2">
              {([30, 90] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHorizonDays(h)}
                  className={`cursor-pointer rounded-xl border py-2 text-[0.8rem] font-extrabold transition-colors ${
                    horizonDays === h
                      ? 'border-purple-400 bg-purple-600/35 text-white'
                      : 'border-white/15 bg-black/25 text-white/65'
                  }`}
                >
                  🗓️ {h} днів
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1 block text-[0.72rem] font-bold text-white/70">
                Етапи (кожен з нового рядка):
              </label>
              <textarea
                value={milestonesText}
                onChange={(e) => setMilestonesText(e.target.value)}
                rows={4}
                placeholder={'1. Зібрати вимоги\n2. Зробити прототип\n3. Протестувати на 5 людях'}
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={!title.trim()}
              onClick={handleCreateGoal}
              className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-600 py-3 text-[0.84rem] font-extrabold text-white shadow-lg disabled:opacity-45"
            >
              Створити ціль на {horizonDays} днів
            </button>
          </div>
        )}

        {goals.length === 0 && !isCreating && (
          <div className="tc-card p-6 text-center">
            <p className="text-3xl">🎯</p>
            <p className="mt-2 text-[0.92rem] font-extrabold text-white">
              Поки немає активних цілей на 30/90 днів
            </p>
            <p className="mt-1 text-[0.76rem] text-white/60">
              Розбий велику мету на 3–5 етапів і відправляй їх у Розклад в 1 клік.
            </p>
          </div>
        )}

        {goals.map((goal) => {
          const prog = getGoalProgress(goal);
          const daysLeft = getDaysLeft(goal.targetDate);
          return (
            <div
              key={goal.id}
              className="tc-card space-y-3 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2 py-0.5 text-[0.62rem] font-extrabold text-purple-200">
                      {goal.horizonDays} днів
                    </span>
                    <span className="text-[0.68rem] font-bold text-white/55">
                      Залишилось: {daysLeft} дн.
                    </span>
                  </div>
                  <h3 className="mt-1 text-[0.95rem] font-extrabold text-white">{goal.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => deleteGoal(goal.id)}
                  className="cursor-pointer rounded-lg px-2 py-1 text-[0.72rem] text-white/40 hover:bg-white/10 hover:text-rose-300"
                  title="Видалити ціль"
                >
                  ✕
                </button>
              </div>

              {/* Progress bar */}
              <div>
                <div className="mb-1 flex items-center justify-between text-[0.72rem] font-bold">
                  <span className="text-white/70">
                    Етапів: {prog.done}/{prog.total}
                  </span>
                  <span className="text-purple-300">{prog.pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${Math.max(4, prog.pct)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-emerald-400 transition-all"
                  />
                </div>
              </div>

              {/* Milestones */}
              <div className="space-y-2">
                {goal.milestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleMilestone(goal.id, ms.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[0.7rem] font-black ${
                          ms.done
                            ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                            : 'border-white/25 bg-white/5 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span
                        className={`truncate text-[0.8rem] font-semibold ${
                          ms.done ? 'text-white/45 line-through' : 'text-white/90'
                        }`}
                      >
                        {ms.title}
                      </span>
                    </button>
                    {!ms.done && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        {onOpenTimers && (
                          <button
                            type="button"
                            onClick={() => {
                              playAppSound('tap');
                              onOpenTimers();
                            }}
                            className="cursor-pointer rounded-lg border border-sky-400/35 bg-sky-500/15 px-2 py-1 text-[0.64rem] font-extrabold text-sky-200 hover:bg-sky-500/30"
                            title="Запустити таймер фокусу"
                          >
                            ⏱️
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => sendToSchedule(ms.title)}
                          className="cursor-pointer rounded-lg border border-purple-400/35 bg-purple-500/15 px-2 py-1 text-[0.64rem] font-extrabold text-purple-200 hover:bg-purple-500/30"
                        >
                          + У Розклад
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
