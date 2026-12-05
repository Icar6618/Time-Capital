import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface WidgetPromptScreenProps {
  lang: AppLanguage;
  widgetImageSrc?: string;
  onContinue: () => void;
  onLater: () => void;
}

export function WidgetPromptScreen({
  lang,
  widgetImageSrc,
  onContinue,
  onLater
}: WidgetPromptScreenProps) {
  const t = TRANSLATIONS[lang].widgetStep;

  return (
    <section className="relative z-10 flex flex-1 min-h-0 flex-col justify-between px-5 pb-2 pt-3">
      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-auto max-w-xs text-center text-[1.28rem] font-extrabold leading-snug tracking-tight text-white"
      >
        {t.title}
      </motion.h1>

      {/* Phone Mockup with smooth bottom fade transition */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, black 62%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, black 62%, transparent 100%)'
        }}
        className="mx-auto my-4 w-full max-w-[270px] rounded-t-[2.4rem] border-x-[3px] border-t-[3px] border-white/15 bg-gradient-to-b from-[#160f29] to-transparent px-5 pb-6 pt-6 shadow-[0_-10px_40px_rgba(124,58,237,0.18)]"
      >
        {/* Status bar notch hint */}
        <div className="mx-auto mb-5 h-1.5 w-14 rounded-full bg-white/15" />

        {/* Home screen grid */}
        <div className="grid grid-cols-3 gap-3">
          {/* 2x2 Featured Streak Widget */}
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="col-span-2 row-span-2 flex flex-col justify-between rounded-3xl border border-amber-300/45 bg-gradient-to-br from-[#6d28d9] via-[#9333ea] to-[#ea580c] p-3.5 shadow-[0_12px_30px_rgba(234,88,12,0.35)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xl leading-none">🔥</span>
              <span className="rounded-full bg-black/30 px-2 py-0.5 font-mono text-[0.72rem] font-black text-amber-200">
                1
              </span>
            </div>

            {/* Project image / mascot slot */}
            <div className="my-2 flex flex-1 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/30 bg-black/20 p-2">
              {widgetImageSrc ? (
                <img
                  src={widgetImageSrc}
                  alt="TIME CAPITAL"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-0.5 text-white/60">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="18" x="3" y="3" rx="3" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  <span className="text-[0.55rem] font-bold uppercase tracking-wider">
                    {lang === 'en' ? 'Project photo' : 'Місце під фото'}
                  </span>
                </div>
              )}
            </div>

            <div>
              <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-white/80">
                TIME CAPITAL
              </p>
              <p className="text-[0.82rem] font-black uppercase tracking-wide text-amber-200">
                1 {t.widgetLabel}
              </p>
            </div>
          </motion.div>

          {/* Placeholder app icons */}
          <div className="aspect-square rounded-2xl border border-white/8 bg-white/[0.05]" />
          <div className="aspect-square rounded-2xl border border-white/8 bg-white/[0.05]" />
          <div className="aspect-square rounded-2xl border border-white/8 bg-white/[0.05]" />
          <div className="aspect-square rounded-2xl border border-white/8 bg-white/[0.05]" />
          <div className="aspect-square rounded-2xl border border-white/8 bg-white/[0.05]" />
        </div>
      </motion.div>

      {/* Bottom CTAs */}
      <div className="shrink-0 space-y-2.5 pt-2">
        <button type="button" onClick={onContinue} className="tc-btn-primary">
          {t.continueBtn}
        </button>
        <button
          type="button"
          onClick={onLater}
          className="w-full cursor-pointer py-2 text-center text-[0.78rem] font-extrabold uppercase tracking-wider text-purple-300/80 transition-colors hover:text-white"
        >
          {t.laterBtn}
        </button>
      </div>
    </section>
  );
}
