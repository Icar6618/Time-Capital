import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ALL_LANGUAGES,
  getAppLanguage,
  LANGUAGE_REGIONS,
  setAppLanguage,
  type SupportedLangCode
} from '../utils/appLanguage';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

interface LanguagePickerScreenProps {
  mode: 'startup' | 'settings';
  onComplete: (code: SupportedLangCode) => void;
  onBack?: () => void;
}

const AVAILABLE_LANGS = new Set<SupportedLangCode>(['en', 'uk', 'ja']);

export function LanguagePickerScreen({
  mode,
  onComplete,
  onBack
}: LanguagePickerScreenProps) {
  const [selected, setSelected] = useState<SupportedLangCode>(() =>
    mode === 'startup' ? 'en' : getAppLanguage()
  );

  const handleSelect = (code: SupportedLangCode) => {
    if (!AVAILABLE_LANGS.has(code)) return;
    setSelected(code);
    playAppSound('tap');
    triggerHaptic('light');
    if (mode === 'settings') {
      setAppLanguage(code);
      onComplete(code);
    }
  };

  const handleConfirmStartup = () => {
    setAppLanguage(selected);
    playAppSound('success');
    triggerHaptic('medium');
    onComplete(selected);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: mode === 'settings' ? 24 : 0 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: mode === 'settings' ? 24 : 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[75] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-12 h-60 w-60 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        {mode === 'settings' && onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Назад"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90 hover:bg-white/[0.1]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        ) : (
          <span className="w-9" />
        )}

        <h1 className="truncate text-[1.02rem] font-extrabold tracking-tight text-white">
          {mode === 'startup' ? '🌐 Choose your app language' : '🌐 Мова / Language'}
        </h1>

        <span className="w-9" />
      </header>

      {/* Subtitle */}
      {mode === 'startup' && (
        <div className="relative z-10 px-4 pt-3">
          <p className="text-center text-[0.78rem] text-white/65">
            Select your app language: <strong className="text-white">English</strong>,{' '}
            <strong className="text-white">Українська</strong>, or{' '}
            <strong className="text-white">日本語</strong>.
          </p>
        </div>
      )}

      {/* Regional Language List (only active languages shown; others archived in appLanguage.ts) */}
      <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-6 pt-3">
        {LANGUAGE_REGIONS.map((region) => {
          const langs = region.codes
            .filter((c) => AVAILABLE_LANGS.has(c))
            .map((c) => ALL_LANGUAGES.find((l) => l.code === c)!);
          if (langs.length === 0) return null;

          return (
            <div key={region.id} className="space-y-1.5">
              <p className="px-1 text-[0.66rem] font-extrabold uppercase tracking-widest text-purple-300/80">
                {region.title}
              </p>
              <div className="tc-card divide-y divide-white/8 overflow-hidden">
                {langs.map((lang) => {
                  const isAvailable = AVAILABLE_LANGS.has(lang.code);
                  const active = isAvailable && selected === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => handleSelect(lang.code)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                        !isAvailable
                          ? 'cursor-not-allowed opacity-45'
                          : active
                            ? 'cursor-pointer bg-purple-600/25'
                            : 'cursor-pointer hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="text-xl leading-none">{lang.flag}</span>
                        <div className="min-w-0">
                          <p className="truncate text-[0.88rem] font-extrabold text-white">
                            {lang.nativeName}
                          </p>
                          <p className="truncate text-[0.68rem] text-white/50">
                            {lang.englishName}
                          </p>
                        </div>
                      </div>
                      {isAvailable ? (
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-black ${
                            active
                              ? 'border-purple-300 bg-purple-500 text-white'
                              : 'border-white/20 bg-transparent text-transparent'
                          }`}
                        >
                          ✓
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[0.66rem] font-bold text-white/60">
                          🔒 Locked
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Startup Continue CTA */}
      {mode === 'startup' && (
        <div className="relative z-10 shrink-0 border-t border-white/10 bg-[#080412]/95 px-4 pb-6 pt-3 backdrop-blur-md">
          <button
            type="button"
            onClick={handleConfirmStartup}
            className="tc-btn-primary py-3.5 text-[0.84rem]"
          >
            Continue →
          </button>
        </div>
      )}
    </motion.div>
  );
}
