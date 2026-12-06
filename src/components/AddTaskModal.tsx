import { useState } from 'react';
import { motion } from 'framer-motion';

interface ExistingScheduleTask {
  dateKey: string;
  title: string;
  startTime: string;
  durationMin: number;
}

interface AddTaskModalProps {
  selectedDateKey: string;
  existingTasks?: ExistingScheduleTask[];
  onSave: (task: {
    dateKey: string;
    title: string;
    icon: string;
    notes: string;
    startTime: string;
    durationMin: number;
    category: string;
    repeatWeekly: boolean;
  }) => void;
  onClose: () => void;
}

const ICONS = ['💼', '💻', '📖', '🏋️', '⚡', '☕', '🌙', '🎨', '🚀', '🛒', '🎮', '🎯', '🌐', '✨'];
const DURATIONS = [
  { label: '15 хв', min: 15 },
  { label: '25 хв', min: 25 },
  { label: '30 хв', min: 30 },
  { label: '45 хв', min: 45 },
  { label: '1 год', min: 60 }
];
const CATEGORIES = ['Розробка', 'Робота / Зміна', 'Навчання', "Здоров'я", 'Проєкти', 'Відпочинок'];

function addMinutes(timeStr: string, mins: number): string {
  const [h, m] = timeStr.split(':').map(Number);
  const total = (h || 0) * 60 + (m || 0) + mins;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function AddTaskModal({
  selectedDateKey,
  existingTasks = [],
  onSave,
  onClose
}: AddTaskModalProps) {
  const [targetDateKey, setTargetDateKey] = useState(selectedDateKey);
  const [showOtherDays, setShowOtherDays] = useState(false);
  const [icon, setIcon] = useState('🎯');
  const [customIcon, setCustomIcon] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [startTime, setStartTime] = useState(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });
  const [durationMin, setDurationMin] = useState(30);
  const [categories, setCategories] = useState<string[]>(CATEGORIES);
  const [category, setCategory] = useState('Проєкти');
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [newCatInput, setNewCatInput] = useState('');
  const [pickingField, setPickingField] = useState<'start' | 'end' | null>(null);
  const [repeatWeekly, setRepeatWeekly] = useState(false);
  const [repeatDays, setRepeatDays] = useState<string[]>(['Пн', 'Ср', 'Пт']);
  const [reminderMin, setReminderMin] = useState<number>(5);

  const endTime = addMinutes(startTime, durationMin);

  const now = new Date();
  const todayKey = toDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = startTime.split(':').map(Number);
  const startMinutes = (sh || 0) * 60 + (sm || 0);
  const endMinutes = startMinutes + durationMin;
  const isPastTimeToday = targetDateKey === todayKey && startMinutes < nowMinutes;

  const conflictingTask = existingTasks.find((t) => {
    if (t.dateKey !== targetDateKey) return false;
    const [th, tm] = t.startTime.split(':').map(Number);
    const tStart = (th || 0) * 60 + (tm || 0);
    const tEnd = tStart + t.durationMin;
    return startMinutes < tEnd && endMinutes > tStart;
  });
  const nowTimeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const upcomingDays = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i + 1);
    const wd = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'][d.getDay()];
    return {
      dateKey: toDateKey(d),
      label: i === 0 ? `Завтра (${wd} ${d.getDate()})` : `${wd} ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`
    };
  });

  const handleEndTimeChange = (nextEnd: string) => {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = nextEnd.split(':').map(Number);
    const diff = (eh * 60 + em) - (sh * 60 + sm);
    if (diff > 0) setDurationMin(diff);
  };

  const handleAddCategory = () => {
    const clean = newCatInput.trim();
    if (clean) {
      if (!categories.includes(clean)) setCategories((p) => [...p, clean]);
      setCategory(clean);
    }
    setNewCatInput('');
    setIsAddingCat(false);
  };

  const handleDeleteCategory = (cat: string) => {
    setCategories((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((c) => c !== cat);
      if (category === cat && next.length > 0) setCategory(next[0]);
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isPastTimeToday || conflictingTask) return;
    onSave({
      dateKey: targetDateKey,
      title: title.trim(),
      icon: customIcon.trim() || icon,
      notes: notes.trim(),
      startTime,
      durationMin,
      category,
      repeatWeekly
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Назад"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <h1 className="text-[1.05rem] font-extrabold tracking-tight text-white">Додати Завдання</h1>
        <span className="w-9" />
      </header>

      <form onSubmit={handleSubmit} className="flex flex-1 min-h-0 flex-col">
        <div className="flex-1 space-y-3.5 overflow-y-auto px-4 pb-4 pt-3">
          {/* Avatar / Icon picker */}
          <div className="tc-card space-y-3 p-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-purple-400/45 bg-purple-600/25 text-xl">
                {customIcon.trim() || icon}
              </span>
              <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/60">
                Аватарка завдання (емодзі)
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {ICONS.map((ic) => {
                const active = icon === ic && !customIcon.trim();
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
                        ? 'border-purple-300 bg-purple-600/40 shadow-[0_0_14px_rgba(139,92,246,0.45)]'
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
                value={customIcon}
                onChange={(e) => setCustomIcon(e.target.value)}
                placeholder="Введи або встав свій значок..."
                className="w-full bg-transparent text-[0.84rem] text-white placeholder:text-white/35 focus:outline-none"
              />
            </div>
          </div>

          {/* Title */}
          <div className="tc-card space-y-2 p-3.5">
            <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/60">
              Назва завдання / блоку
            </span>
            <div className="tc-field h-11">
              <input
                type="text"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Робота над завданням"
                className="w-full bg-transparent text-[0.9rem] text-white placeholder:text-white/35 focus:outline-none"
              />
            </div>
          </div>

          {/* Task Description */}
          <div className="tc-card space-y-2 p-3.5">
            <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/60">
              Опис завдання
            </span>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Деталі, підзадачі або чекліст для цього завдання..."
              className="min-h-[108px] w-full resize-none rounded-2xl border border-white/10 bg-black/45 p-3 text-[0.86rem] leading-relaxed text-white placeholder:text-white/35 focus:border-purple-400/50 focus:outline-none"
            />
          </div>

          {/* Time & Duration */}
          <div className="tc-card space-y-3 p-3.5">
            <span className="text-[0.78rem] font-extrabold text-white">Час і тривалість</span>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <span className="text-[0.64rem] font-bold uppercase text-white/50">Початок</span>
                <button
                  type="button"
                  onClick={() => setPickingField((f) => (f === 'start' ? null : 'start'))}
                  className={`tc-field h-10 w-full cursor-pointer justify-between ${
                    pickingField === 'start' ? 'border-purple-400/70' : ''
                  }`}
                >
                  <span className="font-mono text-[0.88rem] font-bold text-white">{startTime}</span>
                  <span className="text-xs text-purple-300">🕒</span>
                </button>
              </div>
              <div className="space-y-1">
                <span className="text-[0.64rem] font-bold uppercase text-white/50">Кінець</span>
                <button
                  type="button"
                  onClick={() => setPickingField((f) => (f === 'end' ? null : 'end'))}
                  className={`tc-field h-10 w-full cursor-pointer justify-between ${
                    pickingField === 'end' ? 'border-purple-400/70' : ''
                  }`}
                >
                  <span className="font-mono text-[0.88rem] font-bold text-white">{endTime}</span>
                  <span className="text-xs text-purple-300">🕒</span>
                </button>
              </div>
            </div>

            {/* Custom Purple Liquid Glass Time Picker */}
            {pickingField && (
              <div className="rounded-2xl border border-purple-400/40 bg-[#120b24]/95 p-3 shadow-[0_12px_32px_rgba(124,58,237,0.3)]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-200">
                    {pickingField === 'start' ? 'Оберіть початок' : 'Оберіть кінець'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPickingField(null)}
                    className="cursor-pointer text-[0.7rem] font-extrabold text-purple-300 hover:text-white"
                  >
                    Готово
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="max-h-32 space-y-1 overflow-y-auto pr-1">
                    {Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0')).map((hh) => {
                      const currentVal = pickingField === 'start' ? startTime : endTime;
                      const [curH, curM] = currentVal.split(':');
                      const active = curH === hh;
                      return (
                        <button
                          key={hh}
                          type="button"
                          onClick={() => {
                            const next = `${hh}:${curM}`;
                            if (pickingField === 'start') setStartTime(next);
                            else handleEndTimeChange(next);
                          }}
                          className={`w-full cursor-pointer rounded-xl py-1 font-mono text-[0.8rem] font-bold transition-colors ${
                            active
                              ? 'bg-purple-600 text-white'
                              : 'bg-white/[0.04] text-white/65 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {hh} год
                        </button>
                      );
                    })}
                  </div>
                  <div className="max-h-32 space-y-1 overflow-y-auto pr-1">
                    {Array.from({ length: 12 }, (_, idx) => String(idx * 5).padStart(2, '0')).map(
                      (mm) => {
                        const currentVal = pickingField === 'start' ? startTime : endTime;
                        const [curH, curM] = currentVal.split(':');
                        const active = curM === mm;
                        return (
                          <button
                            key={mm}
                            type="button"
                            onClick={() => {
                              const next = `${curH}:${mm}`;
                              if (pickingField === 'start') setStartTime(next);
                              else handleEndTimeChange(next);
                            }}
                            className={`w-full cursor-pointer rounded-xl py-1 font-mono text-[0.8rem] font-bold transition-colors ${
                              active
                                ? 'bg-purple-600 text-white'
                                : 'bg-white/[0.04] text-white/65 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            {mm} хв
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )}

            {isPastTimeToday && (
              <div className="space-y-2.5 rounded-2xl border border-amber-400/45 bg-amber-500/10 p-3">
                <p className="text-[0.76rem] leading-snug text-amber-200">
                  Зараз уже <span className="font-mono font-bold">{nowTimeLabel}</span>, тому на
                  сьогодні (<span className="font-mono font-bold">{startTime}</span>) додати не
                  можна. Це завдання на завтра чи на інший день тижня?
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetDateKey(upcomingDays[0].dateKey);
                      setShowOtherDays(false);
                    }}
                    className="cursor-pointer rounded-full border border-amber-300/60 bg-amber-400/20 px-3 py-1 text-[0.72rem] font-extrabold text-amber-200 hover:bg-amber-400/30"
                  >
                    На завтра
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOtherDays((v) => !v)}
                    className="cursor-pointer rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 text-[0.72rem] font-bold text-white/80 hover:text-white"
                  >
                    Інший день тижня
                  </button>
                </div>
                {showOtherDays && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {upcomingDays.map((d) => (
                      <button
                        key={d.dateKey}
                        type="button"
                        onClick={() => {
                          setTargetDateKey(d.dateKey);
                          setShowOtherDays(false);
                        }}
                        className="cursor-pointer rounded-full border border-purple-400/40 bg-purple-600/25 px-2.5 py-1 text-[0.68rem] font-bold text-purple-100 hover:bg-purple-500/40"
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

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
                        ? 'border-purple-300/60 bg-purple-600/45 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                        : 'border-white/12 bg-white/[0.04] text-white/65 hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category */}
          <div className="tc-card space-y-2.5 p-3.5">
            <span className="text-[0.78rem] font-extrabold text-white">Категорія</span>
            {isPastTimeToday && (
              <div className="space-y-2.5 rounded-2xl border border-amber-400/45 bg-amber-500/10 p-3">
                <p className="text-[0.76rem] leading-snug text-amber-200">
                  Зараз уже <span className="font-mono font-bold">{nowTimeLabel}</span>, тому на
                  сьогодні (<span className="font-mono font-bold">{startTime}</span>) додати не
                  можна. Це завдання на завтра чи на інший день тижня?
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetDateKey(upcomingDays[0].dateKey);
                      setShowOtherDays(false);
                    }}
                    className="cursor-pointer rounded-full border border-amber-300/60 bg-amber-400/20 px-3 py-1 text-[0.72rem] font-extrabold text-amber-200 hover:bg-amber-400/30"
                  >
                    На завтра
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOtherDays((v) => !v)}
                    className="cursor-pointer rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 text-[0.72rem] font-bold text-white/80 hover:text-white"
                  >
                    Інший день тижня
                  </button>
                </div>
                {showOtherDays && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {upcomingDays.map((d) => (
                      <button
                        key={d.dateKey}
                        type="button"
                        onClick={() => {
                          setTargetDateKey(d.dateKey);
                          setShowOtherDays(false);
                        }}
                        className="cursor-pointer rounded-full border border-purple-400/40 bg-purple-600/25 px-2.5 py-1 text-[0.68rem] font-bold text-purple-100 hover:bg-purple-500/40"
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <div
                    key={cat}
                    className={`inline-flex items-center gap-1 rounded-full border py-1 pl-3 pr-1.5 text-[0.72rem] font-bold transition-all ${
                      active
                        ? 'border-purple-300/60 bg-purple-600/45 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                        : 'border-white/12 bg-white/[0.04] text-white/65 hover:text-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setCategory(cat)}
                      className="cursor-pointer pr-0.5"
                    >
                      {cat}
                    </button>
                    {categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[0.68rem] text-white/60 hover:bg-black/25 hover:text-white"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}

              {isAddingCat ? (
                <div className="flex items-center gap-1 rounded-full border border-purple-400/50 bg-black/50 px-2.5 py-0.5">
                  <input
                    type="text"
                    autoFocus
                    value={newCatInput}
                    onChange={(e) => setNewCatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCategory();
                      }
                    }}
                    placeholder="Назва..."
                    className="w-20 bg-transparent text-[0.72rem] text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="cursor-pointer text-[0.7rem] font-extrabold text-purple-300"
                  >
                    OK
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingCat(true)}
                  className="cursor-pointer rounded-full border border-dashed border-white/25 bg-white/[0.03] px-3 py-1 text-[0.72rem] font-semibold text-white/65 hover:border-purple-400/50 hover:text-white"
                >
                  + Своя
                </button>
              )}
            </div>
          </div>

          {/* Repeat Weekly */}
          <div className="tc-card space-y-3 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[0.78rem] font-extrabold uppercase tracking-wider text-white/85">
                🔁 Повторювати щотижня
              </span>
              <button
                type="button"
                onClick={() => setRepeatWeekly((v) => !v)}
                className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${
                  repeatWeekly ? 'bg-purple-500' : 'bg-white/15'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    repeatWeekly ? 'left-5' : 'left-0.5'
                  }`}
                />
              </button>
            </div>

            {repeatWeekly && (
              <div className="space-y-3 border-t border-white/10 pt-3">
                <div className="space-y-1.5">
                  <span className="text-[0.68rem] font-bold text-white/55">
                    Оберіть дні повтору:
                  </span>
                  <div className="grid grid-cols-7 gap-1.5">
                    {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map((d) => {
                      const active = repeatDays.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() =>
                            setRepeatDays((prev) =>
                              prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
                            )
                          }
                          className={`flex h-9 cursor-pointer items-center justify-center rounded-full border text-[0.72rem] font-bold transition-all ${
                            active
                              ? 'border-purple-300/60 bg-purple-600/45 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                              : 'border-white/12 bg-white/[0.04] text-white/55 hover:text-white'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[0.68rem] font-bold text-white/55">Нагадування</span>
                  {isPastTimeToday && (
              <div className="space-y-2.5 rounded-2xl border border-amber-400/45 bg-amber-500/10 p-3">
                <p className="text-[0.76rem] leading-snug text-amber-200">
                  Зараз уже <span className="font-mono font-bold">{nowTimeLabel}</span>, тому на
                  сьогодні (<span className="font-mono font-bold">{startTime}</span>) додати не
                  можна. Це завдання на завтра чи на інший день тижня?
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetDateKey(upcomingDays[0].dateKey);
                      setShowOtherDays(false);
                    }}
                    className="cursor-pointer rounded-full border border-amber-300/60 bg-amber-400/20 px-3 py-1 text-[0.72rem] font-extrabold text-amber-200 hover:bg-amber-400/30"
                  >
                    На завтра
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOtherDays((v) => !v)}
                    className="cursor-pointer rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 text-[0.72rem] font-bold text-white/80 hover:text-white"
                  >
                    Інший день тижня
                  </button>
                </div>
                {showOtherDays && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {upcomingDays.map((d) => (
                      <button
                        key={d.dateKey}
                        type="button"
                        onClick={() => {
                          setTargetDateKey(d.dateKey);
                          setShowOtherDays(false);
                        }}
                        className="cursor-pointer rounded-full border border-purple-400/40 bg-purple-600/25 px-2.5 py-1 text-[0.68rem] font-bold text-purple-100 hover:bg-purple-500/40"
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Без нагадування', val: 0 },
                      { label: 'За 5 хв', val: 5 },
                      { label: 'За 10 хв', val: 10 },
                      { label: 'За 15 хв', val: 15 },
                      { label: 'За 30 хв', val: 30 }
                    ].map((r) => {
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
                  {reminderMin > 0 && (
                    <p className="text-[0.68rem] text-white/45">
                      Нагадаємо вам про те, що через {reminderMin} хв у вас починається новий блок
                      завдання
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Conflict Warning */}
        {conflictingTask && (
          <div className="mx-4 mb-2 rounded-2xl border border-rose-400/45 bg-rose-500/15 px-3.5 py-2.5 text-[0.74rem] font-semibold leading-snug text-rose-200">
            ⚠️ Цей час уже зайнято завданням «{conflictingTask.title}» (
            {conflictingTask.startTime} – {addMinutes(conflictingTask.startTime, conflictingTask.durationMin)}).
            Оберіть інший час.
          </div>
        )}

        {/* Bottom Actions */}
        <div className="grid shrink-0 grid-cols-2 gap-2.5 border-t border-white/10 px-4 py-3">
          <button type="button" onClick={onClose} className="tc-btn-secondary py-3 text-[0.78rem]">
            Скасувати
          </button>
          <button
            type="submit"
            disabled={Boolean(conflictingTask) || isPastTimeToday}
            className="tc-btn-primary py-3 text-[0.78rem] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Зберегти
          </button>
        </div>
      </form>
    </motion.div>
  );
}
