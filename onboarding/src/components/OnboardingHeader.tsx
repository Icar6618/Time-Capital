import { motion } from 'framer-motion';
import { BackButton } from './BackButton';

interface OnboardingHeaderProps {
  onBack: () => void;
  progressPct: number;
  backLabel?: string;
}

/**
 * Shared persistent top bar (Back button + smooth animated purple progress bar)
 * shown on every step of the "First time in TIME CAPITAL" flow.
 */
export function OnboardingHeader({
  onBack,
  progressPct,
  backLabel
}: OnboardingHeaderProps) {
  const clamped = Math.min(100, Math.max(8, progressPct));
  const isBoom = clamped >= 99;

  return (
    <div className="relative z-20 flex shrink-0 items-center gap-3 px-3 pr-5">
      <BackButton onClick={onBack} label={backLabel} />
      <div className="relative h-2.5 flex-1">
        <div className="h-full w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={false}
            animate={
              isBoom
                ? {
                    width: `${clamped}%`,
                    scaleY: [1, 1.8, 1],
                    filter: ['brightness(1)', 'brightness(2)', 'brightness(1)']
                  }
                : { width: `${clamped}%` }
            }
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#c084fc] shadow-[0_0_12px_rgba(139,92,246,0.6)]"
          />
        </div>

        {isBoom && (
          <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2">
            <motion.span
              initial={{ scale: 0.2, opacity: 1 }}
              animate={{ scale: 3.2, opacity: 0 }}
              transition={{ delay: 0.45, duration: 0.5, ease: 'easeOut' }}
              className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-amber-300/70 blur-[2px]"
            />
            {[
              { x: -18, y: -16 },
              { x: 10, y: -18 },
              { x: 18, y: 0 },
              { x: 10, y: 16 },
              { x: -14, y: 16 }
            ].map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ scale: 0.5, opacity: 1, x: 0, y: 0 }}
                animate={{ scale: 1.3, opacity: 0, x: p.x, y: p.y }}
                transition={{ delay: 0.45, duration: 0.52, ease: 'easeOut' }}
                className="absolute text-xs text-amber-300"
              >
                ✦
              </motion.span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
