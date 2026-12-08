import { useEffect, useState } from 'react';
import { useAppTranslation } from '../i18n/translations';

const UK_WEEKDAYS = ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', "П'ятниця", 'Субота'];
const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const UK_MONTHS = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень'
];
const EN_MONTHS = [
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

function formatNum(n: number): string {
  return n.toLocaleString('en-US');
}

export function DayBalanceCard() {
  const { lang, t } = useAppTranslation();
  const isEn = lang !== 'uk';
  const weekdays = isEn ? EN_WEEKDAYS : UK_WEEKDAYS;
  const months = isEn ? EN_MONTHS : UK_MONTHS;
  const dUnit = isEn ? 'd' : 'д';
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  // Day calculations
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const elapsedDaySec = Math.floor((now.getTime() - startOfDay.getTime()) / 1000);
  const totalDaySec = 86400;
  const remainingDaySec = Math.max(0, totalDaySec - elapsedDaySec);
  const dayElapsedPct = Math.min(100, Math.round((elapsedDaySec / totalDaySec) * 100));
  const remHours = Math.floor(remainingDaySec / 3600);
  const remMinutes = Math.floor((remainingDaySec % 3600) / 60);
  const remSeconds = remainingDaySec % 60;

  // Week calculations (Mon=0 .. Sun=6)
  const dayOfWeekMon = (now.getDay() + 6) % 7;
  const weekElapsedPct = Math.min(
    100,
    Math.round(((dayOfWeekMon * 86400 + elapsedDaySec) / (7 * 86400)) * 100)
  );
  const daysUntilSunday = 6 - dayOfWeekMon;
  const remainingWeekSec = daysUntilSunday * 86400 + remainingDaySec;

  // Month calculations
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentDay = now.getDate();
  const monthElapsedPct = Math.min(
    100,
    Math.round((((currentDay - 1) * 86400 + elapsedDaySec) / (daysInMonth * 86400)) * 100)
  );
  const daysLeftInMonth = daysInMonth - currentDay;
  const remainingMonthSec = daysLeftInMonth * 86400 + remainingDaySec;

  // Year calculations
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const endOfYear = new Date(now.getFullYear() + 1, 0, 1);
  const totalYearSec = Math.floor((endOfYear.getTime() - startOfYear.getTime()) / 1000);
  const elapsedYearSec = Math.floor((now.getTime() - startOfYear.getTime()) / 1000);
  const remainingYearSec = Math.max(0, totalYearSec - elapsedYearSec);
  const yearElapsedPct = Math.min(100, Math.round((elapsedYearSec / totalYearSec) * 100));
  const daysLeftInYear = Math.floor(remainingYearSec / 86400);

  // SVG Ring
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - dayElapsedPct / 100);

  return (
    <div className="tc-card w-full space-y-3.5 p-4 shadow-[0_12px_36px_rgba(124,58,237,0.18)]">
      {/* Main Balance + Circular Ring */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[0.76rem] font-semibold text-white/45">
            {t.leftFrom24h}
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-[1.95rem] font-black leading-none tracking-tight text-white">
              {remHours}
              {isEn ? 'h' : 'г'} {String(remMinutes).padStart(2, '0')}
              {isEn ? 'm' : 'хв'}
            </span>
            <span className="font-mono text-[0.9rem] font-bold text-purple-300">
              {String(remSeconds).padStart(2, '0')}
              {isEn ? 's' : 'с'}
            </span>
          </div>
        </div>

        {/* Circular Progress Ring */}
        <div className="flex shrink-0 flex-col items-center">
          <div className="relative flex h-20 w-20 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="url(#tcDayRing)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
              <defs>
                <linearGradient id="tcDayRing" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#c084fc" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute font-mono text-[0.9rem] font-black text-white">
              {dayElapsedPct}%
            </span>
          </div>
          <span className="-mt-1 text-[0.65rem] font-semibold text-white/45">{t.dayPassed}</span>
        </div>
      </div>

      {/* 3 Horizontal Liquid Glass Strips: Week, Month, Year */}
      <div className="space-y-2">
        {/* Тиждень */}
        <div className="rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between text-[0.75rem]">
            <span className="font-bold text-white/90">
              {t.weekLabel} <span className="font-normal text-white/45">({weekdays[now.getDay()]})</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[0.66rem] text-white/45">
                {t.leftShort} {daysUntilSunday}
                {dUnit}
              </span>
              <span className="font-mono font-extrabold text-purple-200">{weekElapsedPct}%</span>
            </div>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-300/80 via-white/85 to-purple-400/90 shadow-[0_0_10px_rgba(192,132,252,0.5)] transition-all duration-500"
              style={{ width: `${weekElapsedPct}%` }}
            />
          </div>
        </div>

        {/* Місяць */}
        <div className="rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between text-[0.75rem]">
            <span className="font-bold text-white/90">
              {months[now.getMonth()]}{' '}
              <span className="font-normal text-white/45">
                ({currentDay}/{daysInMonth})
              </span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[0.66rem] text-white/45">
                {t.leftShort} {daysLeftInMonth}
                {dUnit}
              </span>
              <span className="font-mono font-extrabold text-purple-200">{monthElapsedPct}%</span>
            </div>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-300/80 via-white/85 to-purple-400/90 shadow-[0_0_10px_rgba(192,132,252,0.5)] transition-all duration-500"
              style={{ width: `${monthElapsedPct}%` }}
            />
          </div>
        </div>

        {/* Рік */}
        <div className="rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between text-[0.75rem]">
            <span className="font-bold text-white/90">
              {now.getFullYear()} {t.yearSuffix}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[0.66rem] text-white/45">
                {t.leftShort} {daysLeftInYear}
                {dUnit}
              </span>
              <span className="font-mono font-extrabold text-purple-200">{yearElapsedPct}%</span>
            </div>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-300/80 via-white/85 to-purple-400/90 shadow-[0_0_10px_rgba(192,132,252,0.5)] transition-all duration-500"
              style={{ width: `${yearElapsedPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
