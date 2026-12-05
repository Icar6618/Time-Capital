import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface ClockDatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
  lang: AppLanguage;
  label?: string;
  placeholder?: string;
  minYear?: number;
  maxYear?: number;
  defaultYear?: number;
}

const MONTHS_UK = ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const ITEM_HEIGHT = 38;
const VISIBLE_ROWS = 3; // 1 above + 1 centered + 1 below

function getDaysInMonth(year: number, month1Based: number): number {
  return new Date(year, month1Based, 0).getDate();
}

function parseIsoParts(
  value: string,
  fallbackYear: number
): { year: number; month: number; day: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value || '').trim());
  if (m) {
    const year = Number(m[1]);
    const month = Math.min(12, Math.max(1, Number(m[2])));
    const maxDay = getDaysInMonth(year, month);
    const day = Math.min(maxDay, Math.max(1, Number(m[3])));
    return { year, month, day };
  }
  return { year: fallbackYear, month: 2, day: 2 };
}

export function formatDateDot(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || '').trim());
  if (!m) return '';
  return `${m[3]}.${m[2]}.${m[1]}`;
}

export function computeAgeFromBirthIso(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || '').trim());
  if (!m) return null;
  const by = Number(m[1]);
  const bm = Number(m[2]);
  const bd = Number(m[3]);
  const now = new Date();
  let age = now.getFullYear() - by;
  const curMonth = now.getMonth() + 1;
  if (curMonth < bm || (curMonth === bm && now.getDate() < bd)) {
    age -= 1;
  }
  return Math.max(0, age);
}

interface WheelOption<T extends number> {
  value: T;
  label: string;
}

interface WheelColumnProps<T extends number> {
  title: string;
  options: WheelOption<T>[];
  selectedValue: T;
  onSelect: (val: T) => void;
  isOpen: boolean;
  mono?: boolean;
}

function WheelColumn<T extends number>({
  title,
  options,
  selectedValue,
  onSelect,
  isOpen,
  mono = true
}: WheelColumnProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollEndTimerRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef(false);

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === selectedValue)
  );

  // Align scroll position cleanly when modal opens or selectedValue changes externally (e.g. dial tap)
  useEffect(() => {
    if (!isOpen) return;
    const el = listRef.current;
    if (!el) return;
    const targetTop = selectedIndex * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - targetTop) <= 1) return;

    isProgrammaticScrollRef.current = true;
    el.scrollTo({ top: targetTop, behavior: 'auto' });
    const t = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 80);
    return () => window.clearTimeout(t);
  }, [isOpen, selectedIndex]);

  useEffect(() => {
    return () => {
      if (scrollEndTimerRef.current) {
        window.clearTimeout(scrollEndTimerRef.current);
      }
    };
  }, []);

  const handleScroll = () => {
    if (isProgrammaticScrollRef.current) return;
    const el = listRef.current;
    if (!el) return;

    if (scrollEndTimerRef.current) {
      window.clearTimeout(scrollEndTimerRef.current);
    }

    scrollEndTimerRef.current = window.setTimeout(() => {
      const idx = Math.min(
        options.length - 1,
        Math.max(0, Math.round(el.scrollTop / ITEM_HEIGHT))
      );
      const exactTop = idx * ITEM_HEIGHT;
      if (Math.abs(el.scrollTop - exactTop) > 1) {
        el.scrollTo({ top: exactTop, behavior: 'smooth' });
      }
      const picked = options[idx];
      if (picked && picked.value !== selectedValue) {
        onSelect(picked.value);
      }
    }, 65);
  };

  const handleItemClick = (idx: number, val: T) => {
    const el = listRef.current;
    if (el) {
      isProgrammaticScrollRef.current = true;
      el.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' });
      window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 220);
    }
    if (val !== selectedValue) {
      onSelect(val);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-black/35 p-1.5">
      <span className="mb-1 block text-center text-[10px] font-bold uppercase text-white/45">
        {title}
      </span>

      <div
        className="relative overflow-hidden"
        style={{ height: `${ITEM_HEIGHT * VISIBLE_ROWS}px` }}
      >
        {/* Fixed center selection highlight — identical vertical level across all 3 columns */}
        <div
          className="pointer-events-none absolute inset-x-0.5 z-0 rounded-xl border border-purple-400/55 bg-purple-600/30 shadow-[0_0_16px_rgba(139,92,246,0.2)]"
          style={{
            top: `${ITEM_HEIGHT}px`,
            height: `${ITEM_HEIGHT}px`
          }}
        />

        {/* Scroll-snap single-step wheel */}
        <div
          ref={listRef}
          onScroll={handleScroll}
          className="no-scrollbar relative z-10 h-full overflow-y-auto snap-y snap-mandatory"
        >
          {/* Top spacer so first item can sit in the center row */}
          <div style={{ height: `${ITEM_HEIGHT}px` }} aria-hidden="true" />

          {options.map((opt, idx) => {
            const active = opt.value === selectedValue;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleItemClick(idx, opt.value)}
                style={{ height: `${ITEM_HEIGHT}px` }}
                className={`flex w-full snap-center cursor-pointer items-center justify-center text-xs transition-colors ${
                  mono ? 'font-mono' : ''
                } ${
                  active
                    ? 'font-extrabold text-white'
                    : 'font-semibold text-white/45 hover:text-white/80'
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          {/* Bottom spacer so last item can sit in the center row */}
          <div style={{ height: `${ITEM_HEIGHT}px` }} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export function ClockDatePicker({
  value,
  onChange,
  lang,
  label,
  placeholder,
  minYear = 1930,
  maxYear = new Date().getFullYear() - 5,
  defaultYear = 2003
}: ClockDatePickerProps) {
  const t = TRANSLATIONS[lang].birthDate;
  const [isOpen, setIsOpen] = useState(false);
  const clampedFallbackYear = Math.min(maxYear, Math.max(minYear, defaultYear));
  const initialParts = useMemo(
    () => parseIsoParts(value, clampedFallbackYear),
    [value, clampedFallbackYear]
  );

  const [selYear, setSelYear] = useState<number>(initialParts.year);
  const [selMonth, setSelMonth] = useState<number>(initialParts.month);
  const [selDay, setSelDay] = useState<number>(initialParts.day);

  useEffect(() => {
    if (isOpen) {
      const p = parseIsoParts(value, clampedFallbackYear);
      setSelYear(Math.min(maxYear, Math.max(minYear, p.year)));
      setSelMonth(p.month);
      setSelDay(p.day);
    }
  }, [isOpen, value, clampedFallbackYear, minYear, maxYear]);

  const maxDays = getDaysInMonth(selYear, selMonth);
  const effectiveDay = Math.min(selDay, maxDays);

  const dayOptions = useMemo<WheelOption<number>[]>(
    () =>
      Array.from({ length: maxDays }, (_, idx) => {
        const d = idx + 1;
        return { value: d, label: String(d).padStart(2, '0') };
      }),
    [maxDays]
  );

  const months = lang === 'en' ? MONTHS_EN : MONTHS_UK;
  const monthOptions = useMemo<WheelOption<number>[]>(
    () => months.map((mName, idx) => ({ value: idx + 1, label: mName })),
    [months]
  );

  const yearOptions = useMemo<WheelOption<number>[]>(() => {
    const arr: WheelOption<number>[] = [];
    for (let y = maxYear; y >= minYear; y--) {
      arr.push({ value: y, label: String(y) });
    }
    return arr;
  }, [minYear, maxYear]);

  const formattedDisplay = value ? formatDateDot(value) : placeholder || t.placeholder;
  const handAngle = (selMonth % 12) * 30;

  const handleConfirm = () => {
    const iso = `${String(selYear).padStart(4, '0')}-${String(selMonth).padStart(2, '0')}-${String(
      effectiveDay
    ).padStart(2, '0')}`;
    onChange(iso);
    setIsOpen(false);
  };

  const modal = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[190] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="tc-modal-glass w-full max-w-[360px] space-y-4 rounded-[28px] p-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                {label || t.fieldLabel}
              </span>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/8 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            {/* Analog Time-Capital Clock Dial */}
            <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-purple-400/35 bg-gradient-to-b from-purple-600/18 via-[#141526] to-[#0b0c15] shadow-[0_0_28px_rgba(139,92,246,0.25)]" />

              {/* Rotating Month Hand */}
              <div
                className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-out"
                style={{ transform: `rotate(${handAngle}deg)` }}
              >
                <div className="mx-auto mt-3.5 h-14 w-[2px] rounded-full bg-gradient-to-b from-purple-300 via-purple-400 to-transparent" />
              </div>

              {/* 12 Month Ticks */}
              {months.map((_, idx) => {
                const monthNum = idx + 1;
                const angleRad = ((monthNum % 12) * 30 - 90) * (Math.PI / 180);
                const radius = 71;
                const x = Math.cos(angleRad) * radius;
                const y = Math.sin(angleRad) * radius;
                const active = selMonth === monthNum;
                return (
                  <button
                    key={monthNum}
                    type="button"
                    onClick={() => setSelMonth(monthNum)}
                    style={{ transform: `translate(${x}px, ${y}px)` }}
                    className={`absolute flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[9px] font-bold transition-all ${
                      active
                        ? 'scale-110 bg-[#8B5CF6] text-white shadow-[0_0_12px_rgba(139,92,246,0.8)]'
                        : 'text-white/55 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {monthNum}
                  </button>
                );
              })}

              {/* Center Readout */}
              <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-white/10 bg-[#0c0d18]/95 text-center shadow-inner">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-300">
                  {months[selMonth - 1]}
                </span>
                <span className="mt-0.5 font-mono text-base font-extrabold tracking-tight text-white">
                  {String(effectiveDay).padStart(2, '0')}.{String(selMonth).padStart(2, '0')}
                </span>
                <span className="font-mono text-xs font-bold text-white/70">{selYear}</span>
              </div>
            </div>

            {/* 3 Aligned Single-Step Wheel Columns: Day | Month | Year */}
            <div className="grid grid-cols-3 gap-2">
              <WheelColumn
                title={t.dayCol}
                options={dayOptions}
                selectedValue={effectiveDay}
                onSelect={setSelDay}
                isOpen={isOpen}
                mono
              />
              <WheelColumn
                title={t.monthCol}
                options={monthOptions}
                selectedValue={selMonth}
                onSelect={setSelMonth}
                isOpen={isOpen}
                mono={false}
              />
              <WheelColumn
                title={t.yearCol}
                options={yearOptions}
                selectedValue={selYear}
                onSelect={setSelYear}
                isOpen={isOpen}
                mono
              />
            </div>

            {/* Footer Actions */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="cursor-pointer rounded-full border border-white/12 bg-white/[0.05] py-3 text-xs font-bold text-white/80 transition-colors hover:bg-white/[0.1]"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#9d6bff] to-[#5b21b6] py-3 text-xs font-extrabold text-white shadow-[0_8px_24px_rgba(124,58,237,0.45)] transition-all hover:brightness-110"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{t.confirmBtn}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="tc-field w-full cursor-pointer justify-between text-left hover:border-purple-400/50"
      >
        <span className={`font-mono text-[0.95rem] font-bold ${value ? 'text-white' : 'text-white/40'}`}>
          {formattedDisplay}
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-300">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </button>

      {typeof document !== 'undefined' ? createPortal(modal, document.body) : modal}
    </>
  );
}
