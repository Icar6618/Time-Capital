import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

type CalendarTab = 'life' | 'year' | 'month' | 'week' | 'day';

interface CalendarEventItem {
  id: string;
  title: string;
  dateKey: string; // YYYY-MM-DD
  startHour: number;
  endHour: number;
  color: string;
}

interface LifeCalendarModalProps {
  onClose: () => void;
}

const MONTH_SHORT_UK = [
  'Січ',
  'Лют',
  'Бер',
  'Квіт',
  'Трав',
  'Черв',
  'Лип',
  'Серп',
  'Вер',
  'Жовт',
  'Лист',
  'Груд'
];

const MONTH_FULL_UK = [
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

const WEEKDAYS_MON_FIRST = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

const WEEKDAYS_SUN_FIRST = ['НД', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];

const EVENT_COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#3b82f6', '#f59e0b'];

function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}.${m}.${y}`;
}

function buildMonthGridMondayFirst(
  year: number,
  month: number
): { date: Date; inMonth: boolean }[] {
  const firstDay = new Date(year, month, 1);
  const leading = (firstDay.getDay() + 6) % 7; // 0 = Monday .. 6 = Sunday
  const gridStart = new Date(year, month, 1 - leading);
  return Array.from({ length: 42 }, (_, idx) => {
    const dt = new Date(gridStart);
    dt.setDate(gridStart.getDate() + idx);
    return { date: dt, inMonth: dt.getMonth() === month };
  });
}

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getWeekNumber(d: Date): number {
  const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function getSundayWeekDates(anchor: Date): Date[] {
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    return dt;
  });
}

function buildMonthGridSundayFirst(year: number, month: number): { date: Date; inMonth: boolean }[] {
  const firstDay = new Date(year, month, 1);
  const leading = firstDay.getDay(); // 0 = Sunday
  const gridStart = new Date(year, month, 1 - leading);
  return Array.from({ length: 42 }, (_, idx) => {
    const dt = new Date(gridStart);
    dt.setDate(gridStart.getDate() + idx);
    return { date: dt, inMonth: dt.getMonth() === month };
  });
}

export function LifeCalendarModal({ onClose }: LifeCalendarModalProps) {
  const [activeTab, setActiveTab] = useState<CalendarTab>('life');

  // Life Weeks Matrix state
  const [birthDate, setBirthDate] = useState('1998-05-14');
  const [targetAge, setTargetAge] = useState(80);
  const [isAgePickerOpen, setIsAgePickerOpen] = useState(false);
  const targetDate = useMemo(() => {
    const [y, m, d] = birthDate.split('-');
    const year = Number(y) + targetAge;
    return `${Number.isFinite(year) ? year : 2078}-${m ?? '05'}-${d ?? '14'}`;
  }, [birthDate, targetAge]);
  const setTargetDate = (iso: string) => {
    const yr = Number(iso.split('-')[0]) - Number(birthDate.split('-')[0]);
    if (Number.isFinite(yr)) setTargetAge(Math.min(90, Math.max(50, yr)));
  };
  const [isChildhoodExpanded, setIsChildhoodExpanded] = useState(false);
  const [isEarlyAdultExpanded, setIsEarlyAdultExpanded] = useState(false);
  const [plannedWeeks, setPlannedWeeks] = useState<Record<number, string>>({});
  const [editingWeekIdx, setEditingWeekIdx] = useState<number | null>(null);
  const [weekPlanDraft, setWeekPlanDraft] = useState('');

  // Standard Calendar (Year / Month / Week / Day) state
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date());
  const [nowTime, setNowTime] = useState<Date>(() => new Date());
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDateKey, setEventDateKey] = useState(() => toDateKey(new Date()));
  const [eventStartHour, setEventStartHour] = useState(10);
  const [eventStartMinute, setEventStartMinute] = useState(0);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [eventColor, setEventColor] = useState(EVENT_COLORS[0]);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  // Custom Liquid Glass Date Picker state
  const [pickerTarget, setPickerTarget] = useState<'birth' | 'target' | 'event' | null>(null);
  const [pickerViewDate, setPickerViewDate] = useState<Date>(() => new Date('1998-05-14'));
  const [isYearMonthMode, setIsYearMonthMode] = useState(false);
  const [yearPageBase, setYearPageBase] = useState(1992);

  const openCustomDatePicker = (kind: 'birth' | 'target' | 'event') => {
    const raw =
      kind === 'birth' ? birthDate : kind === 'target' ? targetDate : eventDateKey;
    const parsed = new Date(`${raw}T12:00:00`);
    const safe = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
    setPickerViewDate(new Date(safe.getFullYear(), safe.getMonth(), 1));
    setYearPageBase(safe.getFullYear() - 5);
    setIsYearMonthMode(false);
    setPickerTarget(kind);
  };

  const applyPickedDate = (iso: string) => {
    if (pickerTarget === 'birth') setBirthDate(iso);
    else if (pickerTarget === 'target') setTargetDate(iso);
    else if (pickerTarget === 'event') setEventDateKey(iso);
    setPickerTarget(null);
  };

  const weekScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTime(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-scroll Week / Day timeline near current hour when switching tabs
  useEffect(() => {
    if ((activeTab === 'week' || activeTab === 'day') && weekScrollRef.current) {
      const targetScroll = Math.max(0, (nowTime.getHours() - 3) * 52);
      weekScrollRef.current.scrollTop = targetScroll;
    }
  }, [activeTab, nowTime]);

  const lifeStats = useMemo(() => {
    const b = new Date(birthDate);
    const t = new Date(targetDate);
    const now = new Date();

    const validBirth = Number.isNaN(b.getTime()) ? new Date('1998-05-14') : b;
    const validTarget =
      Number.isNaN(t.getTime()) || t <= validBirth ? new Date('2042-05-14') : t;

    const totalYears = Math.max(
      18,
      Math.min(105, validTarget.getFullYear() - validBirth.getFullYear())
    );
    const totalWeeks = totalYears * 52;

    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    const rawLived = Math.floor((now.getTime() - validBirth.getTime()) / msPerWeek);
    const livedWeeks = Math.max(0, Math.min(totalWeeks - 1, rawLived));
    const currentWeekIdx = livedWeeks; // 0-based -> #livedWeeks + 1
    const remainingWeeks = Math.max(0, totalWeeks - livedWeeks - 1);

    const livedPct = totalWeeks > 0 ? ((livedWeeks / totalWeeks) * 100).toFixed(1) : '0.0';
    const remainingPct = Math.max(0, 100 - Number(livedPct)).toFixed(1);

    const currentAge = Math.floor(livedWeeks / 52);
    const childhoodWeeks = Math.min(totalWeeks, 16 * 52); // 832
    const activeTotalWeeks = Math.max(0, totalWeeks - childhoodWeeks);
    const potentialMillions = ((activeTotalWeeks * 24 * 7 * 142.8) / 1_000_000).toFixed(1);

    return {
      totalYears,
      totalWeeks,
      livedWeeks,
      currentWeekIdx,
      remainingWeeks,
      livedPct,
      remainingPct,
      currentAge,
      childhoodWeeks,
      activeTotalWeeks,
      potentialMillions
    };
  }, [birthDate, targetDate]);

  // Seed 2 subtle planned weeks ahead of current week if user hasn't set any yet
  const effectivePlannedWeeks = useMemo(() => {
    const seeded: Record<number, string> = {
      [lifeStats.currentWeekIdx + 1]: 'Ключовий спринт проєкту TIME CAPITAL',
      [lifeStats.currentWeekIdx + 4]: 'Підбиття підсумків місяця та цілей'
    };
    return { ...seeded, ...plannedWeeks };
  }, [lifeStats.currentWeekIdx, plannedWeeks]);

  const openWeekPlanner = (globalWeekIdx: number) => {
    if (globalWeekIdx < lifeStats.currentWeekIdx) return;
    setEditingWeekIdx(globalWeekIdx);
    setWeekPlanDraft(effectivePlannedWeeks[globalWeekIdx] ?? '');
  };

  const saveWeekPlan = () => {
    if (editingWeekIdx === null) return;
    const clean = weekPlanDraft.trim();
    setPlannedWeeks((prev) => {
      const next = { ...prev };
      if (!clean) {
        next[editingWeekIdx] = '';
      } else {
        next[editingWeekIdx] = clean;
      }
      return next;
    });
    setEditingWeekIdx(null);
  };

  const openNewEventModal = (dateObj: Date, hour = 10) => {
    setEventDateKey(toDateKey(dateObj));
    setEventStartHour(hour);
    setEventTitle('');
    setIsAddEventOpen(true);
  };

  const handleSaveEvent = () => {
    const clean = eventTitle.trim();
    if (!clean) return;
    setEvents((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        title: clean,
        dateKey: eventDateKey,
        startHour: eventStartHour,
        endHour: Math.min(24, eventStartHour + 1),
        color: eventColor
      }
    ]);
    setEventTitle('');
    setIsAddEventOpen(false);
  };

  const stepCalendarPeriod = (dir: -1 | 1) => {
    setCursorDate((prev) => {
      const next = new Date(prev);
      if (activeTab === 'year') next.setFullYear(prev.getFullYear() + dir);
      else if (activeTab === 'month') next.setMonth(prev.getMonth() + dir);
      else if (activeTab === 'week') next.setDate(prev.getDate() + dir * 7);
      else if (activeTab === 'day') next.setDate(prev.getDate() + dir);
      return next;
    });
  };

  const renderYearWeekGrid = (yearNum: number) => {
    const startWeek = yearNum * 52;
    const livedInThisYear = Math.max(
      0,
      Math.min(52, lifeStats.livedWeeks - startWeek)
    );
    const isCurrentYear = yearNum === lifeStats.currentAge;
    const isFutureYear = startWeek > lifeStats.currentWeekIdx;

    return (
      <div
        key={yearNum}
        className={`rounded-3xl border p-3.5 transition-all ${
          isCurrentYear
            ? 'border-purple-400/80 bg-gradient-to-b from-purple-600/20 to-purple-950/35 shadow-[0_0_28px_rgba(139,92,246,0.28)]'
            : 'border-white/8 bg-white/[0.025]'
        }`}
      >
        <div className="mb-2.5 flex items-baseline justify-between">
          <span
            className={`font-mono font-extrabold ${
              isCurrentYear
                ? 'text-[1.42rem] text-white'
                : isFutureYear
                  ? 'text-[0.86rem] text-white/40'
                  : 'text-[0.88rem] text-purple-200/85'
            }`}
          >
            {yearNum} y.
          </span>
          <span className="font-mono text-[0.68rem] font-semibold text-white/45">
            {isFutureYear
              ? '0/52 (майбутнє)'
              : `${livedInThisYear}/52 прожито`}
          </span>
        </div>

        <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1">
          {Array.from({ length: 52 }, (_, w) => {
            const globalIdx = startWeek + w;
            const isPast = globalIdx < lifeStats.currentWeekIdx;
            const isCurrent = globalIdx === lifeStats.currentWeekIdx;
            const planText = effectivePlannedWeeks[globalIdx];
            const isPlanned = !isPast && !isCurrent && Boolean(planText);

            return (
              <button
                key={w}
                type="button"
                disabled={isPast}
                onClick={() => openWeekPlanner(globalIdx)}
                title={
                  isCurrent
                    ? `Поточний тиждень #${globalIdx + 1}`
                    : planText
                      ? `Тиждень #${globalIdx + 1}: ${planText}`
                      : `Тиждень #${globalIdx + 1}`
                }
                className={`flex aspect-square w-full items-center justify-center rounded-[5px] border text-[0.52rem] font-bold transition-all ${
                  isPast
                    ? 'cursor-default border-purple-500/35 bg-purple-900/30 text-purple-300/75'
                    : isCurrent
                      ? 'cursor-pointer border-purple-200 bg-[#9d6bff] text-white shadow-[0_0_12px_rgba(168,85,247,0.95)]'
                      : isPlanned
                        ? 'cursor-pointer border-emerald-400/80 bg-emerald-500/20 text-emerald-200 shadow-[0_0_8px_rgba(16,185,129,0.28)] hover:scale-110'
                        : 'cursor-pointer border-white/[0.06] bg-white/[0.03] hover:border-purple-400/55 hover:bg-purple-500/20'
                }`}
              >
                {isPast ? (
                  <svg
                    width="8"
                    height="8"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  >
                    <line x1="2.5" y1="2.5" x2="9.5" y2="9.5" />
                    <line x1="9.5" y1="2.5" x2="2.5" y2="9.5" />
                  </svg>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const todayKey = toDateKey(nowTime);
  const selectedKey = toDateKey(cursorDate);
  const selectedDayEvents = events
    .filter((ev) => ev.dateKey === selectedKey)
    .sort((a, b) => a.startHour - b.startHour);

  const earlyAdultStart = 16;
  const visibleMainStart = Math.max(16, lifeStats.currentAge - 2);
  const hasHiddenEarlyAdult = visibleMainStart > earlyAdultStart;

  const currentTimeLabel = `${String(nowTime.getHours()).padStart(2, '0')}:${String(
    nowTime.getMinutes()
  ).padStart(2, '0')}`;
  const currentDayFractionPx =
    nowTime.getHours() * 52 + Math.round((nowTime.getMinutes() / 60) * 52);

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Ambient Purple Glow */}
      <div className="pointer-events-none absolute left-1/2 top-12 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Top Header */}
      {activeTab === 'life' ? (
        <header className="relative z-20 flex shrink-0 items-center justify-between px-4 pb-2 pt-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Назад"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>
            <h1 className="text-[1.2rem] font-extrabold tracking-tight text-white">
              Календар життя
            </h1>
          </div>

          <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 font-mono text-[0.75rem] font-bold text-purple-100">
            {lifeStats.currentAge} років
          </span>
        </header>
      ) : (
        <header className="relative z-20 flex shrink-0 items-center justify-between px-4 pb-2 pt-3.5">
          <div className="flex items-center gap-2.5">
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

            <h1 className="text-[1.42rem] font-extrabold tracking-tight text-white">
              {activeTab === 'year'
                ? `${cursorDate.getFullYear()}`
                : activeTab === 'day'
                  ? `${String(cursorDate.getDate()).padStart(2, '0')} / ${String(
                      cursorDate.getMonth() + 1
                    ).padStart(2, '0')} / ${cursorDate.getFullYear()}`
                  : `${String(cursorDate.getMonth() + 1).padStart(
                      2,
                      '0'
                    )} / ${cursorDate.getFullYear()}`}
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepCalendarPeriod(-1)}
              aria-label="Попередній період"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/80 transition-colors hover:border-purple-400/45 hover:text-white"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => stepCalendarPeriod(1)}
              aria-label="Наступний період"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/80 transition-colors hover:border-purple-400/45 hover:text-white"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => openNewEventModal(cursorDate, nowTime.getHours())}
              aria-label="Додати подію"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-purple-400/45 bg-purple-500/20 text-white transition-colors hover:bg-purple-500/35"
            >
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
            </button>
            <button
              type="button"
              onClick={() => setIsMoreMenuOpen((v) => !v)}
              aria-label="Меню календаря"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/80 transition-colors hover:border-purple-400/45 hover:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5.5" r="1.8" />
                <circle cx="12" cy="12" r="1.8" />
                <circle cx="12" cy="18.5" r="1.8" />
              </svg>
            </button>
          </div>
        </header>
      )}

      {/* Popover menu for ⋮ */}
      <AnimatePresence>
        {isMoreMenuOpen && activeTab !== 'life' && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            className="absolute right-4 top-14 z-30 w-52 rounded-2xl border border-purple-400/35 bg-[#130a26]/95 p-2 shadow-xl backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => {
                setCursorDate(new Date());
                setIsMoreMenuOpen(false);
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[0.78rem] font-bold text-white/90 hover:bg-white/[0.06]"
            >
              <span>📍 Перейти до сьогодні</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('life');
                setIsMoreMenuOpen(false);
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[0.78rem] font-bold text-purple-200 hover:bg-white/[0.06]"
            >
              <span>⏳ Матриця тижнів життя</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      {activeTab === 'life' && (
        <div className="relative z-10 flex-1 space-y-3.5 overflow-y-auto px-4 pb-6 pt-1">
          {/* Quote + CTA Card */}
          <div className="rounded-[26px] border border-purple-400/35 bg-gradient-to-b from-[#2b1256]/85 via-[#1c0b3b]/90 to-[#120726]/95 p-4 shadow-[0_12px_36px_rgba(88,28,135,0.3)]">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-purple-300/40 bg-purple-500/30 text-lg shadow-[0_0_18px_rgba(168,85,247,0.4)]">
                ⏳
              </span>
              <p className="text-[0.8rem] leading-[1.48] text-purple-50/90">
                «Памʼятай про час: минуле вже не повернути, а кожен новий квадрат — це
                безцінна можливість наповнити життя змістом, капіталом та радістю.»
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCursorDate(new Date());
                setActiveTab('week');
              }}
              className="mt-4 w-full cursor-pointer rounded-full border border-purple-300/50 bg-gradient-to-r from-[#9d6bff] via-[#8b5cf6] to-[#7c3aed] py-3 text-[0.84rem] font-extrabold text-white shadow-[0_8px_24px_rgba(139,92,246,0.45)] transition-transform hover:brightness-105 active:scale-[0.99]"
            >
              Планувати сьогоднішній день
            </button>
          </div>

          {/* Birth Date & Target Date Card (Custom Styled Liquid Glass Trigger) */}
          <div className="tc-card grid grid-cols-2 gap-3 p-3.5">
            <div className="space-y-1.5">
              <span className="block text-[0.7rem] font-semibold text-white/55">
                Дата народження
              </span>
              <button
                type="button"
                onClick={() => openCustomDatePicker('birth')}
                className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-white/12 bg-black/50 px-3 transition-all hover:border-purple-400/65 hover:bg-purple-500/10"
              >
                <span className="font-mono text-[0.78rem] font-bold text-white">
                  {formatDisplayDate(birthDate)}
                </span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-purple-300"
                >
                  <rect x="3" y="4" width="18" height="18" rx="3" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[0.7rem] font-semibold text-white/55">
                Орієнтир завершення
              </span>
              <button
                type="button"
                onClick={() => setIsAgePickerOpen(true)}
                className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-white/12 bg-black/50 px-3 transition-all hover:border-purple-400/65 hover:bg-purple-500/10"
              >
                <span className="font-mono text-[0.78rem] font-bold text-white">
                  ~{targetAge} років
                </span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-purple-300"
                >
                  <rect x="3" y="4" width="18" height="18" rx="3" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </button>
            </div>
          </div>

          {/* 3 Summary Cards: Прожито | Поточний | Залишилось */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="tc-card space-y-1 p-3.5">
              <p className="text-[0.68rem] font-semibold text-white/50">Прожито</p>
              <p className="font-mono text-[1.08rem] font-black text-purple-300">
                {lifeStats.livedWeeks.toLocaleString('en-US')}
              </p>
              <p className="font-mono text-[0.68rem] font-semibold text-white/45">
                {lifeStats.livedPct}%
              </p>
            </div>

            <div className="tc-card space-y-1 border-purple-400/30 p-3.5">
              <p className="text-[0.68rem] font-semibold text-white/50">Поточний</p>
              <p className="font-mono text-[1.08rem] font-black text-white">
                #{(lifeStats.currentWeekIdx + 1).toLocaleString('en-US')}
              </p>
              <p className="text-[0.68rem] font-semibold text-purple-300/80">тиждень</p>
            </div>

            <div className="rounded-[24px] border border-rose-500/35 bg-gradient-to-b from-rose-500/10 to-white/[0.02] p-3.5 space-y-1 backdrop-blur-md">
              <p className="text-[0.68rem] font-semibold text-white/50">Залишилось</p>
              <p className="font-mono text-[1.08rem] font-black text-rose-400">
                {lifeStats.remainingWeeks.toLocaleString('en-US')}
              </p>
              <p className="font-mono text-[0.68rem] font-semibold text-rose-300/80">
                {lifeStats.remainingPct}%
              </p>
            </div>
          </div>

          {/* Матриця тижнів Main Card */}
          <div className="tc-card space-y-3.5 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[0.98rem] font-extrabold text-white">Матриця тижнів</h2>
              <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-1 font-mono text-[0.65rem] font-bold text-purple-200">
                1 клітинка = 1 тиждень
              </span>
            </div>

            {/* Interactive Hint */}
            <div className="flex items-center gap-2.5 rounded-2xl border border-purple-400/30 bg-purple-600/15 px-3.5 py-2.5">
              <span className="text-base leading-none">👆</span>
              <p className="text-[0.71rem] font-medium leading-snug text-purple-100/90">
                Натисни на майбутній тиждень у матриці — його можна обрати та заповнити
                завчасно або частково.
              </p>
            </div>

            {/* Collapsible Роки 0–15 */}
            <div className="rounded-2xl border border-white/10 bg-black/35">
              <button
                type="button"
                onClick={() => setIsChildhoodExpanded((v) => !v)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 p-3.5 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">🎓</span>
                  <div>
                    <p className="text-[0.84rem] font-extrabold text-white">Роки 0–15</p>
                    <p className="text-[0.68rem] text-white/50">
                      Прожите дитинство та навчання • {lifeStats.childhoodWeeks} тижнів
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 text-[0.65rem] font-bold text-purple-200">
                    Пройдено
                  </span>
                  <span
                    className={`text-xs text-white/50 transition-transform ${
                      isChildhoodExpanded ? 'rotate-180' : ''
                    }`}
                  >
                    ⌄
                  </span>
                </div>
              </button>

              {isChildhoodExpanded && (
                <div className="space-y-2.5 border-t border-white/8 p-3">
                  {Array.from({ length: 16 }, (_, y) => renderYearWeekGrid(y))}
                </div>
              )}
            </div>

            {/* Активний життєвий капітал */}
            <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[0.9rem] font-extrabold leading-tight text-white">
                  Активний життєвий капітал
                </h3>
                <span className="shrink-0 rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[0.66rem] font-bold text-purple-200">
                  16 — {lifeStats.totalYears} роки
                </span>
              </div>

              <div className="border-t border-white/8 pt-2.5">
                <p className="text-[0.68rem] text-white/50">Доступні тижні</p>
                <p className="mt-0.5 font-mono text-[0.92rem] font-extrabold text-white">
                  {lifeStats.activeTotalWeeks.toLocaleString('en-US')} тижнів
                </p>
              </div>
            </div>

            {/* Річні сітки Header */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-base">📋</span>
                  <h3 className="text-[0.95rem] font-extrabold text-white">Річні сітки</h3>
                </div>
                <span className="rounded-2xl border border-purple-400/30 bg-purple-500/10 px-3 py-1 text-center font-mono text-[0.64rem] font-bold leading-tight text-purple-200">
                  13 × 4 = 52
                  <br />
                  тижні / рік
                </span>
              </div>

              {/* Horizon Markers */}
              <div className="flex items-center justify-between px-1 font-mono text-[0.74rem] font-extrabold">
                <span className="text-white/75">16 р.</span>
                <span className="text-amber-300">{lifeStats.currentAge} років</span>
                <span className="text-rose-400">{lifeStats.totalYears} р.</span>
              </div>

              {/* Optional Expand for Years 16..(currentAge-3) */}
              {hasHiddenEarlyAdult && (
                <button
                  type="button"
                  onClick={() => setIsEarlyAdultExpanded((v) => !v)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[0.74rem] font-bold text-purple-200/85 hover:border-purple-400/40"
                >
                  <span>
                    Роки {earlyAdultStart}–{visibleMainStart - 1} (пройдено)
                  </span>
                  <span>{isEarlyAdultExpanded ? 'Сховати ▲' : 'Показати ▼'}</span>
                </button>
              )}

              <div className="space-y-3">
                {hasHiddenEarlyAdult &&
                  isEarlyAdultExpanded &&
                  Array.from(
                    { length: visibleMainStart - earlyAdultStart },
                    (_, i) => renderYearWeekGrid(earlyAdultStart + i)
                  )}

                {Array.from(
                  { length: Math.max(1, lifeStats.totalYears - visibleMainStart + 1) },
                  (_, i) => renderYearWeekGrid(visibleMainStart + i)
                )}
              </div>

              {/* Matrix Legend */}
              <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3.5 text-[0.7rem]">
                <div className="flex items-center gap-2 text-white/60">
                  <span className="flex h-4 w-4 items-center justify-center rounded-[4px] border border-purple-500/40 bg-purple-900/35 text-purple-300">
                    <svg
                      width="8"
                      height="8"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    >
                      <line x1="2.5" y1="2.5" x2="9.5" y2="9.5" />
                      <line x1="9.5" y1="2.5" x2="2.5" y2="9.5" />
                    </svg>
                  </span>
                  <span>Прожитий тиждень</span>
                </div>
                <div className="flex items-center gap-2 text-white/80">
                  <span className="h-4 w-4 rounded-[4px] border border-purple-200 bg-[#9d6bff] shadow-[0_0_8px_rgba(168,85,247,0.85)]" />
                  <span>Поточний [ЗАРАЗ]</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-300">
                  <span className="h-4 w-4 rounded-[4px] border border-emerald-400/80 bg-emerald-500/20" />
                  <span>Запланований</span>
                </div>
                <div className="flex items-center gap-2 text-white/55">
                  <span className="h-4 w-4 rounded-[4px] border border-white/10 bg-white/[0.04]" />
                  <span>Майбутній тиждень</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* YEAR VIEW (Рік — 12 months grid) */}
      {activeTab === 'year' && (
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-6 pt-2">
          <div className="grid grid-cols-3 gap-x-3 gap-y-5">
            {MONTH_SHORT_UK.map((mName, mIdx) => {
              const year = cursorDate.getFullYear();
              const isCurrentMonth =
                year === nowTime.getFullYear() && mIdx === nowTime.getMonth();
              const cells = buildMonthGridSundayFirst(year, mIdx);

              return (
                <button
                  key={mName}
                  type="button"
                  onClick={() => {
                    setCursorDate(new Date(year, mIdx, 1));
                    setActiveTab('month');
                  }}
                  className="cursor-pointer rounded-2xl border border-transparent p-1.5 text-left transition-colors hover:border-purple-400/35 hover:bg-white/[0.03]"
                >
                  <h3
                    className={`mb-1.5 text-[0.95rem] font-extrabold ${
                      isCurrentMonth ? 'text-purple-300' : 'text-white'
                    }`}
                  >
                    {mName}
                  </h3>

                  <div className="mb-1 grid grid-cols-7 text-center font-mono text-[0.5rem] font-bold text-white/35">
                    <span>7</span>
                    <span>1</span>
                    <span>2</span>
                    <span>3</span>
                    <span>4</span>
                    <span>5</span>
                    <span>6</span>
                  </div>

                  <div className="grid grid-cols-7 gap-y-0.5 text-center font-mono text-[0.56rem]">
                    {cells.map((c, idx) => {
                      if (!c.inMonth) return <span key={idx} />;
                      const k = toDateKey(c.date);
                      const isToday = k === todayKey;
                      const isWeekend = c.date.getDay() === 0 || c.date.getDay() === 6;

                      return (
                        <span
                          key={idx}
                          className={`mx-auto flex h-3.5 w-3.5 items-center justify-center rounded-[4px] font-bold ${
                            isToday
                              ? 'bg-purple-500 text-white shadow-[0_0_8px_rgba(168,85,247,0.9)]'
                              : isWeekend
                                ? 'text-purple-300/85'
                                : 'text-white/80'
                          }`}
                        >
                          {c.date.getDate()}
                        </span>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MONTH VIEW (Місяць) */}
      {activeTab === 'month' && (
        <div className="relative z-10 flex flex-1 min-h-0 flex-col overflow-y-auto px-4 pb-6 pt-2">
          <div className="grid grid-cols-7 pb-2 text-center text-[0.68rem] font-bold text-white/55">
            {WEEKDAYS_SUN_FIRST.map((wd) => (
              <span key={wd}>{wd}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-2 text-center">
            {buildMonthGridSundayFirst(
              cursorDate.getFullYear(),
              cursorDate.getMonth()
            ).map((cell, idx) => {
              const key = toDateKey(cell.date);
              const isSelected = key === selectedKey;
              const isToday = key === todayKey;
              const isWeekend = cell.date.getDay() === 0 || cell.date.getDay() === 6;
              const hasEvents = events.some((ev) => ev.dateKey === key);

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCursorDate(new Date(cell.date))}
                  className="flex flex-col items-center justify-center py-0.5 cursor-pointer"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-[0.95rem] font-extrabold transition-all ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#a855f7] to-[#7c3aed] text-white shadow-[0_4px_16px_rgba(139,92,246,0.6)]'
                        : isToday
                          ? 'border border-purple-400/65 bg-purple-500/15 text-purple-200'
                          : !cell.inMonth
                            ? 'text-white/20'
                            : isWeekend
                              ? 'text-purple-300'
                              : 'text-white/90 hover:bg-white/[0.06]'
                    }`}
                  >
                    {cell.date.getDate()}
                  </span>
                  <span
                    className={`mt-1 h-1 w-1 rounded-full ${
                      hasEvents ? 'bg-amber-300' : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Handle Divider */}
          <div className="mx-auto my-3 h-1 w-9 shrink-0 rounded-full bg-white/15" />

          {/* Selected Day Events */}
          <div className="flex flex-1 flex-col justify-center">
            {selectedDayEvents.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-[0.82rem] font-semibold text-white/40">
                  На обраний день подій немає
                </p>
                <button
                  type="button"
                  onClick={() => openNewEventModal(cursorDate, 10)}
                  className="mt-3 cursor-pointer rounded-full border border-purple-400/35 bg-purple-500/15 px-4 py-1.5 text-[0.74rem] font-bold text-purple-200 hover:bg-purple-500/25"
                >
                  + Додати подію
                </button>
              </div>
            ) : (
              <div className="space-y-2 pt-1">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="tc-card flex items-center justify-between gap-3 p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        style={{ backgroundColor: ev.color }}
                        className="h-8 w-1.5 rounded-full"
                      />
                      <div>
                        <p className="text-[0.88rem] font-extrabold text-white">{ev.title}</p>
                        <p className="font-mono text-[0.7rem] text-white/50">
                          {String(ev.startHour).padStart(2, '0')}:00 —{' '}
                          {String(ev.endHour).padStart(2, '0')}:00
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEvents((prev) => prev.filter((item) => item.id !== ev.id))
                      }
                      className="cursor-pointer text-xs text-white/35 hover:text-rose-400"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* WEEK VIEW (Тиждень — 7 columns + 24h grid + live time line) */}
      {activeTab === 'week' && (
        <div className="relative z-10 flex flex-1 min-h-0 flex-col">
          {/* Week Strip Header */}
          {(() => {
            const weekDates = getSundayWeekDates(cursorDate);
            const weekNum = getWeekNumber(cursorDate);
            return (
              <>
                <div className="grid shrink-0 grid-cols-[44px_repeat(7,1fr)] items-center border-b border-white/10 px-2 pb-2.5 pt-1 text-center">
                  <span className="font-mono text-[0.68rem] font-bold text-white/35">
                    {weekNum}
                  </span>
                  {weekDates.map((dt, i) => {
                    const k = toDateKey(dt);
                    const isSelected = k === selectedKey;
                    const isWeekend = i === 0 || i === 6;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setCursorDate(new Date(dt))}
                        className="flex cursor-pointer flex-col items-center gap-1"
                      >
                        <span className="text-[0.62rem] font-bold text-white/50">
                          {WEEKDAYS_SUN_FIRST[i]}
                        </span>
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl text-[0.9rem] font-extrabold transition-all ${
                            isSelected
                              ? 'bg-gradient-to-b from-[#a855f7] to-[#7c3aed] text-white shadow-[0_4px_14px_rgba(139,92,246,0.6)]'
                              : isWeekend
                                ? 'text-purple-300'
                                : 'text-white/90 hover:bg-white/[0.06]'
                          }`}
                        >
                          {dt.getDate()}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 24h Hourly Grid */}
                <div ref={weekScrollRef} className="relative flex-1 overflow-y-auto">
                  <div className="relative min-h-[1248px]">
                    {Array.from({ length: 24 }, (_, hour) => (
                      <div
                        key={hour}
                        className="grid h-[52px] grid-cols-[44px_repeat(7,1fr)] border-b border-white/[0.06]"
                      >
                        <div className="pr-1.5 pt-1 text-right font-mono text-[0.6rem] text-white/35">
                          {String(hour).padStart(2, '0')}:00
                        </div>
                        {weekDates.map((dt) => {
                          const k = toDateKey(dt);
                          const slotEvents = events.filter(
                            (ev) => ev.dateKey === k && ev.startHour === hour
                          );
                          return (
                            <div
                              key={k}
                              onClick={() => {
                                setCursorDate(new Date(dt));
                                openNewEventModal(dt, hour);
                              }}
                              className="relative cursor-pointer border-l border-white/[0.06] p-0.5 transition-colors hover:bg-purple-500/10"
                            >
                              {slotEvents.map((ev) => (
                                <div
                                  key={ev.id}
                                  onClick={(e) => e.stopPropagation()}
                                  style={{ backgroundColor: `${ev.color}40`, borderColor: ev.color }}
                                  className="truncate rounded border px-1 py-0.5 text-[0.56rem] font-bold text-white"
                                >
                                  {ev.title}
                                </div>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    ))}

                    {/* Live Current Time Badge + Indicator Line */}
                    <div
                      style={{ top: `${currentDayFractionPx}px` }}
                      className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                    >
                      <span className="ml-1 rounded-md bg-gradient-to-r from-rose-500 to-purple-600 px-1.5 py-0.5 font-mono text-[0.58rem] font-extrabold text-white shadow-[0_0_10px_rgba(244,63,94,0.65)]">
                        {currentTimeLabel}
                      </span>
                      <div className="h-[1.5px] flex-1 bg-gradient-to-r from-rose-500/80 via-purple-400/70 to-rose-500/80" />
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* DAY VIEW (День — Single day detailed hourly timeline) */}
      {activeTab === 'day' && (
        <div className="relative z-10 flex flex-1 min-h-0 flex-col">
          {/* Quick Week Switcher */}
          <div className="grid shrink-0 grid-cols-7 border-b border-white/10 px-3 pb-2.5 pt-1 text-center">
            {getSundayWeekDates(cursorDate).map((dt, i) => {
              const k = toDateKey(dt);
              const isSelected = k === selectedKey;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCursorDate(new Date(dt))}
                  className="flex cursor-pointer flex-col items-center gap-1"
                >
                  <span className="text-[0.62rem] font-bold text-white/50">
                    {WEEKDAYS_SUN_FIRST[i]}
                  </span>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-[0.9rem] font-extrabold transition-all ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#a855f7] to-[#7c3aed] text-white shadow-[0_4px_14px_rgba(139,92,246,0.6)]'
                        : 'text-white/80 hover:bg-white/[0.06]'
                    }`}
                  >
                    {dt.getDate()}
                  </span>
                </button>
              );
            })}
          </div>

          <div ref={weekScrollRef} className="relative flex-1 overflow-y-auto px-3">
            <div className="relative min-h-[1248px]">
              {Array.from({ length: 24 }, (_, hour) => {
                const slotEvents = selectedDayEvents.filter((ev) => ev.startHour === hour);
                return (
                  <div
                    key={hour}
                    onClick={() => openNewEventModal(cursorDate, hour)}
                    className="grid h-[52px] cursor-pointer grid-cols-[50px_1fr] border-b border-white/[0.06] transition-colors hover:bg-purple-500/10"
                  >
                    <div className="pr-2 pt-1.5 text-right font-mono text-[0.65rem] text-white/40">
                      {String(hour).padStart(2, '0')}:00
                    </div>
                    <div className="flex items-center gap-2 border-l border-white/[0.06] px-2.5">
                      {slotEvents.map((ev) => (
                        <div
                          key={ev.id}
                          onClick={(e) => e.stopPropagation()}
                          style={{ backgroundColor: `${ev.color}33`, borderColor: `${ev.color}99` }}
                          className="flex flex-1 items-center justify-between rounded-xl border px-3 py-1.5"
                        >
                          <span className="text-[0.8rem] font-bold text-white">{ev.title}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEvents((prev) => prev.filter((item) => item.id !== ev.id))
                            }
                            className="cursor-pointer text-xs text-white/50 hover:text-rose-300"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {selectedKey === todayKey && (
                <div
                  style={{ top: `${currentDayFractionPx}px` }}
                  className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                >
                  <span className="rounded-md bg-gradient-to-r from-rose-500 to-purple-600 px-1.5 py-0.5 font-mono text-[0.6rem] font-extrabold text-white shadow-md">
                    {currentTimeLabel}
                  </span>
                  <div className="h-[1.5px] flex-1 bg-rose-500/80" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Mode Switcher: Життя | Рік | Місяць | Тиждень | День */}
      <footer className="relative z-20 grid shrink-0 grid-cols-5 border-t border-white/10 bg-[#0c061b]/95 px-2 py-2 backdrop-blur-xl">
        {(
          [
            { id: 'life', label: 'Життя' },
            { id: 'year', label: 'Рік' },
            { id: 'month', label: 'Місяць' },
            { id: 'week', label: 'Тиждень' },
            { id: 'day', label: 'День' }
          ] as { id: CalendarTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex cursor-pointer flex-col items-center gap-1 py-0.5 transition-colors ${
                active ? 'text-purple-300' : 'text-white/40 hover:text-white/75'
              }`}
            >
              {tab.id === 'life' && (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
              )}
              {tab.id === 'year' && (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="17" rx="3" />
                  <circle cx="8" cy="10" r="1" fill="currentColor" />
                  <circle cx="12" cy="10" r="1" fill="currentColor" />
                  <circle cx="16" cy="10" r="1" fill="currentColor" />
                  <circle cx="8" cy="15" r="1" fill="currentColor" />
                  <circle cx="12" cy="15" r="1" fill="currentColor" />
                  <circle cx="16" cy="15" r="1" fill="currentColor" />
                </svg>
              )}
              {tab.id === 'month' && (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="17" rx="3" />
                  <line x1="7" y1="10" x2="17" y2="10" />
                  <line x1="7" y1="15" x2="14" y2="15" />
                </svg>
              )}
              {tab.id === 'week' && (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="17" rx="3" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              )}
              {tab.id === 'day' && (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="17" rx="3" />
                  <text
                    x="12"
                    y="16"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="bold"
                    fill="currentColor"
                    stroke="none"
                  >
                    {nowTime.getDate()}
                  </text>
                </svg>
              )}
              <span className="text-[0.65rem] font-bold">{tab.label}</span>
            </button>
          );
        })}
      </footer>

      {/* Week Goal Planner Modal (on tapping a future week square in Матриця тижнів) */}
      <AnimatePresence>
        {editingWeekIdx !== null && (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setEditingWeekIdx(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-sm space-y-4 p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-emerald-300">
                    Планування тижня життя
                  </p>
                  <h3 className="text-[1.05rem] font-extrabold text-white">
                    Тиждень #{editingWeekIdx + 1} ({Math.floor(editingWeekIdx / 52)} р.)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingWeekIdx(null)}
                  className="cursor-pointer text-sm text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <textarea
                rows={3}
                autoFocus
                value={weekPlanDraft}
                onChange={(e) => setWeekPlanDraft(e.target.value)}
                placeholder="Яка головна ціль або подія запланована на цей тиждень?"
                className="w-full resize-none rounded-2xl border border-white/12 bg-black/50 p-3.5 text-[0.85rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setWeekPlanDraft('');
                    if (editingWeekIdx !== null) {
                      setPlannedWeeks((prev) => ({ ...prev, [editingWeekIdx]: '' }));
                    }
                    setEditingWeekIdx(null);
                  }}
                  className="tc-btn-secondary flex-1 !px-2 !tracking-normal py-2.5 text-[0.75rem]"
                >
                  Очистити
                </button>
                <button
                  type="button"
                  onClick={saveWeekPlan}
                  className="tc-btn-primary flex-1 !px-2 !tracking-normal py-2.5 text-[0.75rem]"
                >
                  Зберегти
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Calendar Event Modal (+ button in Рік / Місяць / Тиждень / День) */}
      <AnimatePresence>
        {isAddEventOpen && (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setIsAddEventOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-sm space-y-3.5 p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[1.02rem] font-extrabold text-white">Нова подія</h3>
                <button
                  type="button"
                  onClick={() => setIsAddEventOpen(false)}
                  className="cursor-pointer text-sm text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="tc-field h-11">
                <input
                  type="text"
                  autoFocus
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEvent();
                  }}
                  placeholder="Назва події або фокусу..."
                  className="w-full bg-transparent text-[0.86rem] text-white placeholder:text-white/35 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <span className="text-[0.68rem] font-semibold text-white/55">Дата</span>
                  <button
                    type="button"
                    onClick={() => openCustomDatePicker('event')}
                    className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-white/12 bg-black/50 px-3 transition-colors hover:border-purple-400/60"
                  >
                    <span className="font-mono text-[0.78rem] font-bold text-white">
                      {formatDisplayDate(eventDateKey)}
                    </span>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-purple-300"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="3" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-1">
                  <span className="text-[0.68rem] font-semibold text-white/55">Початок</span>
                  <button
                    type="button"
                    onClick={() => setIsTimePickerOpen(true)}
                    className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-white/12 bg-black/50 px-3 transition-colors hover:border-purple-400/60"
                  >
                    <span className="font-mono text-[0.82rem] font-bold text-white">
                      {String(eventStartHour).padStart(2, '0')}:
                      {String(eventStartMinute).padStart(2, '0')}
                    </span>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-purple-300"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <polyline points="12 7 12 12 15 14" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[0.68rem] font-semibold text-white/55">Колір події:</span>
                <div className="flex items-center gap-2">
                  {EVENT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setEventColor(c)}
                      style={{ backgroundColor: c }}
                      className={`h-6 w-6 cursor-pointer rounded-full transition-transform ${
                        eventColor === c ? 'scale-115 ring-2 ring-white' : 'opacity-75'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveEvent}
                className="tc-btn-primary py-2.5 text-[0.76rem]"
              >
                Додати до календаря
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom TIME CAPITAL 3.0 Purple Liquid Glass Time Picker (Години | Хвилини) */}
      <AnimatePresence>
        {isTimePickerOpen && (
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setIsTimePickerOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 10 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[310px] space-y-3.5 rounded-[28px] border border-purple-400/40 bg-gradient-to-b from-[#1d0e3d]/98 via-[#120828]/98 to-[#0a0517]/98 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.85),0_0_42px_rgba(139,92,246,0.32)] backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-[0.64rem] font-extrabold uppercase tracking-widest text-purple-300/80">
                  Вибір часу
                </span>
                <span className="font-mono text-[1.15rem] font-black text-white">
                  {String(eventStartHour).padStart(2, '0')}:
                  {String(eventStartMinute).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setIsTimePickerOpen(false)}
                  className="cursor-pointer text-xs text-white/45 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* Quick Time Presets */}
              <div className="grid grid-cols-5 gap-1.5">
                {[9, 12, 15, 18, 21].map((presetH) => (
                  <button
                    key={presetH}
                    type="button"
                    onClick={() => {
                      setEventStartHour(presetH);
                      setEventStartMinute(0);
                    }}
                    className={`cursor-pointer rounded-xl border py-1 font-mono text-[0.7rem] font-bold transition-all ${
                      eventStartHour === presetH && eventStartMinute === 0
                        ? 'border-purple-300/75 bg-purple-500/35 text-white'
                        : 'border-white/10 bg-white/[0.04] text-white/65 hover:border-purple-400/45 hover:text-white'
                    }`}
                  >
                    {String(presetH).padStart(2, '0')}:00
                  </button>
                ))}
              </div>

              {/* 2-Column Hours | Minutes Selector */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1.5">
                  <p className="text-center text-[0.65rem] font-extrabold uppercase tracking-wider text-purple-200/65">
                    Години
                  </p>
                  <div className="grid max-h-44 grid-cols-3 gap-1 overflow-y-auto pr-1">
                    {Array.from({ length: 24 }, (_, h) => {
                      const active = eventStartHour === h;
                      return (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setEventStartHour(h)}
                          className={`cursor-pointer rounded-xl border py-1.5 font-mono text-[0.76rem] font-bold transition-all ${
                            active
                              ? 'border-purple-300/80 bg-gradient-to-b from-[#a855f7] to-[#6d28d9] text-white shadow-[0_0_12px_rgba(168,85,247,0.65)]'
                              : 'border-white/8 bg-white/[0.03] text-white/70 hover:border-purple-400/45 hover:text-white'
                          }`}
                        >
                          {String(h).padStart(2, '0')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-center text-[0.65rem] font-extrabold uppercase tracking-wider text-purple-200/65">
                    Хвилини
                  </p>
                  <div className="grid max-h-44 grid-cols-2 gap-1 overflow-y-auto pr-1">
                    {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => {
                      const active = eventStartMinute === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setEventStartMinute(m)}
                          className={`cursor-pointer rounded-xl border py-1.5 font-mono text-[0.76rem] font-bold transition-all ${
                            active
                              ? 'border-purple-300/80 bg-gradient-to-b from-[#a855f7] to-[#6d28d9] text-white shadow-[0_0_12px_rgba(168,85,247,0.65)]'
                              : 'border-white/8 bg-white/[0.03] text-white/70 hover:border-purple-400/45 hover:text-white'
                          }`}
                        >
                          {String(m).padStart(2, '0')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsTimePickerOpen(false)}
                className="tc-btn-primary py-2.5 text-[0.76rem]"
              >
                Готово
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Target Age Picker (50–90 years) */}
      <AnimatePresence>
        {isAgePickerOpen && (
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setIsAgePickerOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] space-y-4 rounded-[28px] border border-purple-400/40 bg-gradient-to-b from-[#1d0e3d]/98 via-[#120828]/98 to-[#0a0517]/98 p-5 shadow-[0_24px_64px_rgba(0,0,0,0.85),0_0_42px_rgba(139,92,246,0.32)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[0.64rem] font-extrabold uppercase tracking-widest text-purple-300/80">
                  Орієнтир завершення
                </span>
                <button
                  type="button"
                  onClick={() => setIsAgePickerOpen(false)}
                  className="cursor-pointer text-xs text-white/45 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="text-center">
                <p className="font-mono text-[2.6rem] font-black leading-none text-white drop-shadow-[0_0_18px_rgba(168,85,247,0.6)]">
                  ~{targetAge}
                </p>
                <p className="mt-1 text-[0.78rem] font-semibold text-purple-200/75">
                  років • до {formatDisplayDate(targetDate).slice(-4)} р.
                </p>
              </div>

              <input
                type="range"
                min={50}
                max={90}
                step={1}
                value={targetAge}
                onChange={(e) => setTargetAge(Number(e.target.value))}
                className="w-full cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between font-mono text-[0.66rem] font-bold text-white/40">
                <span>50</span>
                <span>90</span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {[50, 60, 70, 80, 90].map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setTargetAge(age)}
                    className={`cursor-pointer rounded-xl border py-1.5 font-mono text-[0.8rem] font-bold transition-all ${
                      targetAge === age
                        ? 'border-purple-300/75 bg-gradient-to-b from-[#a855f7] to-[#6d28d9] text-white shadow-[0_0_12px_rgba(168,85,247,0.6)]'
                        : 'border-white/10 bg-white/[0.04] text-white/70 hover:border-purple-400/45 hover:text-white'
                    }`}
                  >
                    {age}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsAgePickerOpen(false)}
                className="tc-btn-primary py-2.5 text-[0.76rem]"
              >
                Готово
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom TIME CAPITAL 3.0 Purple Liquid Glass Date Picker */}
      <AnimatePresence>
        {pickerTarget !== null &&
          (() => {
            const activeIso =
              pickerTarget === 'birth'
                ? birthDate
                : pickerTarget === 'target'
                  ? targetDate
                  : eventDateKey;
            const viewYear = pickerViewDate.getFullYear();
            const viewMonth = pickerViewDate.getMonth();
            const monthCells = buildMonthGridMondayFirst(viewYear, viewMonth);

            return (
              <div
                className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
                onClick={() => setPickerTarget(null)}
              >
                <motion.div
                  initial={{ scale: 0.92, opacity: 0, y: 10 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.92, opacity: 0, y: 10 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[320px] rounded-[28px] border border-purple-400/40 bg-gradient-to-b from-[#1d0e3d]/98 via-[#120828]/98 to-[#0a0517]/98 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.85),0_0_42px_rgba(139,92,246,0.32)] backdrop-blur-2xl"
                >
                  {/* Eyebrow */}
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[0.64rem] font-extrabold uppercase tracking-widest text-purple-300/80">
                      {pickerTarget === 'birth'
                        ? 'Дата народження'
                        : pickerTarget === 'target'
                          ? 'Орієнтир завершення'
                          : 'Дата події'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPickerTarget(null)}
                      className="cursor-pointer text-xs text-white/45 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Header: Month Year Dropdown Toggle + Prev/Next */}
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setIsYearMonthMode((v) => !v)}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-3 py-1.5 text-[0.86rem] font-extrabold text-white transition-colors hover:border-purple-300/65 hover:bg-purple-500/25"
                    >
                      <span>
                        {MONTH_FULL_UK[viewMonth]} {viewYear} р.
                      </span>
                      <span
                        className={`text-[0.65rem] text-purple-200 transition-transform ${
                          isYearMonthMode ? 'rotate-180' : ''
                        }`}
                      >
                        ▾
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (isYearMonthMode) {
                            setYearPageBase((p) => p - 12);
                          } else {
                            setPickerViewDate(new Date(viewYear, viewMonth - 1, 1));
                          }
                        }}
                        aria-label="Назад"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-purple-200 transition-colors hover:border-purple-400/55 hover:bg-purple-500/20 hover:text-white"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (isYearMonthMode) {
                            setYearPageBase((p) => p + 12);
                          } else {
                            setPickerViewDate(new Date(viewYear, viewMonth + 1, 1));
                          }
                        }}
                        aria-label="Вперед"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-purple-200 transition-colors hover:border-purple-400/55 hover:bg-purple-500/20 hover:text-white"
                      >
                        ↓
                      </button>
                    </div>
                  </div>

                  {isYearMonthMode ? (
                    /* Fast Year + Month Selector */
                    <div className="space-y-3 py-1">
                      <div className="grid grid-cols-4 gap-1.5">
                        {Array.from({ length: 12 }, (_, idx) => {
                          const yr = yearPageBase + idx;
                          const isCurrentYr = yr === viewYear;
                          return (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => {
                                setPickerViewDate(new Date(yr, viewMonth, 1));
                              }}
                              className={`cursor-pointer rounded-xl border py-1.5 font-mono text-[0.76rem] font-bold transition-all ${
                                isCurrentYr
                                  ? 'border-purple-300/75 bg-gradient-to-b from-[#a855f7] to-[#6d28d9] text-white shadow-[0_0_12px_rgba(168,85,247,0.6)]'
                                  : 'border-white/10 bg-white/[0.04] text-white/75 hover:border-purple-400/45 hover:text-white'
                              }`}
                            >
                              {yr}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 border-t border-white/10 pt-2.5">
                        {MONTH_SHORT_UK.map((mLabel, mIdx) => {
                          const isCurrentMo = mIdx === viewMonth;
                          return (
                            <button
                              key={mLabel}
                              type="button"
                              onClick={() => {
                                setPickerViewDate(new Date(viewYear, mIdx, 1));
                                setIsYearMonthMode(false);
                              }}
                              className={`cursor-pointer rounded-xl border py-1.5 text-[0.74rem] font-bold transition-all ${
                                isCurrentMo
                                  ? 'border-purple-300/75 bg-purple-500/35 text-white'
                                  : 'border-white/10 bg-white/[0.04] text-white/70 hover:border-purple-400/45 hover:text-white'
                              }`}
                            >
                              {mLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* Days Grid (Monday-First) */
                    <>
                      <div className="mb-1.5 grid grid-cols-7 text-center text-[0.7rem] font-bold text-purple-200/55">
                        {WEEKDAYS_MON_FIRST.map((wd) => (
                          <span key={wd}>{wd}</span>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-y-1 text-center">
                        {monthCells.map((cell, idx) => {
                          const iso = toDateKey(cell.date);
                          const isSelected = iso === activeIso;
                          const isToday = iso === todayKey;
                          const dayOfWeek = cell.date.getDay();
                          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => applyPickedDate(iso)}
                              className={`mx-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl font-mono text-[0.82rem] font-bold transition-all ${
                                isSelected
                                  ? 'border border-purple-200/80 bg-gradient-to-b from-[#a855f7] to-[#6d28d9] text-white shadow-[0_0_16px_rgba(168,85,247,0.8)] scale-105'
                                  : isToday
                                    ? 'border border-amber-300/60 bg-amber-400/15 text-amber-200'
                                    : !cell.inMonth
                                      ? 'text-white/22 hover:bg-white/[0.05] hover:text-white/55'
                                      : isWeekend
                                        ? 'text-purple-300 hover:bg-purple-500/20 hover:text-white'
                                        : 'text-white/90 hover:bg-purple-500/20 hover:text-white'
                              }`}
                            >
                              {cell.date.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {/* Footer Actions */}
                  <div className="mt-3.5 flex items-center justify-between border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (pickerTarget === 'birth') applyPickedDate('1998-05-14');
                        else if (pickerTarget === 'target') applyPickedDate('2042-05-14');
                        else applyPickedDate(todayKey);
                      }}
                      className="cursor-pointer rounded-full px-3 py-1 text-[0.75rem] font-bold text-purple-300/75 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      Скинути
                    </button>

                    <button
                      type="button"
                      onClick={() => applyPickedDate(todayKey)}
                      className="cursor-pointer rounded-full border border-purple-400/45 bg-purple-500/20 px-3.5 py-1 text-[0.75rem] font-extrabold text-purple-100 transition-colors hover:bg-purple-500/35 hover:text-white"
                    >
                      Сьогодні
                    </button>
                  </div>
                </motion.div>
              </div>
            );
          })()}
      </AnimatePresence>
    </motion.div>
  );
}
