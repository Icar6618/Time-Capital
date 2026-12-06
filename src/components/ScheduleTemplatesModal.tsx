import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

export interface TemplateBlock {
  icon: string;
  title: string;
  startTime: string;
  durationMin: number;
  color: string;
}

export interface ScheduleTemplateItem {
  id: string;
  name: string;
  subtitle: string;
  blocks: TemplateBlock[];
}

interface ScheduleTemplatesModalProps {
  currentDayTasks: { title: string; startTime: string; durationMin: number }[];
  onApplyTemplate: (blocks: TemplateBlock[]) => void;
  onClose: () => void;
}

const DEFAULT_TEMPLATES: ScheduleTemplateItem[] = [
  {
    id: 'school',
    name: 'День школяра',
    subtitle: '24 години школяра',
    blocks: [
      { icon: '🌙', title: 'Сон', startTime: '00:00', durationMin: 480, color: '#2563eb' },
      { icon: '☀️', title: 'Ранок і дорога', startTime: '08:00', durationMin: 60, color: '#f59e0b' },
      { icon: '📚', title: 'Уроки в школі', startTime: '09:00', durationMin: 360, color: '#f97316' },
      { icon: '🍽️', title: 'Обід і перепочинок', startTime: '15:00', durationMin: 90, color: '#22c55e' },
      { icon: '✏️', title: 'Домашка і гуртки', startTime: '16:30', durationMin: 180, color: '#a855f7' },
      { icon: '🎮', title: 'Вільний час та ігри', startTime: '19:30', durationMin: 270, color: '#38bdf8' }
    ]
  },
  {
    id: 'pro',
    name: 'День роботяги',
    subtitle: '24 години продуктивності',
    blocks: [
      { icon: '🌙', title: 'Сон', startTime: '00:00', durationMin: 450, color: '#2563eb' },
      { icon: '🏋️', title: 'Ранок і спорт', startTime: '07:30', durationMin: 90, color: '#f59e0b' },
      { icon: '💻', title: 'Глибока робота', startTime: '09:00', durationMin: 240, color: '#a855f7' },
      { icon: '🥗', title: 'Обід і прогулянка', startTime: '13:00', durationMin: 60, color: '#22c55e' },
      { icon: '⚡', title: 'Зустрічі та задачі', startTime: '14:00', durationMin: 240, color: '#f97316' },
      { icon: '✨', title: 'Розвиток і відпочинок', startTime: '18:00', durationMin: 360, color: '#38bdf8' }
    ]
  }
];

const BLOCK_COLORS = ['#8b5cf6', '#f97316', '#22c55e', '#38bdf8', '#f59e0b', '#ec4899'];
const TEMPLATE_ICONS = ['🎯', '💼', '💻', '📖', '🏋️', '⚡', '☕', '🌙', '🎨', '🚀', '🎮', '✨'];
const DURATION_OPTIONS = [
  { label: '30 хв', min: 30 },
  { label: '1 год', min: 60 },
  { label: '1.5 год', min: 90 },
  { label: '2 год', min: 120 },
  { label: '3 год', min: 180 }
];

function toMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function addMinStr(startTime: string, durationMin: number): string {
  const [h, m] = startTime.split(':').map(Number);
  const total = (h || 0) * 60 + (m || 0) + durationMin;
  if (total === 1440) return '24:00';
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

function formatHours(min: number): string {
  const hrs = min / 60;
  return Number.isInteger(hrs) ? `${hrs} год` : `${hrs.toFixed(1)} год`;
}

export function ScheduleTemplatesModal({
  currentDayTasks,
  onApplyTemplate,
  onClose
}: ScheduleTemplatesModalProps) {
  const [templates, setTemplates] = useState<ScheduleTemplateItem[]>(DEFAULT_TEMPLATES);
  const [activeId, setActiveId] = useState<string>(DEFAULT_TEMPLATES[0].id);
  const [isCreating, setIsCreating] = useState(false);

  // Custom template form state
  const [customName, setCustomName] = useState('');
  const [customBlocks, setCustomBlocks] = useState<TemplateBlock[]>([
    { icon: '🎯', title: 'Ранковий фокус', startTime: '09:00', durationMin: 120, color: '#a855f7' },
    { icon: '💼', title: 'Основний блок', startTime: '12:00', durationMin: 180, color: '#f97316' }
  ]);
  const [newTitle, setNewTitle] = useState('');
  const [newIcon, setNewIcon] = useState('✨');
  const [customIconInput, setCustomIconInput] = useState('');
  const [newHour, setNewHour] = useState(16);
  const [newMinute, setNewMinute] = useState(0);
  const [newDuration, setNewDuration] = useState(60);

  const newStart = `${String(newHour).padStart(2, '0')}:${String(newMinute).padStart(2, '0')}`;
  const newEnd = addMinStr(newStart, newDuration);
  const activeBlockIcon = customIconInput.trim() || newIcon;

  const conflictingBlock = useMemo(() => {
    const startM = toMinutes(newStart);
    const endM = startM + newDuration;
    return customBlocks.find((b) => {
      const bStart = toMinutes(b.startTime);
      const bEnd = bStart + b.durationMin;
      return startM < bEnd && endM > bStart;
    });
  }, [customBlocks, newStart, newDuration]);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === activeId) ?? templates[0],
    [templates, activeId]
  );

  const totalMinutes = useMemo(
    () => activeTemplate.blocks.reduce((sum, b) => sum + b.durationMin, 0),
    [activeTemplate]
  );

  // Build SVG donut arcs
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = useMemo(() => {
    const base = Math.max(totalMinutes, 60);
    let offset = 0;
    return activeTemplate.blocks.map((b, idx) => {
      const length = (b.durationMin / base) * circumference;
      const seg = {
        key: `${b.title}-${idx}`,
        color: b.color,
        dashArray: `${Math.max(length - 2, 2)} ${circumference}`,
        dashOffset: -offset
      };
      offset += length;
      return seg;
    });
  }, [activeTemplate, totalMinutes, circumference]);

  const handleSaveCurrentDayAsTemplate = () => {
    if (currentDayTasks.length === 0) return;
    const id = `custom-${Date.now()}`;
    const newTpl: ScheduleTemplateItem = {
      id,
      name: `Мій день #${templates.length - 1}`,
      subtitle: 'Збережено з розкладу',
      blocks: currentDayTasks.map((t, idx) => ({
        icon: '🎯',
        title: t.title,
        startTime: t.startTime,
        durationMin: t.durationMin,
        color: BLOCK_COLORS[idx % BLOCK_COLORS.length]
      }))
    };
    setTemplates((prev) => [...prev, newTpl]);
    setActiveId(id);
    setIsCreating(false);
  };

  const handleAddCustomBlock = () => {
    if (!newTitle.trim() || conflictingBlock) return;
    setCustomBlocks((prev) =>
      [
        ...prev,
        {
          icon: activeBlockIcon,
          title: newTitle.trim(),
          startTime: newStart,
          durationMin: newDuration,
          color: BLOCK_COLORS[prev.length % BLOCK_COLORS.length]
        }
      ].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime))
    );
    setNewTitle('');
    setCustomIconInput('');
  };

  const handleCreateCustomTemplate = () => {
    if (!customName.trim() || customBlocks.length === 0) return;
    const id = `custom-${Date.now()}`;
    const created: ScheduleTemplateItem = {
      id,
      name: customName.trim(),
      subtitle: 'Власний шаблон',
      blocks: customBlocks
    };
    setTemplates((prev) => [...prev, created]);
    setActiveId(id);
    setCustomName('');
    setIsCreating(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[80] mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Header */}
      <header className="flex shrink-0 items-start justify-between px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <div>
          <h1 className="text-[1.12rem] font-extrabold tracking-tight text-white">
            Шаблони розкладу
          </h1>
          <p className="mt-0.5 text-[0.74rem] text-white/55">
            Обери сценарій дня або створи власний шаблон
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/80 hover:border-purple-400/50 hover:text-white"
        >
          ✕
        </button>
      </header>

      {/* Template Tabs */}
      <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
        {templates.map((tpl) => {
          const active = !isCreating && tpl.id === activeTemplate.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                setActiveId(tpl.id);
                setIsCreating(false);
              }}
              className={`shrink-0 whitespace-nowrap cursor-pointer rounded-full border px-3.5 py-1.5 text-[0.76rem] font-extrabold transition-all ${
                active
                  ? 'border-purple-300/70 bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] text-white shadow-[0_0_16px_rgba(139,92,246,0.5)]'
                  : 'border-white/12 bg-white/[0.04] text-white/70 hover:text-white'
              }`}
            >
              {tpl.name}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className={`shrink-0 whitespace-nowrap cursor-pointer rounded-full border border-dashed px-3.5 py-1.5 text-[0.76rem] font-extrabold transition-all ${
            isCreating
              ? 'border-purple-300 bg-purple-600/35 text-white'
              : 'border-purple-400/50 bg-purple-500/12 text-purple-200 hover:bg-purple-500/20'
          }`}
        >
          + Свій
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {isCreating ? (
          <div className="tc-card space-y-3.5 p-4">
            <h2 className="text-[0.86rem] font-extrabold text-white">Створити свій шаблон</h2>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Назва шаблону (напр. Мій ідеальний день)"
              className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
            />

            <div className="space-y-1.5">
              {customBlocks.map((b, idx) => (
                <div
                  key={`${b.title}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-[0.76rem]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: b.color }}
                    />
                    <span className="font-bold text-white">
                      {b.icon} {b.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[0.7rem] text-white/55">
                      {b.startTime}–{addMinStr(b.startTime, b.durationMin)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomBlocks((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="cursor-pointer text-white/40 hover:text-rose-400"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* New Block Builder */}
            <div className="space-y-3 rounded-2xl border border-white/10 bg-black/30 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/60">
                  Новий блок
                </span>
                <span className="font-mono text-[0.72rem] font-bold text-purple-300">
                  {activeBlockIcon} {newStart}–{newEnd}
                </span>
              </div>

              {/* Emoji selector + custom emoji */}
              <div className="grid grid-cols-6 gap-1.5">
                {TEMPLATE_ICONS.map((ic) => {
                  const active = !customIconInput.trim() && newIcon === ic;
                  return (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => {
                        setNewIcon(ic);
                        setCustomIconInput('');
                      }}
                      className={`flex h-8 cursor-pointer items-center justify-center rounded-full border text-sm transition-all ${
                        active
                          ? 'border-purple-300 bg-purple-600/45 shadow-[0_0_12px_rgba(168,85,247,0.6)]'
                          : 'border-white/10 bg-white/[0.04] hover:border-white/25'
                      }`}
                    >
                      {ic}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={customIconInput}
                  onChange={(e) => setCustomIconInput(e.target.value)}
                  placeholder="Свій 😊"
                  className="col-span-4 rounded-xl border border-white/12 bg-black/45 px-2.5 py-2 text-center text-[0.76rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
                />
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Назва блоку..."
                  className="col-span-8 rounded-xl border border-white/12 bg-black/45 px-3 py-2 text-[0.78rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
                />
              </div>

              {/* Convenient Hour & Minute Steppers */}
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between rounded-xl border border-white/12 bg-black/45 px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={() => setNewHour((h) => (h + 23) % 24)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-sm font-black text-white hover:bg-purple-500/30"
                  >
                    −
                  </button>
                  <div className="text-center">
                    <p className="text-[0.58rem] uppercase text-white/45">Година</p>
                    <p className="font-mono text-[0.88rem] font-black text-white">
                      {String(newHour).padStart(2, '0')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewHour((h) => (h + 1) % 24)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-sm font-black text-white hover:bg-purple-500/30"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/12 bg-black/45 px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={() => setNewMinute((m) => (m + 45) % 60)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-sm font-black text-white hover:bg-purple-500/30"
                  >
                    −
                  </button>
                  <div className="text-center">
                    <p className="text-[0.58rem] uppercase text-white/45">Хвилини</p>
                    <p className="font-mono text-[0.88rem] font-black text-white">
                      {String(newMinute).padStart(2, '0')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewMinute((m) => (m + 15) % 60)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-sm font-black text-white hover:bg-purple-500/30"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Duration Pills */}
              <div className="flex flex-wrap gap-1.5">
                {DURATION_OPTIONS.map((d) => {
                  const active = newDuration === d.min;
                  return (
                    <button
                      key={d.min}
                      type="button"
                      onClick={() => setNewDuration(d.min)}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[0.7rem] font-bold transition-all ${
                        active
                          ? 'border-purple-300/60 bg-purple-600/45 text-white'
                          : 'border-white/12 bg-white/[0.04] text-white/60 hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>

              {/* Conflict Warning */}
              {conflictingBlock && (
                <div className="rounded-xl border border-rose-400/45 bg-rose-500/15 px-3 py-2 text-[0.72rem] font-semibold leading-snug text-rose-200">
                  ⚠️ У вас вже є задача «{conflictingBlock.title}» на цю годину (
                  {conflictingBlock.startTime}–
                  {addMinStr(conflictingBlock.startTime, conflictingBlock.durationMin)}). Оберіть
                  інший час.
                </div>
              )}

              <button
                type="button"
                disabled={!newTitle.trim() || Boolean(conflictingBlock)}
                onClick={handleAddCustomBlock}
                className="w-full cursor-pointer rounded-xl border border-purple-400/40 bg-purple-500/15 py-2 text-[0.76rem] font-extrabold text-purple-200 hover:bg-purple-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                + Додати блок у шаблон
              </button>
            </div>
          </div>
        ) : (
          <div className="tc-card space-y-4 p-4">
            <p className="text-center text-[0.74rem] font-extrabold uppercase tracking-widest text-white/75">
              {activeTemplate.subtitle}
            </p>

            {/* 24h Donut Chart */}
            <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
              <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="16"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.key}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-[1.25rem] font-black text-white">
                  {formatHours(totalMinutes)}
                </span>
                <span className="mt-0.5 text-[0.68rem] font-bold text-purple-300">
                  {activeTemplate.name}
                </span>
              </div>
            </div>

            {/* Block list */}
            <div className="space-y-2">
              {activeTemplate.blocks.map((b, idx) => (
                <div
                  key={`${b.title}-${idx}`}
                  className="flex items-center justify-between rounded-2xl border border-white/8 bg-black/35 px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: b.color }}
                    />
                    <span className="text-base">{b.icon}</span>
                    <span className="truncate text-[0.78rem] font-bold text-white">
                      {formatHours(b.durationMin)} {b.title}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[0.72rem] text-white/50">
                    {b.startTime}–{addMinStr(b.startTime, b.durationMin)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="shrink-0 space-y-2 border-t border-white/10 px-4 py-3">
        {isCreating ? (
          <button
            type="button"
            disabled={!customName.trim() || customBlocks.length === 0}
            onClick={handleCreateCustomTemplate}
            className="tc-btn-primary h-12 w-full whitespace-nowrap px-4 py-0 text-[0.76rem] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Зберегти шаблон
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onApplyTemplate(activeTemplate.blocks)}
              className="tc-btn-primary flex h-12 w-full items-center justify-center px-3 py-0 text-center text-[0.7rem] tracking-wide"
            >
              Застосувати «{activeTemplate.name}»
            </button>
            <button
              type="button"
              disabled={currentDayTasks.length === 0}
              onClick={handleSaveCurrentDayAsTemplate}
              className="tc-btn-secondary flex h-11 w-full items-center justify-center px-3 py-0 text-center text-[0.68rem] tracking-wide disabled:cursor-not-allowed disabled:opacity-40"
            >
              Зберегти день як шаблон
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}
