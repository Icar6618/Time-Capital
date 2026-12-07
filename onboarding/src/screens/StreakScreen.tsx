import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';
import { playAppSound, triggerHaptic } from '../../../src/utils/userPrefs';

interface StreakScreenProps {
  lang: AppLanguage;
  streakCount?: number;
  frozenDates?: number[];
  dayOffset?: number;
  onContinue: () => void;
}

const WEEKDAYS_UK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const WEEKDAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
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
const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

export function StreakScreen({
  lang,
  streakCount = 1,
  frozenDates = [],
  dayOffset = 0,
  onContinue
}: StreakScreenProps) {
  const t = TRANSLATIONS[lang].streakStep;
  const [sharedFeedback, setSharedFeedback] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      playAppSound('success');
      triggerHaptic('success');
    }, 350);
    return () => window.clearTimeout(id);
  }, []);

  const handleShare = async () => {
    const shareText =
      lang === 'en'
        ? `I just lit my Day ${streakCount} flame in TIME CAPITAL!`
        : `Я щойно запалив вогник ${streakCount} дня серії в TIME CAPITAL!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'TIME CAPITAL', text: shareText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // user cancelled share dialog
    }
    setSharedFeedback(true);
    setTimeout(() => setSharedFeedback(false), 1800);
  };

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + dayOffset);
    return d;
  }, [dayOffset]);

  const viewYear = today.getFullYear();
  const viewMonth = today.getMonth();
  const todayDate = today.getDate();

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const isDateInStreak = (day: number | null) => {
    if (day === null || streakCount <= 0) return false;
    const cellTime = new Date(viewYear, viewMonth, day).getTime();
    const diffDays = Math.round((today.getTime() - cellTime) / 86400000);
    return diffDays >= 0 && diffDays < streakCount;
  };

  const isDateFrozen = (day: number | null) => {
    if (day === null) return false;
    return frozenDates.includes(day);
  };

  return (
    <section className="relative z-10 flex flex-1 min-h-0 flex-col justify-between px-5 pb-2 pt-3">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {/* 4-Attempt Spark -> Big Surge -> Normal Flame Ignition Animation */}
        <div className="relative mb-4 flex h-32 w-32 items-center justify-center">
          {/* Ambient fire glow */}
          <motion.div
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.2, 0.4, 0.2, 2.2, 1], opacity: [0, 0.25, 0.1, 1, 0.65] }}
            transition={{ delay: 1.5, duration: 1.1, times: [0, 0.2, 0.35, 0.65, 1], ease: 'easeOut' }}
            className="pointer-events-none absolute inset-2 rounded-full bg-orange-500/35 blur-2xl"
          />

          {/* Attempt 1: weak spark fails */}
          <motion.div
            initial={{ scale: 0, opacity: 0, x: -14, y: 8 }}
            animate={{ scale: [0, 0.6, 0], opacity: [0, 0.75, 0], x: -14, y: 8 }}
            transition={{ duration: 0.36, times: [0, 0.45, 1], ease: 'easeOut' }}
            className="absolute text-xl text-amber-200 drop-shadow-[0_0_10px_rgba(253,224,71,0.7)]"
          >
            ✦
          </motion.div>

          {/* Attempt 2: second spark fails */}
          <motion.div
            initial={{ scale: 0, opacity: 0, x: 13, y: -5 }}
            animate={{ scale: [0, 0.95, 0], opacity: [0, 0.9, 0], x: 13, y: -5 }}
            transition={{ delay: 0.44, duration: 0.4, times: [0, 0.45, 1], ease: 'easeOut' }}
            className="absolute text-2xl text-amber-200 drop-shadow-[0_0_14px_rgba(253,224,71,0.85)]"
          >
            ✦
          </motion.div>

          {/* Attempt 3: almost catches! */}
          <motion.div
            initial={{ scale: 0, opacity: 0, x: -7, y: -11 }}
            animate={{ scale: [0, 1.45, 0.55, 0], opacity: [0, 1, 0.6, 0], x: -7, y: -11 }}
            transition={{ delay: 0.92, duration: 0.5, times: [0, 0.4, 0.7, 1], ease: 'easeOut' }}
            className="absolute text-3xl text-amber-300 drop-shadow-[0_0_18px_rgba(251,191,36,0.95)]"
          >
            ✦
          </motion.div>

          {/* Attempt 4: ignition burst! */}
          <motion.div
            initial={{ scale: 0, opacity: 0, x: 2, y: 2 }}
            animate={{ scale: [0, 2.2, 0], opacity: [0, 1, 0], x: 2, y: 2 }}
            transition={{ delay: 1.5, duration: 0.45, times: [0, 0.4, 1], ease: 'easeOut' }}
            className="absolute text-3xl text-yellow-200 drop-shadow-[0_0_24px_rgba(254,240,138,1)]"
          >
            ✦
          </motion.div>

          {/* Rising & flickering living flame */}
          <motion.div
            initial={{ scale: 0.05, opacity: 0, y: 16 }}
            animate={{ scale: [0.05, 2.45, 1], opacity: [0, 1, 1], y: [16, -14, 0] }}
            transition={{
              delay: 1.65,
              duration: 0.72,
              times: [0, 0.52, 1],
              ease: [0.22, 1, 0.36, 1]
            }}
            className="relative flex items-center justify-center"
          >
            {/* Floating embers rising from the flame */}
            <motion.span
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.95, 0], y: [-4, -38], x: [-4, -10] }}
              transition={{ delay: 2.3, duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute top-2 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(253,224,71,0.95)]"
            />
            <motion.span
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.9, 0], y: [-2, -44], x: [5, 12] }}
              transition={{ delay: 2.9, duration: 2.0, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute top-3 h-1 w-1 rounded-full bg-orange-300 shadow-[0_0_8px_rgba(251,146,60,0.95)]"
            />
            <motion.span
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.85, 0], y: [-6, -34], x: [0, -3] }}
              transition={{ delay: 3.4, duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute top-1 h-1 w-1 rounded-full bg-yellow-200 shadow-[0_0_8px_rgba(254,240,138,0.95)]"
            />

            <motion.svg
              width="92"
              height="92"
              viewBox="0 0 64 64"
              fill="none"
              style={{ transformOrigin: '50% 90%' }}
              animate={{
                scaleY: [1, 1.09, 0.96, 1.07, 1],
                scaleX: [1, 0.95, 1.04, 0.97, 1],
                rotate: [-1.5, 2, -1, 1.5, -1.5]
              }}
              transition={{ delay: 2.35, duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="drop-shadow-[0_10px_28px_rgba(249,115,22,0.55)]"
            >
              <defs>
                <linearGradient id="tcFlameOuter" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ff6b35" />
                  <stop offset="55%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#dc2626" />
                </linearGradient>
                <linearGradient id="tcFlameInner" x1="32" y1="22" x2="32" y2="54" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="65%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
              </defs>
              {/* Outer flame */}
              <path
                d="M32 6C32 6 49 20.5 49 36.5C49 47.8 41.4 56 32 56C22.6 56 15 47.8 15 36.5C15 27.2 20.5 19.6 24.5 15.5C24.5 15.5 24.8 21.8 28.2 24.2C27.4 17.5 32 6 32 6Z"
                fill="url(#tcFlameOuter)"
              />
              {/* Inner bright core with independent faster flicker */}
              <motion.path
                style={{ transformOrigin: '50% 90%' }}
                animate={{
                  scaleY: [1, 1.14, 0.92, 1.1, 1],
                  scaleX: [1, 0.93, 1.05, 0.95, 1],
                  opacity: [0.95, 1, 0.85, 1, 0.95]
                }}
                transition={{ delay: 2.35, duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                d="M32.5 24C32.5 24 41 32 41 40.5C41 47.2 37.2 52 32 52C26.8 52 23 47.2 23 40.5C23 35.5 26 31.4 28.5 29C28.5 29 28.8 33 30.8 34.4C30.4 30.2 32.5 24 32.5 24Z"
                fill="url(#tcFlameInner)"
              />
            </motion.svg>
          </motion.div>
        </div>

        {/* "1 ДЕНЬ СЕРІЇ" */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.25, duration: 0.35 }}
          className="flex items-baseline justify-center gap-2.5"
        >
          <span className="bg-gradient-to-b from-amber-200 via-amber-400 to-orange-500 bg-clip-text text-[2.7rem] font-black leading-none text-transparent drop-shadow-[0_4px_18px_rgba(249,115,22,0.45)]">
            {streakCount}
          </span>
          <span className="bg-gradient-to-r from-amber-200 to-orange-400 bg-clip-text text-[1.15rem] font-black uppercase tracking-widest text-transparent drop-shadow-[0_2px_12px_rgba(249,115,22,0.35)]">
            {t.dayStreak}
          </span>
        </motion.div>

        {/* Photo 3 text */}
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.38, duration: 0.35 }}
          className="mt-2 text-[1.28rem] font-extrabold tracking-tight text-white"
        >
          {t.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.48, duration: 0.35 }}
          className="mt-1.5 max-w-xs text-[0.8rem] leading-relaxed text-white/60"
        >
          {t.subtitle}
        </motion.p>

        {/* Monthly Streak Calendar with Next-Day Ignition Animation */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.55, duration: 0.4 }}
          className="tc-card mt-5 w-full max-w-sm p-3.5"
        >
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="text-[0.8rem] font-extrabold capitalize text-white">
              {lang === 'en' ? MONTHS_EN[viewMonth] : MONTHS_UK[viewMonth]} {viewYear}
              {lang === 'en' ? '' : ' р.'}
            </span>
            <span className="font-mono text-[0.7rem] font-extrabold text-amber-300">
              🔥 {streakCount} {lang === 'en' ? 'd' : 'дн.'}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-y-1.5 text-center">
            {(lang === 'en' ? WEEKDAYS_EN : WEEKDAYS_UK).map((wd) => (
              <span key={wd} className="pb-0.5 text-[0.62rem] font-bold text-white/45">
                {wd}
              </span>
            ))}
            {calendarCells.map((day, idx) => {
              if (day === null) return <span key={`empty-${idx}`} className="h-7" />;
              const isFrozen = isDateFrozen(day);
              const isFire = !isFrozen && isDateInStreak(day);
              const isTodayCell = day === todayDate;

              const col = idx % 7;
              const prevDay = col > 0 ? calendarCells[idx - 1] : null;
              const nextDay =
                col < 6 && idx + 1 < calendarCells.length ? calendarCells[idx + 1] : null;

              const prevFire = !isDateFrozen(prevDay) && isDateInStreak(prevDay);
              const nextFire = !isDateFrozen(nextDay) && isDateInStreak(nextDay);

              if (!isFire && !isFrozen) {
                return (
                  <span
                    key={day}
                    className="mx-auto flex h-7 w-7 items-center justify-center rounded-full font-mono text-[0.7rem] font-bold text-white/45"
                  >
                    {day}
                  </span>
                );
              }

              if (isFrozen) {
                return (
                  <div key={day} className="relative flex h-7 items-center justify-center">
                    <div className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full border border-cyan-200/80 bg-gradient-to-b from-sky-300 via-cyan-400 to-blue-500 font-mono text-[0.72rem] font-black text-white shadow-[0_0_12px_rgba(56,189,248,0.55)]">
                      <span>{day}</span>
                      <span className="pointer-events-none absolute -bottom-1 -right-1 text-[8px] leading-none">
                        ❄️
                      </span>
                    </div>
                  </div>
                );
              }

              const isSingleFire = !prevFire && !nextFire;
              const shapeClass = isSingleFire
                ? 'mx-auto w-7 rounded-full border border-amber-200/60'
                : !prevFire && nextFire
                  ? 'rounded-l-full border-y border-l border-amber-200/60'
                  : prevFire && !nextFire
                    ? 'rounded-r-full border-y border-r border-amber-200/60'
                    : 'rounded-none border-y border-amber-200/60';

              return (
                <div key={day} className="relative flex h-7 items-center justify-center">
                  <motion.div
                    initial={isTodayCell ? { scale: 0.55, opacity: 0.2 } : undefined}
                    animate={isTodayCell ? { scale: [0.55, 1.18, 1], opacity: 1 } : undefined}
                    transition={
                      isTodayCell
                        ? { delay: 2.75, duration: 0.55, times: [0, 0.6, 1], ease: [0.22, 1, 0.36, 1] }
                        : undefined
                    }
                    className={`relative z-10 flex h-7 w-full items-center justify-center bg-gradient-to-b from-amber-400 to-orange-500 font-mono text-[0.72rem] font-black text-white shadow-[0_0_12px_rgba(245,158,11,0.35)] ${shapeClass}`}
                  >
                    {prevFire && nextFire && day % 2 === 0 && (
                      <span className="pointer-events-none absolute -top-0.5 right-0.5 text-[6px] text-amber-100/90">
                        ✦
                      </span>
                    )}
                    <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
                      {day}
                    </span>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Bottom CTA row: Share + Continue */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.7, duration: 0.35 }}
        className="flex shrink-0 items-center gap-2.5 pt-3"
      >
        <button
          type="button"
          onClick={handleShare}
          aria-label={lang === 'en' ? 'Share' : 'Поділитись'}
          title={lang === 'en' ? 'Share' : 'Поділитись'}
          className="relative flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-purple-400/40 bg-purple-500/10 text-purple-200 shadow-[inset_0_-3px_0_rgba(124,58,237,0.2)] transition-all hover:border-purple-400/70 hover:bg-purple-500/20 active:translate-y-0.5"
        >
          {sharedFeedback ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-300">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" x2="12" y1="2" y2="15" />
            </svg>
          )}
        </button>

        <button type="button" onClick={onContinue} className="tc-btn-primary flex-1">
          {t.continueBtn}
        </button>
      </motion.div>
    </section>
  );
}
