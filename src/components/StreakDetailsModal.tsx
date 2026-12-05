import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface StreakDetailsModalProps {
  streakDays: number;
  freezes: number;
  onClose: () => void;
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const MONTHS_UK = [
  'січень',
  'лютий',
  'березень',
  'квітень',
  'травень',
  'червень',
  'липень',
  'серпень',
  'вересень',
  'жовтень',
  'листопад',
  'грудень'
];

export function StreakDetailsModal({ streakDays, freezes, onClose }: StreakDetailsModalProps) {
  const [tab, setTab] = useState<'yours' | 'friends'>('yours');

  const today = useMemo(() => new Date(), []);
  const year = today.getFullYear();
  const month = today.getMonth();
  const todayDate = today.getDate();

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0 .. Sun=6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [year, month]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between px-4 pb-2 pt-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white"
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
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
          </svg>
        </button>

        <h1 className="text-[1.05rem] font-extrabold tracking-tight text-white">Серія</h1>

        <button
          type="button"
          aria-label="Поділитись"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 hover:border-purple-400/50 hover:text-white"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
            <polyline points="16 6 12 2 8 6" />
            <line x1="12" x2="12" y1="2" y2="15" />
          </svg>
        </button>
      </header>

      {/* Tabs: ВАШ | З ДРУЗЯМИ */}
      <div className="grid shrink-0 grid-cols-2 border-b border-white/10 px-4">
        <button
          type="button"
          onClick={() => setTab('yours')}
          className={`cursor-pointer border-b-2 py-2.5 text-[0.76rem] font-extrabold uppercase tracking-wider transition-colors ${
            tab === 'yours'
              ? 'border-amber-400 text-amber-300'
              : 'border-transparent text-white/50 hover:text-white'
          }`}
        >
          Ваш
        </button>
        <button
          type="button"
          onClick={() => setTab('friends')}
          className={`cursor-pointer border-b-2 py-2.5 text-[0.76rem] font-extrabold uppercase tracking-wider transition-colors ${
            tab === 'friends'
              ? 'border-purple-400 text-purple-300'
              : 'border-transparent text-white/50 hover:text-white'
          }`}
        >
          З друзями
        </button>
      </div>

      {/* Content */}
      {tab === 'yours' ? (
        <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-4">
          {/* Hero Streak Banner */}
          <div className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-amber-500/25 via-orange-600/20 to-purple-950/60 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[2.2rem] font-black leading-none text-amber-300">
                  {streakDays}
                </p>
                <p className="mt-1 text-[0.95rem] font-extrabold text-white">
                  -денна серія!
                </p>
              </div>
              <span className="text-5xl drop-shadow-[0_0_20px_rgba(245,158,11,0.55)]">🔥</span>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/12 bg-black/45 p-3">
              <span className="text-2xl">❄️</span>
              <p className="text-[0.78rem] leading-snug text-white/85">
                Ви маєте в подарунок{' '}
                <span className="font-extrabold text-sky-300">{freezes} заморозки</span>!
              </p>
            </div>
          </div>

          {/* Calendar */}
          <div className="space-y-2">
            <h2 className="px-1 text-[0.92rem] font-extrabold text-white">Календар</h2>
            <div className="tc-card p-3.5">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-xs text-white/45">‹</span>
                <span className="text-[0.82rem] font-extrabold capitalize text-white">
                  {MONTHS_UK[month]} {year} р.
                </span>
                <span className="text-xs text-white/45">›</span>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAYS.map((wd) => (
                  <span key={wd} className="pb-1 text-[0.66rem] font-bold text-white/45">
                    {wd}
                  </span>
                ))}
                {calendarCells.map((day, idx) => {
                  if (day === null) return <span key={`empty-${idx}`} />;
                  const isToday = day === todayDate;
                  return (
                    <span
                      key={day}
                      className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full font-mono text-[0.74rem] font-bold ${
                        isToday
                          ? 'bg-gradient-to-b from-amber-300 to-orange-500 text-black shadow-[0_0_12px_rgba(245,158,11,0.55)]'
                          : 'text-white/55'
                      }`}
                    >
                      {day}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Клуб наполегливих */}
          <div className="space-y-2">
            <h2 className="px-1 text-[0.92rem] font-extrabold text-white">Клуб наполегливих</h2>
            <div className="tc-card flex items-center gap-3.5 p-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-2xl opacity-75">
                🔒
              </span>
              <p className="text-[0.78rem] leading-relaxed text-white/65">
                Досягніть 7-денної серії, щоб стати учасником Клубу наполегливих і отримувати
                ексклюзивні винагороди.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between px-5 pb-6 pt-6 text-center">
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="mb-5 flex h-28 w-28 items-center justify-center rounded-3xl border border-purple-400/35 bg-purple-600/20 text-5xl shadow-[0_0_36px_rgba(139,92,246,0.3)]">
              🔥
            </div>
            <h2 className="max-w-xs text-[1.05rem] font-extrabold leading-snug text-white">
              Розпочинайте <span className="text-purple-300">командні серії</span>, аби щодня
              рухатися до своєї мети!
            </h2>
          </div>

          <button type="button" className="tc-btn-primary">
            + Додати друзів
          </button>
        </div>
      )}
    </motion.div>
  );
}
