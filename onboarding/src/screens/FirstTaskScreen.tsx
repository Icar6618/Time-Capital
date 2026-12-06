import { useState } from 'react';
import { motion } from 'framer-motion';

interface FirstTaskScreenProps {
  onCompleteTask: (task: { icon: string; title: string; description: string }) => void;
}

const TASK_ICONS = ['💼', '💻', '📖', '🏋️', '⚡', '☕', '🌙', '🎨', '🚀', '🛒', '🎮', '🎯', '🌐', '✨'];
const DURATIONS = [
  { label: '15 хв', min: 15 },
  { label: '25 хв', min: 25 },
  { label: '30 хв', min: 30 },
  { label: '45 хв', min: 45 },
  { label: '1 год', min: 60 }
];
const CATEGORIES = ['Розробка', 'Робота / Зміна', 'Навчання', "Здоров'я", 'Проєкти', 'Відпочинок'];
const REMINDERS = [
  { label: 'Без нагадування', val: 0 },
  { label: 'За 5 хв', val: 5 },
  { label: 'За 10 хв', val: 10 },
  { label: 'За 15 хв', val: 15 },
  { label: 'За 30 хв', val: 30 }
];

function addMinutes(timeStr: string, mins: number): string {
  const [h, m] = timeStr.split(':').map(Number);
  const total = (h || 0) * 60 + (m || 0) + mins;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

export function FirstTaskScreen({ onCompleteTask }: FirstTaskScreenProps) {
  const [phase, setPhase] = useState<'create' | 'execute'>('create');
  const [icon, setIcon] = useState('🎯');
  const [customIcon, setCustomIcon] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });
  const [durationMin, setDurationMin] = useState(30);
  const [category, setCategory] = useState('Проєкти');
  const [reminderMin, setReminderMin] = useState(5);
  const [isDone, setIsDone] = useState(false);

  const endTime = addMinutes(startTime, durationMin);

  const finalIcon = customIcon.trim() || icon;
  const canCreate = title.trim().length >= 2;

  if (phase === 'execute') {
    return (
      <div className="flex flex-1 flex-col justify-between px-5 pb-4 pt-2">
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-[0.7rem] font-extrabold uppercase tracking-widest text-purple-300">
              Крок 2 з 2
            </p>
            <h1 className="text-[1.32rem] font-extrabold tracking-tight text-white">
              Виконай своє перше завдання
            </h1>
            <p className="text-[0.8rem] text-white/60">
              Натисни на завдання, щоб відмітити його виконаним і отримати нагороду.
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsDone(true)}
            className={`tc-card flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left transition-all ${
              isDone
                ? 'border-emerald-400/70 bg-emerald-500/15 shadow-[0_0_28px_rgba(16,185,129,0.28)]'
                : 'border-purple-400/50 bg-purple-600/12 hover:border-purple-300/75'
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/40 bg-black/45 text-2xl">
                {finalIcon}
              </span>
              <div className="min-w-0">
                <p
                  className={`truncate text-[0.98rem] font-extrabold ${
                    isDone ? 'text-emerald-200 line-through' : 'text-white'
                  }`}
                >
                  {title.trim()}
                </p>
                <p className="mt-0.5 font-mono text-[0.72rem] text-purple-200/80">
                  {startTime} – {endTime} · {category}
                </p>
                {description.trim() && (
                  <p className="mt-0.5 line-clamp-2 text-[0.74rem] text-white/55">
                    {description.trim()}
                  </p>
                )}
              </div>
            </div>

            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black transition-all ${
                isDone
                  ? 'border-emerald-300 bg-emerald-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.75)]'
                  : 'border-purple-300/60 bg-black/35 text-transparent'
              }`}
            >
              ✓
            </span>
          </motion.button>

          {isDone && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-3 text-center text-[0.8rem] font-bold text-emerald-200"
            >
              🎉 Чудово! Завдання виконано — забирай свою першу нагороду!
            </motion.div>
          )}
        </div>

        <button
          type="button"
          disabled={!isDone}
          onClick={() =>
            onCompleteTask({
              icon: finalIcon,
              title: title.trim(),
              description: description.trim()
            })
          }
          className="tc-btn-primary disabled:cursor-not-allowed disabled:opacity-45"
        >
          Отримати нагороду →
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-h-0 flex-col justify-between gap-3 px-4 pb-4 pt-1">
      <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
        <h1 className="px-1 text-[1.15rem] font-extrabold tracking-tight text-white">
          Додати перше завдання
        </h1>

        {/* Avatar / Emoji Card */}
        <div className="tc-card space-y-3 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-purple-400/55 bg-purple-600/25 text-xl">
              {finalIcon}
            </span>
            <span className="text-[0.7rem] font-extrabold uppercase tracking-wider text-white/70">
              Аватарка завдання (емодзі)
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {TASK_ICONS.map((ic) => {
              const active = !customIcon.trim() && icon === ic;
              return (
                <button
                  key={ic}
                  type="button"
                  onClick={() => {
                    setIcon(ic);
                    setCustomIcon('');
                  }}
                  className={`flex h-9 cursor-pointer items-center justify-center rounded-full border text-base transition-all ${
                    active
                      ? 'border-purple-300 bg-purple-600/45 shadow-[0_0_14px_rgba(168,85,247,0.65)]'
                      : 'border-white/10 bg-white/[0.04] hover:border-white/25'
                  }`}
                >
                  {ic}
                </button>
              );
            })}
          </div>

          <div className="tc-field h-10">
            <input
              type="text"
              maxLength={4}
              value={customIcon}
              onChange={(e) => setCustomIcon(e.target.value)}
              placeholder="Введи або встав свій значок..."
              className="w-full bg-transparent text-[0.82rem] text-white placeholder:text-white/35 focus:outline-none"
            />
          </div>
        </div>

        {/* Title Card */}
        <div className="tc-card space-y-2 p-4">
          <span className="block text-[0.68rem] font-extrabold uppercase tracking-wider text-white/65">
            Назва завдання / блоку
          </span>
          <div className="tc-field h-11">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Робота над завданням"
              className="w-full bg-transparent text-[0.88rem] text-white placeholder:text-white/35 focus:outline-none"
            />
          </div>
        </div>

        {/* Description Card */}
        <div className="tc-card space-y-2 p-4">
          <span className="block text-[0.68rem] font-extrabold uppercase tracking-wider text-white/65">
            Опис завдання
          </span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Деталі, підзадачі або чекліст для цього завдання..."
            className="w-full resize-none rounded-2xl border border-white/10 bg-black/50 p-3 text-[0.84rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
          />
        </div>

        {/* Time & Duration Card */}
        <div className="tc-card space-y-3 p-4">
          <span className="block text-[0.68rem] font-extrabold uppercase tracking-wider text-white/65">
            Час і тривалість
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1">
              <span className="block text-[0.66rem] font-bold text-white/50">Початок</span>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2 font-mono text-[0.86rem] font-bold text-white focus:border-purple-400/60 focus:outline-none"
              />
            </label>
            <div className="space-y-1">
              <span className="block text-[0.66rem] font-bold text-white/50">Кінець</span>
              <div className="flex h-[38px] items-center rounded-xl border border-white/10 bg-black/35 px-3 font-mono text-[0.86rem] font-bold text-purple-200">
                {endTime}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DURATIONS.map((d) => {
              const active = durationMin === d.min;
              return (
                <button
                  key={d.min}
                  type="button"
                  onClick={() => setDurationMin(d.min)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[0.72rem] font-bold transition-all ${
                    active
                      ? 'border-purple-300/60 bg-purple-600/45 text-white shadow-[0_0_12px_rgba(139,92,246,0.45)]'
                      : 'border-white/12 bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Card */}
        <div className="tc-card space-y-2.5 p-4">
          <span className="block text-[0.68rem] font-extrabold uppercase tracking-wider text-white/65">
            Категорія
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[0.72rem] font-bold transition-all ${
                    active
                      ? 'border-purple-300/60 bg-purple-600/45 text-white'
                      : 'border-white/12 bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reminder Card */}
        <div className="tc-card space-y-2.5 p-4">
          <span className="block text-[0.68rem] font-extrabold uppercase tracking-wider text-white/65">
            Нагадування
          </span>
          <div className="flex flex-wrap gap-1.5">
            {REMINDERS.map((r) => {
              const active = reminderMin === r.val;
              return (
                <button
                  key={r.val}
                  type="button"
                  onClick={() => setReminderMin(r.val)}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-[0.7rem] font-bold transition-all ${
                    active
                      ? 'border-purple-300/60 bg-purple-600/45 text-white'
                      : 'border-white/12 bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!canCreate}
        onClick={() => setPhase('execute')}
        className="tc-btn-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Створити завдання
      </button>
    </div>
  );
}
