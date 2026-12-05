import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface StreakScreenProps {
  lang: AppLanguage;
  onContinue: () => void;
}

export function StreakScreen({ lang, onContinue }: StreakScreenProps) {
  const t = TRANSLATIONS[lang].streakStep;
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const handleShare = async () => {
    const shareText =
      lang === 'en'
        ? 'I just lit my Day 1 flame in TIME CAPITAL!'
        : 'Я щойно запалив вогник 1 дня серії в TIME CAPITAL!';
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

  const weekDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - idx));
      return {
        label: t.weekdays[d.getDay()],
        dateNum: d.getDate(),
        isToday: idx === 6
      };
    });
  }, [t.weekdays]);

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
            1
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

        {/* 7-Day Week Strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.6, duration: 0.4 }}
          className="tc-card mt-6 w-full max-w-sm p-3.5"
        >
          <div className="mb-2.5 flex items-center justify-between text-[0.66rem] font-extrabold uppercase tracking-wider">
            <span className="text-white/55">{t.weekHeader}</span>
            <span className="font-mono text-amber-300">1/7</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {weekDays.map((day, idx) => (
              <motion.div
                key={`${day.label}-${day.dateNum}`}
                initial={day.isToday ? { scale: 0.85 } : undefined}
                animate={day.isToday ? { scale: 1 } : undefined}
                transition={day.isToday ? { delay: 2.75, type: 'spring', stiffness: 260, damping: 16 } : undefined}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 ${
                  day.isToday
                    ? 'border-amber-400/70 bg-amber-500/15 shadow-[0_0_18px_rgba(245,158,11,0.28)]'
                    : 'border-white/8 bg-black/35'
                }`}
              >
                <span
                  className={`text-[0.65rem] font-bold ${
                    day.isToday ? 'text-amber-300' : 'text-white/45'
                  }`}
                >
                  {day.label} {day.dateNum}
                </span>
                {day.isToday ? (
                  <span className="text-sm leading-none">🔥</span>
                ) : (
                  <span className="text-[0.7rem] text-white/25">-</span>
                )}
              </motion.div>
            ))}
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
