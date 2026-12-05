import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export type ChestReward =
  | { type: 'time'; amount: number }
  | { type: 'xp'; amount: number }
  | { type: 'xp2x'; minutes: number }
  | { type: 'freeze'; amount: number };

interface ChestRewardModalProps {
  initialBalance: number;
  onClaim: (reward: ChestReward) => void;
}

const CHEST_TIERS = ['Проста скринька', 'Рідкісна скринька', 'Епічна скринька'];

const FLYING_COINS = [
  { id: 1, delay: 0.2, startX: -16, startY: 10 },
  { id: 2, delay: 0.32, startX: 16, startY: 6 },
  { id: 3, delay: 0.44, startX: -8, startY: 20 },
  { id: 4, delay: 0.56, startX: 20, startY: 16 },
  { id: 5, delay: 0.68, startX: -12, startY: -4 },
  { id: 6, delay: 0.8, startX: 8, startY: 12 }
];

function pickRandomReward(): ChestReward {
  const roll = Math.random();
  if (roll < 0.5) return { type: 'xp', amount: 100 };
  if (roll < 0.75) return { type: 'xp2x', minutes: 10 };
  if (roll < 0.9) return { type: 'freeze', amount: 1 };
  return { type: 'time', amount: 100 };
}

export function ChestRewardModal({ initialBalance, onClaim }: ChestRewardModalProps) {
  const [taps, setTaps] = useState(0);
  const [opened, setOpened] = useState(false);
  const [reward] = useState<ChestReward>(() => pickRandomReward());
  const [displayBalance, setDisplayBalance] = useState(initialBalance);

  useEffect(() => {
    if (!opened || reward.type !== 'time') return;
    const startDelay = setTimeout(() => {
      let current = initialBalance;
      const target = initialBalance + reward.amount;
      const interval = setInterval(() => {
        current += 4;
        if (current >= target) {
          setDisplayBalance(target);
          clearInterval(interval);
        } else {
          setDisplayBalance(current);
        }
      }, 26);
      return () => clearInterval(interval);
    }, 450);

    return () => clearTimeout(startDelay);
  }, [opened, reward, initialBalance]);

  const handleChestTap = () => {
    if (opened) return;
    const next = taps + 1;
    setTaps(next);
    if (next >= 3) {
      setTimeout(() => setOpened(true), 260);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] mx-auto flex max-w-[430px] flex-col justify-between bg-[#080412] px-5 pb-6 pt-10 text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/20 blur-3xl" />

      {!opened ? (
        <>
          <div className="relative z-10 text-center">
            <p className="text-[0.9rem] font-black uppercase tracking-widest text-amber-300">
              {CHEST_TIERS[Math.min(taps, CHEST_TIERS.length - 1)]}
            </p>
          </div>

          <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
            <motion.button
              type="button"
              onClick={handleChestTap}
              key={taps}
              animate={{
                scale: [1, 1.12, 0.96, 1],
                rotate: taps > 0 ? [-4, 4, -2, 0] : 0
              }}
              transition={{ duration: 0.32 }}
              className="relative flex h-36 w-36 cursor-pointer items-center justify-center rounded-3xl border-2 border-amber-300/50 bg-gradient-to-b from-amber-400/25 via-purple-700/35 to-purple-950/80 text-7xl shadow-[0_0_45px_rgba(245,158,11,0.35)]"
            >
              🧰
            </motion.button>

            <div className="mt-7 flex items-center gap-3">
              {[0, 1, 2].map((idx) => {
                const active = idx < taps;
                return (
                  <span
                    key={idx}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-black transition-all ${
                      active
                        ? 'border-amber-300 bg-amber-400 text-black shadow-[0_0_14px_rgba(251,191,36,0.65)]'
                        : 'border-white/15 bg-white/[0.06] text-white/40'
                    }`}
                  >
                    ↑
                  </span>
                );
              })}
            </div>

            <p className="mt-5 max-w-xs text-center text-[0.95rem] font-extrabold leading-snug text-white">
              Натискайте, щоб спробувати виграти іншу скриньку!
            </p>
          </div>

          <div className="h-12" />
        </>
      ) : (
        <>
          {/* Top-right $TIME balance counter when $TIME drops */}
          <div className="relative z-20 flex h-9 justify-end">
            {reward.type === 'time' && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-black/55 px-3.5 py-1.5 shadow-[0_0_20px_rgba(245,158,11,0.25)] backdrop-blur-md"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-[0.7rem] font-black text-black">
                  $
                </span>
                <span className="font-mono text-[0.9rem] font-extrabold text-amber-300">
                  {displayBalance}
                </span>
                <span className="text-[0.7rem] font-extrabold tracking-wider text-white/75">
                  $TIME
                </span>
              </motion.div>
            )}
          </div>

          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-1 flex-col items-center justify-center text-center"
          >
            {reward.type === 'time' &&
              FLYING_COINS.map((coin) => (
                <motion.div
                  key={coin.id}
                  initial={{ opacity: 0, scale: 0.5, x: coin.startX, y: coin.startY }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    scale: [0.6, 1.1, 0.9, 0.5],
                    x: [coin.startX, coin.startX + 45, 130],
                    y: [coin.startY, coin.startY - 90, -240]
                  }}
                  transition={{
                    delay: coin.delay,
                    duration: 0.85,
                    times: [0, 0.2, 0.75, 1],
                    ease: 'easeInOut'
                  }}
                  className="pointer-events-none absolute z-30 flex h-7 w-7 items-center justify-center rounded-full border border-amber-200/70 bg-gradient-to-b from-amber-300 to-amber-500 text-xs font-black text-black shadow-[0_0_16px_rgba(251,191,36,0.75)]"
                >
                  $
                </motion.div>
              ))}

            {reward.type === 'time' ? (
              <>
                <p className="text-[1.45rem] font-black tracking-tight text-amber-300">
                  Ви заробили {reward.amount} $TIME!
                </p>
                <div className="relative mt-7 flex h-28 w-28 items-center justify-center rounded-full border-[4px] border-amber-200/85 bg-gradient-to-br from-yellow-200 via-amber-400 to-orange-600 shadow-[0_9px_0_#b45309,0_22px_48px_rgba(245,158,11,0.55)]">
                  <div className="pointer-events-none absolute inset-2 rounded-full border-2 border-amber-700/35 bg-gradient-to-b from-white/25 to-transparent" />
                  <span className="relative text-5xl font-black text-amber-950/90 drop-shadow-[0_1px_0_rgba(254,240,138,0.85)]">
                    $
                  </span>
                </div>
              </>
            ) : reward.type === 'xp' ? (
              <>
                <p className="text-[1.45rem] font-black tracking-tight text-amber-300">
                  Ви заробили {reward.amount} XP!
                </p>
                <div className="mt-6 flex h-28 w-28 items-center justify-center rounded-3xl border border-amber-300/50 bg-gradient-to-b from-amber-400/30 to-purple-900/60 text-5xl shadow-[0_0_45px_rgba(245,158,11,0.45)]">
                  ⚡
                </div>
              </>
            ) : reward.type === 'xp2x' ? (
              <>
                <p className="text-[1.4rem] font-black tracking-tight text-purple-200">
                  Помножувач XP 2x на {reward.minutes} хв!
                </p>
                <div className="mt-6 flex h-28 w-28 items-center justify-center rounded-3xl border border-purple-300/55 bg-gradient-to-b from-purple-500/40 to-indigo-900/70 font-mono text-4xl font-black text-amber-300 shadow-[0_0_45px_rgba(168,85,247,0.5)]">
                  2x
                </div>
              </>
            ) : (
              <>
                <p className="text-[1.45rem] font-black tracking-tight text-sky-300">
                  Ви отримали заморозку вогника!
                </p>
                <div className="mt-6 flex h-28 w-28 items-center justify-center rounded-3xl border border-sky-300/50 bg-gradient-to-b from-sky-400/30 to-purple-900/60 text-5xl shadow-[0_0_45px_rgba(56,189,248,0.45)]">
                  ❄️
                </div>
              </>
            )}
          </motion.div>

          <button
            type="button"
            onClick={() => onClaim(reward)}
            className="tc-btn-primary relative z-10"
          >
            Продовжити
          </button>
        </>
      )}
    </motion.div>
  );
}
