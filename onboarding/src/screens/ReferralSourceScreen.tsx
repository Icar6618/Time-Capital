import { useState } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';

interface ReferralSourceScreenProps {
  lang: AppLanguage;
  onContinue: (source: string) => void;
}

export function ReferralSourceScreen({ lang, onContinue }: ReferralSourceScreenProps) {
  const t = TRANSLATIONS[lang].referralStep;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [customText, setCustomText] = useState('');

  const canContinue =
    selectedId !== null && (selectedId !== 'custom' || customText.trim().length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canContinue) return;
    const value =
      selectedId === 'custom'
        ? customText.trim()
        : t.options.find((o) => o.id === selectedId)?.label ?? '';
    onContinue(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative z-10 flex flex-1 min-h-0 flex-col justify-between px-5 pb-2 pt-3"
    >
      <div className="flex flex-1 min-h-0 flex-col">
        {/* Question bubble */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
          className="tc-card mb-5 p-4 text-center"
        >
          <h1 className="text-[1.18rem] font-extrabold leading-snug tracking-tight text-white">
            {t.question}
          </h1>
        </motion.div>

        {/* Options list */}
        <div className="flex flex-1 min-h-0 flex-col gap-2.5 overflow-y-auto pr-0.5">
          {t.options.map((opt, idx) => {
            const active = selectedId === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                onClick={() => setSelectedId(opt.id)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all ${
                  active
                    ? 'border-purple-400/80 bg-purple-600/25 shadow-[0_0_24px_rgba(168,85,247,0.3)]'
                    : 'border-white/12 bg-white/[0.04] hover:border-purple-400/40 hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg leading-none">{opt.icon}</span>
                  <span className="text-[0.94rem] font-bold text-white">{opt.label}</span>
                </div>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? 'border-purple-300 bg-purple-500 text-white'
                      : 'border-white/25 bg-transparent'
                  }`}
                >
                  {active && (
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
              </motion.button>
            );
          })}

          {selectedId === 'custom' && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="tc-field mt-1"
            >
              <input
                type="text"
                autoFocus
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={t.customPlaceholder}
                className="w-full bg-transparent text-[0.9rem] text-white placeholder:text-white/40 focus:outline-none"
              />
            </motion.div>
          )}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="shrink-0 pt-3">
        <button
          type="submit"
          disabled={!canContinue}
          className={`tc-btn-primary ${!canContinue ? 'opacity-45 cursor-not-allowed' : ''}`}
        >
          {t.continueBtn}
        </button>
      </div>
    </form>
  );
}
