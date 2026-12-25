import { useState } from 'react';
import { motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from '../i18n';
import {
  getUserPrimaryGoal,
  PRIMARY_GOALS,
  setUserPrimaryGoal,
  type UserPrimaryGoal
} from '../../../src/utils/progressiveDisclosure';
import {
  connectGoogleCalendarOAuth,
  parseIcsEvents
} from '../../../src/utils/googleCalendarSync';

interface ProfileCreatedScreenProps {
  lang: AppLanguage;
  onContinue: () => void;
}

export function ProfileCreatedScreen({ lang, onContinue }: ProfileCreatedScreenProps) {
  const t = TRANSLATIONS[lang].profileCreatedStep;
  const [selectedGoal, setSelectedGoal] = useState<UserPrimaryGoal>(() => getUserPrimaryGoal());
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleImportIcs = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseIcsEvents(text);
      if (parsed.length === 0) {
        setImportStatus('У файлі .ics не знайдено подій');
        return;
      }
      const key = 'tc3_schedule_tasks_v1';
      const raw = localStorage.getItem(key);
      const existing = raw ? JSON.parse(raw) : [];
      localStorage.setItem(key, JSON.stringify([...existing, ...parsed]));
      setImportStatus(`Імпортовано ${parsed.length} подій у Розклад ✓`);
    } catch {
      setImportStatus('Не вдалося імпортувати .ics');
    }
  };

  const handleImportNotes = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const key = 'tc3_quick_notes_v1';
      const raw = localStorage.getItem(key);
      const existing = raw ? JSON.parse(raw) : [];
      const added: Array<{
        id: string;
        title: string;
        text: string;
        tag: string;
        isPinned: boolean;
        createdAt: string;
      }> = [];
      const nowTime = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const content = (await f.text()).trim();
        if (!content) continue;
        added.push({
          id: `onb-note-${Date.now()}-${i}`,
          title: f.name.replace(/\.(txt|md)$/i, ''),
          text: content,
          tag: 'Нотатка',
          isPinned: false,
          createdAt: nowTime
        });
      }
      if (added.length > 0) {
        localStorage.setItem(key, JSON.stringify([...added, ...existing]));
        setImportStatus(`Імпортовано ${added.length} нотаток ✓`);
      }
    } catch {
      setImportStatus('Не вдалося імпортувати нотатки');
    }
  };

  return (
    <section className="relative z-10 flex flex-1 min-h-0 flex-col justify-between px-5 pb-2 pt-4">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {/* Celebratory Green Checkmark Emblem (on top) */}
        <div className="relative mb-7 flex h-32 w-32 items-center justify-center">
          <div className="pointer-events-none absolute inset-0 rounded-full bg-emerald-500/25 blur-2xl" />

          <motion.span
            animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-2 top-2 text-lg text-emerald-300"
          >
            ✦
          </motion.span>
          <motion.span
            animate={{ scale: [1.1, 0.8, 1.1], opacity: [0.9, 0.45, 0.9] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            className="absolute right-2 top-3 text-xl text-purple-300"
          >
            ✦
          </motion.span>
          <motion.span
            animate={{ scale: [0.8, 1.15, 0.8], opacity: [0.5, 0.95, 0.5] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            className="absolute bottom-3 right-3 text-base text-emerald-200"
          >
            ✦
          </motion.span>

          <motion.div
            initial={{ scale: 0.65, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, y: [0, -5, 0] }}
            transition={{
              scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
            }}
            className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-emerald-400/45 bg-gradient-to-b from-emerald-500/30 to-emerald-900/60 shadow-[0_14px_40px_rgba(16,185,129,0.4)] backdrop-blur-xl"
          >
            <svg
              width="44"
              height="44"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4ade80"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </motion.div>
        </div>

        {/* Glass Card (without bottom diamond pointer) */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="tc-card w-full max-w-xs space-y-4 p-5 shadow-[0_12px_36px_rgba(124,58,237,0.28)]"
        >
          <h1 className="text-[1.18rem] font-extrabold leading-snug tracking-tight text-white">
            {t.title}
          </h1>

          <div className="space-y-2 border-t border-white/10 pt-3">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-300">
              {lang === 'en'
                ? '🎯 Pick your main focus'
                : lang === 'ja'
                  ? '🎯 メインの目標を選択'
                  : '🎯 Обери свою головну мету'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {PRIMARY_GOALS.map((g) => {
                const active = selectedGoal === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setSelectedGoal(g.id);
                      setUserPrimaryGoal(g.id);
                    }}
                    className={`cursor-pointer rounded-xl border px-2 py-2.5 text-center transition-all ${
                      active
                        ? 'border-purple-400 bg-purple-600/35 text-white shadow-[0_0_12px_rgba(168,85,247,0.35)]'
                        : 'border-white/10 bg-black/25 text-white/70 hover:border-white/25'
                    }`}
                  >
                    <span className="block text-lg leading-none">{g.emoji}</span>
                    <span className="mt-1 block text-[0.72rem] font-extrabold">{g.label}</span>
                  </button>
                );
              })}
            </div>

            {(() => {
              const activeGoal = PRIMARY_GOALS.find((g) => g.id === selectedGoal) ?? PRIMARY_GOALS[0];
              return (
                <div className="space-y-1.5 rounded-xl border border-purple-400/25 bg-purple-500/10 px-3 py-2 text-left">
                  <p className="text-[0.68rem] font-bold text-purple-100">
                    {activeGoal.emoji} {activeGoal.label}: <span className="font-normal text-white/80">{activeGoal.subtitle}</span>
                  </p>
                  <p className="text-[0.64rem] leading-snug text-white/65">
                    {lang === 'en'
                      ? '💡 You never lose any modules — all extra tools stay in the «More» tab and can be unlocked anytime in 1 tap (or automatically at Level 3).'
                      : lang === 'ja'
                        ? '💡 他のモジュールが消えることはありません。「その他」タブからいつでも1タップで全機能を開放できます（レベル3で自動開放）。'
                        : '💡 Ти не втрачаєш жодної функції: усі додаткові модулі зберігаються у вкладці «Ще» і відкриваються в 1 клік у будь-який момент (або автоматично на 3 рівні).'}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* Optional Quick Import: Calendar & Notes */}
          <div className="space-y-2 border-t border-white/10 pt-3">
            <p className="text-[0.66rem] font-extrabold uppercase tracking-wider text-purple-200/80">
              {lang === 'en'
                ? 'Sync your data (optional)'
                : lang === 'ja'
                  ? 'データを取り込む（任意）'
                  : 'Перенести свої дані (необов’язково)'}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  const { error } = await connectGoogleCalendarOAuth();
                  if (error) setImportStatus(error);
                }}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] px-2 py-2 text-[0.66rem] font-bold text-white/90 hover:bg-white/[0.12]"
              >
                Google Cal
              </button>
              <label className="flex cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-2 py-2 text-[0.66rem] font-bold text-white/90 hover:bg-white/[0.12]">
                <span>Файл .ics</span>
                <input
                  type="file"
                  accept=".ics,text/calendar"
                  className="hidden"
                  onChange={(e) => {
                    handleImportIcs(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
              <label className="flex cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-2 py-2 text-[0.66rem] font-bold text-white/90 hover:bg-white/[0.12]">
                <span>Нотатки</span>
                <input
                  type="file"
                  accept=".txt,.md,text/plain"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    handleImportNotes(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            {importStatus && (
              <p className="text-[0.68rem] font-semibold text-emerald-300">{importStatus}</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <div className="shrink-0 pt-3">
        <button type="button" onClick={onContinue} className="tc-btn-primary">
          {t.continueBtn}
        </button>
      </div>
    </section>
  );
}
