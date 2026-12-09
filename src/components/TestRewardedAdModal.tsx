import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

interface TestRewardedAdModalProps {
  rewardLabel: string;
  onRewarded: () => void;
  onDismiss: () => void;
}

export function TestRewardedAdModal({
  rewardLabel,
  onRewarded,
  onDismiss
}: TestRewardedAdModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(5);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [secondsLeft]);

  const progress = ((5 - secondsLeft) / 5) * 100;
  const ready = secondsLeft === 0;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[190] flex flex-col justify-between bg-[#05030a] p-5 text-white"
    >
      {/* Top Ad Bar */}
      <div className="mx-auto flex w-full max-w-[412px] items-center justify-between pt-[max(env(safe-area-inset-top,0px),24px)]">
        <span className="rounded-md border border-amber-400/50 bg-amber-400/15 px-2.5 py-1 font-mono text-[0.68rem] font-black uppercase tracking-wider text-amber-300">
          Test Ad · Google AdMob
        </span>

        {ready ? (
          <button
            type="button"
            onClick={onRewarded}
            className="cursor-pointer rounded-full border border-emerald-400/60 bg-emerald-500/25 px-3.5 py-1.5 text-[0.74rem] font-extrabold text-emerald-200 transition active:scale-95"
          >
            ✕ Забрати нагороду
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[0.72rem] font-bold text-white/85">
              Нагорода через {secondsLeft} с
            </span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Закрити без нагороди"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-xs text-white/55 hover:text-white"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Center Mock Ad Creative */}
      <div className="mx-auto flex w-full max-w-[360px] flex-1 flex-col items-center justify-center text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-purple-400/45 bg-gradient-to-br from-purple-600/35 via-indigo-600/30 to-amber-500/25 text-5xl shadow-[0_0_45px_rgba(139,92,246,0.45)]">
          📺
        </div>
        <p className="mt-5 text-[0.72rem] font-extrabold uppercase tracking-[0.2em] text-purple-300">
          Google AdMob · Rewarded Test Mode
        </p>
        <h2 className="mt-2 text-[1.3rem] font-black text-white">
          Тестова реклама з винагородою
        </h2>
        <p className="mt-2 max-w-xs text-[0.82rem] leading-relaxed text-white/65">
          У Android APK тут показується реальний тестовий відеоролик Google AdMob (`ca-app-pub-3940256099942544/5224354917`).
        </p>
        <div className="mt-5 rounded-2xl border border-amber-300/35 bg-amber-400/10 px-4 py-2.5 text-[0.78rem] font-bold text-amber-200">
          🎁 Нагорода: {rewardLabel}
        </div>
      </div>

      {/* Bottom Progress / Action */}
      <div className="mx-auto w-full max-w-[412px] space-y-3 pb-4">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] via-[#c084fc] to-[#34d399] transition-all duration-1000 ease-linear"
          />
        </div>
        <button
          type="button"
          disabled={!ready}
          onClick={onRewarded}
          className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#a855f7] py-3.5 text-[0.86rem] font-black text-white shadow-[0_8px_24px_rgba(124,58,237,0.45)] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {ready ? '✓ Отримати нагороду та продовжити' : `Зачекай ${secondsLeft} с...`}
        </button>
      </div>
    </motion.div>,
    document.body
  );
}
