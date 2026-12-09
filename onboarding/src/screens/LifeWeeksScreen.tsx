import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { computeAgeFromBirthIso } from '../components/ClockDatePicker';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface LifeWeeksScreenProps {
  lang: AppLanguage;
  birthDate: string;
  lifeExpectancy: number;
  onChangeLifeExpectancy: (years: number) => void;
  onContinue: () => void;
}

export const MAX_LIFE_EXPECTANCY_YEARS = 80;

function computeWeeksStats(birthIso: string, expectancyYears: number) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((birthIso || '').trim());
  const by = m ? Number(m[1]) : 2003;
  const bm = m ? Number(m[2]) : 2;
  const bd = m ? Number(m[3]) : 2;
  const birth = new Date(by, bm - 1, bd);
  const now = new Date();

  const currentAge = computeAgeFromBirthIso(birthIso) ?? 23;
  const minExpectancy = Math.min(MAX_LIFE_EXPECTANCY_YEARS, Math.max(currentAge + 1, 25));
  const clampedExpectancy = Math.min(
    MAX_LIFE_EXPECTANCY_YEARS,
    Math.max(minExpectancy, expectancyYears)
  );

  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const endDate = new Date(by + clampedExpectancy, bm - 1, bd);
  const remainingWeeks = Math.max(
    0,
    Math.ceil((endDate.getTime() - now.getTime()) / msPerWeek)
  );

  // Weeks inside the visible span [currentAge .. clampedExpectancy]
  const startSpanDate = new Date(by + currentAge, bm - 1, bd);
  const spanYears = Math.max(1, clampedExpectancy - currentAge);
  const totalSpanWeeks = spanYears * 52;
  const elapsedWeeksInSpan = Math.min(
    totalSpanWeeks - 1,
    Math.max(0, Math.floor((now.getTime() - startSpanDate.getTime()) / msPerWeek))
  );

  return {
    currentAge,
    minExpectancy,
    clampedExpectancy,
    remainingWeeks,
    spanYears,
    totalSpanWeeks,
    elapsedWeeksInSpan,
    birthYear: birth.getFullYear()
  };
}

/**
 * Registration step #5 (after password / Google):
 * fits cleanly in a single viewport without vertical scrolling.
 */
export function LifeWeeksScreen({
  lang,
  birthDate,
  lifeExpectancy,
  onChangeLifeExpectancy,
  onContinue
}: LifeWeeksScreenProps) {
  const t = TRANSLATIONS[lang].lifeWeeksStep;
  const formatYears = TRANSLATIONS[lang].birthDate.yearsUk;

  const stats = useMemo(
    () => computeWeeksStats(birthDate, lifeExpectancy),
    [birthDate, lifeExpectancy]
  );

  const midExpectancy = Math.round((stats.minExpectancy + MAX_LIFE_EXPECTANCY_YEARS) / 2);
  const sliderPct =
    MAX_LIFE_EXPECTANCY_YEARS > stats.minExpectancy
      ? ((stats.clampedExpectancy - stats.minExpectancy) /
          (MAX_LIFE_EXPECTANCY_YEARS - stats.minExpectancy)) *
        100
      : 100;

  // Scale visible squares proportionally to remaining weeks so dragging the slider
  // visibly adds/removes squares in real time (up to 36 * 12 = 432 cells at max lifespan)
  const gridCells = useMemo(() => {
    const MAX_GRID_CELLS = 36 * 12;
    const maxPossibleWeeks = Math.max(
      52,
      (MAX_LIFE_EXPECTANCY_YEARS - stats.currentAge) * 52
    );
    const fillRatio = Math.max(0, Math.min(1, stats.remainingWeeks / maxPossibleWeeks));
    const maxCells = Math.max(
      12,
      Math.min(stats.remainingWeeks, Math.round(fillRatio * MAX_GRID_CELLS))
    );
    const ratio = stats.totalSpanWeeks / Math.max(1, maxCells);
    const activeCellIdx = Math.min(
      maxCells - 1,
      Math.floor(stats.elapsedWeeksInSpan / Math.max(1, ratio))
    );
    return { maxCells, activeCellIdx };
  }, [stats.remainingWeeks, stats.currentAge, stats.totalSpanWeeks, stats.elapsedWeeksInSpan]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex flex-1 min-h-0 flex-col justify-between gap-3 overflow-hidden px-4 pt-2"
    >
      <div className="flex flex-1 min-h-0 flex-col gap-2.5">
        {/* Header & WHO Statistics */}
        <div className="space-y-1.5 px-1">
          <h1 className="text-[1.05rem] font-bold leading-snug tracking-tight text-white/90">
            {t.title}
          </h1>
          <p className="text-[0.72rem] leading-snug text-white/60">
            {t.statLine}
          </p>
          <p className="pt-0.5 text-[1.12rem] font-extrabold leading-snug tracking-tight text-white drop-shadow-[0_0_16px_rgba(139,92,246,0.4)]">
            {t.question}
          </p>
        </div>

        {/* Lifespan Slider Card */}
        <div className="tc-card space-y-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.72rem] font-semibold text-white/65">
              {t.sliderLabel}
            </span>
            <span className="font-mono text-[0.88rem] font-extrabold text-white">
              {formatYears(stats.clampedExpectancy)}
            </span>
          </div>

          <input
            type="range"
            min={stats.minExpectancy}
            max={MAX_LIFE_EXPECTANCY_YEARS}
            value={stats.clampedExpectancy}
            onChange={(e) => onChangeLifeExpectancy(Number(e.target.value))}
            aria-label={t.sliderLabel}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#a855f7]"
            style={{
              background: `linear-gradient(90deg, #8b5cf6 0%, #c084fc ${sliderPct}%, rgba(255,255,255,0.14) ${sliderPct}%)`
            }}
          />

          <div className="flex items-center justify-between font-mono text-[0.66rem] font-semibold text-white/45">
            <span>{stats.minExpectancy}</span>
            <span>{midExpectancy}</span>
            <span>{MAX_LIFE_EXPECTANCY_YEARS}</span>
          </div>
        </div>

        {/* Weeks Remaining Stats + Visual Grid (stretched to CTA button) */}
        <div className="tc-card flex flex-1 min-h-0 flex-col justify-between gap-2.5 p-3">
          <div className="grid shrink-0 grid-cols-2 gap-2">
            <div className="rounded-2xl border border-white/10 bg-black/35 px-3 py-2">
              <span className="block text-[0.65rem] font-semibold text-white/50">
                {t.fromAgeLabel} {stats.currentAge} {t.ageUnit}
              </span>
              <div className="mt-0.5 font-mono text-[0.95rem] font-extrabold text-white">
                {stats.currentAge} → {stats.clampedExpectancy} {t.ageUnit}
              </div>
            </div>

            <div className="rounded-2xl border border-purple-400/35 bg-purple-500/14 px-3 py-2">
              <span className="block text-[0.65rem] font-semibold text-purple-200/80">
                {t.remainingUntil} {stats.clampedExpectancy}
                {t.ageUnit}
              </span>
              <div className="mt-0.5 font-mono text-[0.98rem] font-extrabold text-white">
                {stats.remainingWeeks.toLocaleString('en-US')}{' '}
                <span className="text-[0.72rem] font-bold text-purple-200">
                  {t.weeksUnit}
                </span>
              </div>
            </div>
          </div>

          {/* Larger life weeks matrix filling stretched card with scroll if needed */}
          <div className="flex flex-1 min-h-0 items-start overflow-y-auto rounded-2xl border border-white/8 bg-black/40 p-3">
            <div
              className="grid w-full gap-[4px]"
              style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
            >
              {Array.from({ length: gridCells.maxCells }, (_, idx) => {
                const isLivedInSpan = idx < gridCells.activeCellIdx;
                const isCurrentWeek = idx === gridCells.activeCellIdx;
                return (
                  <span
                    key={idx}
                    className={`aspect-square rounded-[2px] ${
                      isCurrentWeek
                        ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.95)]'
                        : isLivedInSpan
                        ? 'bg-purple-400/85'
                        : 'bg-white/14'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Amber urgency callout */}
          <div className="shrink-0 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-center text-[0.72rem] font-extrabold leading-snug text-amber-300">
            {t.warningPrefix} ({stats.remainingWeeks.toLocaleString('en-US')})
            {t.warningSuffix}
          </div>
        </div>
      </div>

      <button type="button" onClick={onContinue} className="tc-btn-primary shrink-0">
        {t.cta}
      </button>
    </motion.section>
  );
}
