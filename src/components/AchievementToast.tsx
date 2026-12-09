import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ACHIEVEMENT_UNLOCKED_EVENT,
  type AchievementUnlockPayload
} from '../data/tieredAchievements';
import { AchievementEmblemSvg } from './AchievementEmblemSvg';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

interface AchievementToastProps {
  onRewardTime?: (amount: number) => void;
}

export function AchievementToast({ onRewardTime }: AchievementToastProps) {
  const [queue, setQueue] = useState<AchievementUnlockPayload[]>([]);
  const current = queue[0] ?? null;

  useEffect(() => {
    const onUnlock = (e: Event) => {
      const detail = (e as CustomEvent<AchievementUnlockPayload>).detail;
      if (!detail) return;
      setQueue((prev) => [...prev, detail]);
    };
    window.addEventListener(ACHIEVEMENT_UNLOCKED_EVENT, onUnlock);
    return () => window.removeEventListener(ACHIEVEMENT_UNLOCKED_EVENT, onUnlock);
  }, [onRewardTime]);

  useEffect(() => {
    if (!current) return;
    playAppSound('celebrate');
    triggerHaptic('success');
    const timer = window.setTimeout(() => {
      setQueue((prev) => prev.slice(1));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [current]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(env(safe-area-inset-top,0px),14px)] z-[250] mx-auto flex max-w-[412px] justify-center px-3.5">
      <AnimatePresence mode="wait">
        {current && (
          <motion.button
            key={`${current.id}-${current.subtitle}`}
            type="button"
            initial={{ opacity: 0, y: -36, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -28, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            onClick={() => setQueue((prev) => prev.slice(1))}
            className="tc-card pointer-events-auto flex w-full cursor-pointer items-center justify-between gap-3 !rounded-3xl !border-amber-300/50 p-3 text-left shadow-[0_14px_40px_rgba(0,0,0,0.65),0_0_30px_rgba(245,158,11,0.3)]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <AchievementEmblemSvg id={current.id} unlocked />
              <div className="min-w-0">
                <p className="text-[0.62rem] font-black uppercase tracking-[0.16em] text-amber-300">
                  🏆 Досягнення отримано!
                </p>
                <p className="truncate text-[0.9rem] font-black text-white">
                  {current.title}
                </p>
                <p className="truncate text-[0.7rem] font-semibold text-white/70">
                  {current.subtitle}
                </p>
              </div>
            </div>
            {current.rewardTime > 0 && (
              <span className="shrink-0 rounded-full border border-amber-300/50 bg-amber-500/20 px-2.5 py-1 font-mono text-[0.72rem] font-black text-amber-200">
                +{current.rewardTime} $TIME
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
