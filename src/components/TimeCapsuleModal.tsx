import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { addMemoriesToArchive } from '../utils/memoryArchive';
import { FREE_LIMITS } from '../utils/freeLimits';
import { incrementTieredBadge } from '../data/tieredAchievements';
import { offloadMediaToDb } from '../utils/mediaStorage';

type CapsuleScenarioId = 'sprint' | 'equator' | 'year' | 'horizon';

interface CapsuleScenario {
  id: CapsuleScenarioId;
  title: string;
  durationLabel: string;
  days: number;
  dotColor: string;
  memoryText: string;
  fitText: string;
  freqText: string;
}

interface SealedCapsule {
  id: string;
  scenarioId: CapsuleScenarioId;
  scenarioTitle: string;
  dotColor: string;
  moodWord: string;
  message: string;
  photoUrl?: string | null;
  hasVoice?: boolean;
  createdAt: string;
  unlockAt: string;
  daysLeft: number;
}

interface TimeCapsuleModalProps {
  onClose: () => void;
}

const SCENARIOS: CapsuleScenario[] = [
  {
    id: 'sprint',
    title: 'Спринт',
    durationLabel: '3 місяці (90 днів)',
    days: 90,
    dotColor: '#10b981',
    memoryText:
      'За 90 днів забуваються дрібні побутові тривоги, емоції моменту та конкретні формулювання, але сам контекст життя ще зрозумілий.',
    fitText: 'Для тактичних цілей (освоїти звичку, закрити проєкт, вийти на новий рівень).',
    freqText:
      'Раз на квартал. Відкриваєш стару капсулу, оцінюєш прогрес і одразу запечатуєш нову.'
  },
  {
    id: 'equator',
    title: 'Екватор',
    durationLabel: '6 місяців',
    days: 180,
    dotColor: '#3b82f6',
    memoryText:
      'Півроку достатньо, щоб змінилися пріоритети, оточення та фінансовий масштаб, але ще памʼятаєш точку старту.',
    fitText: 'Для середньострокових проривів у карʼєрі, здоровʼї або бізнесі.',
    freqText: 'Двічі на рік — взимку та влітку.'
  },
  {
    id: 'year',
    title: 'Річний цикл',
    durationLabel: '1 рік',
    days: 365,
    dotColor: '#8b5cf6',
    memoryText:
      'За рік людина проживає всі сезони й десятки рішень. Лист самому собі через рік дає сильний ефект переосмислення.',
    fitText: 'Для головних річних цілей, підсумків року та особистої стратегії.',
    freqText: 'Раз на рік — на день народження або на початку року.'
  },
  {
    id: 'horizon',
    title: 'Далекий горизонт',
    durationLabel: '3–5 років',
    days: 365 * 3,
    dotColor: '#f59e0b',
    memoryText:
      'Через 3–5 років це вже послання іншій версії тебе — з іншим досвідом, капіталом і масштабом мислення.',
    fitText: 'Для великої місії, бачення життя та довгострокового капіталу.',
    freqText: 'Раз на кілька років у переломні моменти життя.'
  }
];

const STORAGE_CUSTOM_MOODS_KEY = 'tc3_capsule_custom_moods_v1';
const STORAGE_CAPSULES_KEY = 'tc3_time_capsules_v1';

function loadStoredCapsules(): SealedCapsule[] {
  try {
    const raw = localStorage.getItem(STORAGE_CAPSULES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const nowMs = Date.now();
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => {
        const rawScenario = String(item.scenarioId || 'year');
        const scenarioId: CapsuleScenarioId =
          rawScenario === 'sprint' || rawScenario === 'equator' || rawScenario === 'year' || rawScenario === 'horizon'
            ? rawScenario
            : 'year';
        const scenarioMeta = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[2];

        const createdIso =
          typeof item.createdAt === 'number'
            ? new Date(item.createdAt).toISOString()
            : typeof item.createdAt === 'string' && item.createdAt
              ? item.createdAt
              : new Date().toISOString();

        const unlockIso =
          typeof item.unlockAt === 'number'
            ? new Date(item.unlockAt).toISOString()
            : typeof item.unlockAt === 'string' && item.unlockAt
              ? item.unlockAt
              : new Date(nowMs + scenarioMeta.days * 86400000).toISOString();

        const diffDays = Math.max(0, Math.ceil((new Date(unlockIso).getTime() - nowMs) / 86400000));

        const titlePrefix = typeof item.title === 'string' && item.title.trim() ? `${item.title.trim()}\n\n` : '';
        const rawMessage = typeof item.message === 'string' ? item.message : '';
        const message =
          titlePrefix && !rawMessage.startsWith(titlePrefix.trim()) ? `${titlePrefix}${rawMessage}` : rawMessage;

        return {
          id: typeof item.id === 'string' && item.id ? item.id : `cap-migrated-${idx}`,
          scenarioId,
          scenarioTitle:
            typeof item.scenarioTitle === 'string' && item.scenarioTitle
              ? item.scenarioTitle
              : scenarioMeta.title,
          dotColor:
            typeof item.dotColor === 'string' && item.dotColor ? item.dotColor : scenarioMeta.dotColor,
          moodWord:
            typeof item.moodWord === 'string' && item.moodWord
              ? item.moodWord
              : typeof item.mood === 'string' && item.mood
                ? item.mood
                : 'Фокус',
          message,
          photoUrl: typeof item.photoUrl === 'string' ? item.photoUrl : null,
          hasVoice: Boolean(item.hasVoice),
          createdAt: createdIso,
          unlockAt: unlockIso,
          daysLeft: diffDays
        };
      });
  } catch {
    return [];
  }
}

const DEFAULT_MOOD_WORDS = [
  'Надія',
  'Виклик',
  'Рішучість',
  'Спокій',
  'Віра',
  'Вдячність',
  'Мрія',
  'Фокус'
];

function formatDateUk(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

export function TimeCapsuleModal({ onClose }: TimeCapsuleModalProps) {
  const [activeTab, setActiveTab] = useState<'list' | 'create'>('list');
  const [capsules, setCapsules] = useState<SealedCapsule[]>(loadStoredCapsules);
  const [openedCapsuleIds, setOpenedCapsuleIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tc3_opened_capsules_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CAPSULES_KEY, JSON.stringify(capsules));
    } catch {
      // ignore storage errors
    }
  }, [capsules]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteMedia, setConfirmDeleteMedia] = useState<
    | { kind: 'photo' }
    | { kind: 'video' }
    | { kind: 'voice' }
    | { kind: 'mood'; value: string }
    | null
  >(null);

  // Create form state
  const [selectedScenarioId, setSelectedScenarioId] = useState<CapsuleScenarioId>('sprint');
  const [expandedInfoId, setExpandedInfoId] = useState<CapsuleScenarioId | null>('sprint');
  const [customMoods, setCustomMoods] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_MOODS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [moodWord, setMoodWord] = useState<string>('Фокус');
  const [customMood, setCustomMood] = useState<string>('');
  const [messageTitle, setMessageTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);

  const allMoodWords = [...customMoods, ...DEFAULT_MOOD_WORDS];

  const handleAddCustomMood = () => {
    const clean = customMood.trim();
    if (!clean) return;
    if (!allMoodWords.includes(clean)) {
      if (customMoods.length >= FREE_LIMITS.maxCustomCategoriesPerModule) {
        setToastText(
          `🔒 Free-план: максимум ${FREE_LIMITS.maxCustomCategoriesPerModule} власні теги настрою`
        );
        window.setTimeout(() => setToastText(null), 2600);
        return;
      }
      const next = [clean, ...customMoods];
      setCustomMoods(next);
      try {
        localStorage.setItem(STORAGE_CUSTOM_MOODS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
    setMoodWord(clean);
    setCustomMood('');
    showToast(`Тег «${clean}» додано`);
  };

  const insertFormatSnippet = (snippet: string) => {
    setMessage((prev) => (prev ? `${prev}\n${snippet}` : snippet));
  };

  const showToast = (msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const handleToggleVoice = async () => {
    if (isRecording) {
      recorderRef.current?.stop();
      if (timerRef.current) window.clearInterval(timerRef.current);
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setVoiceUrl(URL.createObjectURL(blob));
        setRecordSec(0);
      };
      recorderRef.current = rec;
      rec.start();
      setIsRecording(true);
      setRecordSec(0);
      timerRef.current = window.setInterval(() => setRecordSec((s) => s + 1), 1000);
    } catch {
      setIsRecording(false);
      showToast('Не вдалося отримати доступ до мікрофона');
    }
  };

  const handleSealCapsule = async () => {
    if (capsules.length >= 2) {
      showToast('Досягнуто ліміт 2 капсули на місяць');
      return;
    }
    const cleanMessage = [messageTitle.trim(), message.trim()].filter(Boolean).join('\n\n');
    if (!cleanMessage && !photoUrl && !videoUrl && !voiceUrl) {
      showToast('Напишіть послання або додайте медіа');
      return;
    }

    const scenario = SCENARIOS.find((s) => s.id === selectedScenarioId) ?? SCENARIOS[0];
    const now = new Date();
    const unlock = new Date(now.getTime() + scenario.days * 24 * 60 * 60 * 1000);
    const finalMood = customMood.trim() || moodWord || 'Фокус';

    // Offload heavy media to IndexedDB so localStorage never overflows
    const [storedPhoto, storedVideo, storedVoice] = await Promise.all([
      offloadMediaToDb(photoUrl, 'cap_photo'),
      offloadMediaToDb(videoUrl, 'cap_video'),
      offloadMediaToDb(voiceUrl, 'cap_voice')
    ]);

    const next: SealedCapsule = {
      id: `cap-${Date.now()}`,
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      dotColor: scenario.dotColor,
      moodWord: finalMood,
      message: cleanMessage,
      photoUrl: storedPhoto,
      hasVoice: Boolean(storedVoice),
      createdAt: now.toISOString(),
      unlockAt: unlock.toISOString(),
      daysLeft: scenario.days
    };

    const mems: Parameters<typeof addMemoriesToArchive>[0] = [];
    if (storedPhoto) {
      mems.push({
        source: 'capsule',
        sourceTitle: `Капсула часу · ${finalMood}`,
        reflection: cleanMessage || undefined,
        mediaType: 'photo',
        mediaUrl: storedPhoto
      });
    }
    if (storedVideo) {
      mems.push({
        source: 'capsule',
        sourceTitle: `Капсула часу · ${finalMood}`,
        reflection: cleanMessage || undefined,
        mediaType: 'video',
        mediaUrl: storedVideo
      });
    }
    if (storedVoice) {
      mems.push({
        source: 'capsule',
        sourceTitle: `Капсула часу · ${finalMood}`,
        reflection: cleanMessage || undefined,
        mediaType: 'audio',
        mediaUrl: storedVoice
      });
    }
    addMemoriesToArchive(mems);

    setCapsules((prev) => [next, ...prev]);
    setVideoUrl(null);
    setMessageTitle('');
    setMessage('');
    setCustomMood('');
    setPhotoUrl(null);
    setVoiceUrl(null);
    setActiveTab('list');
    showToast(`Капсулу «${finalMood}» запечатано 🔒`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col bg-[#080412] text-white"
    >
      {/* Ambient Purple Glow */}
      <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header className="relative z-20 flex shrink-0 items-center gap-3 px-4 pb-2.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Назад"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/85 transition-colors hover:border-purple-400/50 hover:text-white"
        >
          <svg
            width="17"
            height="17"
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

        <div className="min-w-0">
          <h1 className="flex items-center gap-1.5 text-[1.15rem] font-extrabold tracking-tight text-white">
            <span>Капсула часу</span>
            <span className="text-purple-300">⏳</span>
          </h1>
          <p className="truncate text-[0.69rem] text-white/50">
            Напиши, запечатай, відпусти та забудь до моменту відкриття
          </p>
        </div>
      </header>

      {/* Segmented Switcher: Мої капсули (N) | + Створити нову */}
      <div className="relative z-20 shrink-0 px-4 pb-3 pt-1">
        <div className="grid grid-cols-2 rounded-full border border-white/10 bg-white/[0.04] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`cursor-pointer rounded-full py-2 text-[0.78rem] font-extrabold transition-all ${
              activeTab === 'list'
                ? 'border border-purple-300/55 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_18px_rgba(139,92,246,0.45)]'
                : 'text-white/55 hover:text-white'
            }`}
          >
            Мої капсули ({capsules.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`cursor-pointer rounded-full py-2 text-[0.78rem] font-extrabold transition-all ${
              activeTab === 'create'
                ? 'border border-purple-300/55 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_18px_rgba(139,92,246,0.45)]'
                : 'text-white/55 hover:text-white'
            }`}
          >
            + Створити нову
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-32">
        {activeTab === 'list' ? (
          capsules.length === 0 ? (
            <div className="tc-card mt-3 flex flex-col items-center space-y-4 px-5 py-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-purple-400/35 bg-purple-600/20 text-purple-200 shadow-[0_0_28px_rgba(139,92,246,0.28)]">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-[1.02rem] font-extrabold text-white">Капсул ще немає</h2>
                <p className="mx-auto max-w-[260px] text-[0.76rem] leading-relaxed text-white/55">
                  Оберіть сценарій (3 міс, 6 міс, 1 рік або 3–5 років) та залиште послання для
                  майбутнього себе.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('create')}
                className="tc-btn-primary py-3 text-[0.78rem]"
              >
                + Запечатати першу капсулу
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              {capsules.map((cap) => (
                <div key={cap.id} className="tc-card space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/20 text-purple-200">
                        🔒
                      </span>
                      <div>
                        <p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-purple-300">
                          Конверт • Слово-настрій
                        </p>
                        <h3 className="text-[1.02rem] font-extrabold text-white">
                          {cap.moodWord}
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(cap.id)}
                      aria-label="Видалити капсулу"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-xs text-white/50 hover:border-rose-400/50 hover:text-rose-300"
                    >
                      🗑
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[0.7rem]">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 font-bold text-white/85">
                      <span
                        style={{ backgroundColor: cap.dotColor }}
                        className="h-2 w-2 rounded-full"
                      />
                      {cap.scenarioTitle}
                    </span>
                    <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-2.5 py-1 font-mono font-bold text-purple-200">
                      Відкриється: {formatDateUk(cap.unlockAt)}
                    </span>
                    {cap.photoUrl && (
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-white/65">
                        🖼️ Фото
                      </span>
                    )}
                    {cap.hasVoice && (
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-white/65">
                        🎙️ Голос
                      </span>
                    )}
                  </div>

                  {cap.daysLeft === 0 ? (
                    openedCapsuleIds.includes(cap.id) ? (
                      <div className="space-y-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-3 text-[0.78rem] text-white/90">
                        <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-emerald-300">
                          💌 Лист із минулого відкрито
                        </p>
                        <p className="whitespace-pre-wrap leading-relaxed">{cap.message}</p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...openedCapsuleIds, cap.id];
                          setOpenedCapsuleIds(next);
                          try {
                            localStorage.setItem('tc3_opened_capsules_v1', JSON.stringify(next));
                          } catch {
                            // ignore
                          }
                          incrementTieredBadge('letter_from_past', 1);
                          showToast('💌 Капсулу часу відкрито!');
                        }}
                        className="w-full cursor-pointer rounded-2xl border border-emerald-400/50 bg-gradient-to-r from-emerald-500/25 to-purple-600/30 py-2.5 text-[0.78rem] font-black text-emerald-200 transition active:scale-95"
                      >
                        💌 Час настав! Відкрити капсулу
                      </button>
                    )
                  ) : (
                    <div className="rounded-2xl border border-dashed border-purple-400/25 bg-black/35 px-3.5 py-2.5 text-[0.72rem] text-white/50">
                      Запечатано {formatDateUk(cap.createdAt)} • залишилось {cap.daysLeft} днів до
                      відкриття
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ) : (
          /* Create New Capsule Form */
          <div className="space-y-4 pt-1">
            {/* Monthly Limit Pill */}
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-2.5">
              <span className="flex items-center gap-2 text-[0.78rem] font-semibold text-white/75">
                <span className="text-purple-300">🛡️</span>
                <span>Ліміт на створення капсул</span>
              </span>
              <span className="font-mono text-[0.8rem] font-extrabold text-white">
                {capsules.length} / 2 на міс.
              </span>
            </div>

            {/* 1. Scenario Selection */}
            <div className="space-y-2.5">
              <p className="px-1 text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
                1. Оберіть сценарій капсули
              </p>

              <div className="space-y-2">
                {SCENARIOS.map((sc) => {
                  const selected = selectedScenarioId === sc.id;
                  const infoOpen = expandedInfoId === sc.id;
                  return (
                    <div
                      key={sc.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedScenarioId(sc.id)}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition-all ${
                        selected
                          ? 'border-purple-400/65 bg-purple-600/12 shadow-[0_0_20px_rgba(139,92,246,0.2)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            style={{ backgroundColor: sc.dotColor }}
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                          />
                          <span className="text-[0.88rem] font-extrabold text-white">
                            {sc.title}
                          </span>
                          <span className="font-mono text-[0.74rem] text-white/45">
                            {sc.durationLabel}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedInfoId((curr) => (curr === sc.id ? null : sc.id));
                          }}
                          aria-label="Детальніше про сценарій"
                          className={`flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border text-[0.7rem] font-bold transition-colors ${
                            infoOpen
                              ? 'border-purple-300/60 bg-purple-500/25 text-white'
                              : 'border-white/20 text-white/55 hover:text-white'
                          }`}
                        >
                          i
                        </button>
                      </div>

                      {infoOpen && (
                        <div className="mt-3 space-y-2 border-t border-white/8 pt-3 text-[0.72rem] leading-relaxed text-white/65">
                          <p>
                            <strong className="text-white/90">Як працює з памʼяттю:</strong>{' '}
                            {sc.memoryText}
                          </p>
                          <p>
                            <strong className="text-white/90">Для чого підходить:</strong>{' '}
                            {sc.fitText}
                          </p>
                          <p>
                            <strong className="text-white/90">Як часто писати:</strong>{' '}
                            {sc.freqText}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Mood Word (Tags like Notes) */}
            <div className="tc-card space-y-3 p-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
                2. Одне слово-настрій (видно на конверті)
              </p>

              <div className="flex flex-wrap gap-2">
                {allMoodWords.map((word) => {
                  const active = !customMood.trim() && moodWord === word;
                  const isCustom = customMoods.includes(word);
                  return (
                    <div
                      key={word}
                      className={`inline-flex items-center gap-1 rounded-full border py-1.5 pl-3.5 text-[0.76rem] font-bold transition-all ${
                        isCustom ? 'pr-2' : 'pr-3.5'
                      } ${
                        active
                          ? 'border-purple-300/75 bg-purple-600/35 text-white shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                          : 'border-white/12 bg-white/[0.04] text-white/65 hover:text-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setMoodWord(word);
                          setCustomMood('');
                        }}
                        className="cursor-pointer"
                      >
                        {word}
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteMedia({ kind: 'mood', value: word })}
                          className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[0.68rem] text-white/60 hover:bg-black/30 hover:text-rose-300"
                          title="Видалити тег"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <div className="tc-field h-10 min-w-0 flex-1">
                  <input
                    type="text"
                    value={customMood}
                    onChange={(e) => setCustomMood(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomMood();
                      }
                    }}
                    placeholder="+ Своє слово або настрій..."
                    className="w-full bg-transparent text-[0.82rem] text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddCustomMood}
                  className="shrink-0 cursor-pointer rounded-2xl border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 px-3.5 text-[0.75rem] font-extrabold text-white"
                >
                  + Тег
                </button>
              </div>
            </div>

            {/* 3. Message to the Future (Notes-style block) */}
            <div className="tc-card space-y-3 p-4">
              <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
                3. Послання у майбутнє
              </p>

              {/* Notes-style Editor Box */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/45">
                <div className="flex items-center gap-1 border-b border-white/10 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => insertFormatSnippet('☐ ')}
                    title="Чекліст"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/65 hover:bg-white/10 hover:text-white"
                  >
                    ☑
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatSnippet('• ')}
                    title="Список"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/65 hover:bg-white/10 hover:text-white"
                  >
                    ≡
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatSnippet('## ')}
                    title="Заголовок"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[0.72rem] font-extrabold text-white/70 hover:bg-white/10 hover:text-white"
                  >
                    H2
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(
                        now.getMinutes()
                      ).padStart(2, '0')}`;
                      insertFormatSnippet(`[${stamp}] `);
                    }}
                    title="Вставити час"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/65 hover:bg-white/10 hover:text-white"
                  >
                    🕒
                  </button>
                </div>

                <div className="space-y-2 p-3.5">
                  <input
                    type="text"
                    value={messageTitle}
                    onChange={(e) => setMessageTitle(e.target.value)}
                    placeholder="Заголовок послання..."
                    className="w-full border-b border-white/8 bg-transparent pb-2 text-[0.98rem] font-extrabold text-white placeholder:text-white/35 focus:border-purple-400/50 focus:outline-none"
                  />
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Привіт, майбутній я! Зараз у моєму житті відбувається..."
                    className="w-full resize-none bg-transparent text-[0.85rem] leading-relaxed text-white placeholder:text-white/35 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end border-t border-white/6 px-3.5 py-1.5 text-[0.66rem] font-mono text-white/45">
                  {(messageTitle.length + message.length).toLocaleString('uk-UA')} / 10 000 симв.
                </div>
              </div>

              {/* Photo / Video / Voice previews with delete confirmations */}
              {(photoUrl || videoUrl || voiceUrl) && (
                <div className="space-y-2.5">
                  {photoUrl && (
                    <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-purple-400/45">
                      <img src={photoUrl} alt="Фото" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteMedia({ kind: 'photo' })}
                        className="absolute right-1 top-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/75 text-[0.65rem] text-white"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {videoUrl && (
                    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black">
                      <video src={videoUrl} controls className="max-h-40 w-full" />
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteMedia({ kind: 'video' })}
                        className="absolute right-2 top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/75 text-xs text-white"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {voiceUrl && (
                    <div className="flex items-center justify-between gap-2 rounded-2xl border border-purple-400/40 bg-purple-500/15 px-3 py-2 text-[0.74rem] font-bold text-purple-100">
                      <span>🎙️ Голосове записано</span>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteMedia({ kind: 'voice' })}
                        className="cursor-pointer text-white/60 hover:text-rose-300"
                      >
                        🗑
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Hidden file inputs: Gallery + Native Camera Photo + Native Camera Video */}
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = URL.createObjectURL(f);
                    if (f.type.startsWith('video/')) setVideoUrl(url);
                    else setPhotoUrl(url);
                  }
                  e.target.value = '';
                }}
                className="hidden"
              />
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setPhotoUrl(URL.createObjectURL(f));
                  e.target.value = '';
                }}
                className="hidden"
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                capture="environment"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setVideoUrl(URL.createObjectURL(f));
                  e.target.value = '';
                }}
                className="hidden"
              />

              {/* Notes-style 4-button Media Row */}
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex cursor-pointer items-center justify-center gap-1 rounded-full border border-white/12 bg-black/45 py-2 text-[0.7rem] font-bold text-white/85 hover:border-purple-400/40"
                >
                  <span>📎</span>
                  <span>Галерея</span>
                </button>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="flex cursor-pointer items-center justify-center gap-1 rounded-full border border-white/12 bg-black/45 py-2 text-[0.7rem] font-bold text-emerald-200 hover:border-emerald-400/40"
                >
                  <span>📷</span>
                  <span>Фото</span>
                </button>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="flex cursor-pointer items-center justify-center gap-1 rounded-full border border-white/12 bg-black/45 py-2 text-[0.7rem] font-bold text-sky-200 hover:border-sky-400/40"
                >
                  <span>🎥</span>
                  <span>Відео</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`flex cursor-pointer items-center justify-center gap-1 rounded-full border py-2 text-[0.7rem] font-bold transition-colors ${
                    isRecording
                      ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                      : 'border-white/12 bg-black/45 text-purple-200 hover:border-purple-400/40'
                  }`}
                >
                  <span>{isRecording ? '⏹️' : '🎙️'}</span>
                  <span>{isRecording ? `0:${String(recordSec).padStart(2, '0')}` : 'Голос'}</span>
                </button>
              </div>
            </div>

            {/* Warning + Seal CTA */}
            <p className="flex items-center justify-center gap-1.5 text-center text-[0.7rem] text-white/45">
              <span>🕒</span>
              <span>Після запечатування капсулу не можна редагувати — лише видалити</span>
            </p>

            <button
              type="button"
              onClick={handleSealCapsule}
              className="tc-btn-primary flex items-center justify-center gap-2 py-3.5 text-[0.8rem]"
            >
              <span>🔒</span>
              <span>Запечатати капсулу часу</span>
            </button>
          </div>
        )}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none absolute bottom-6 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-purple-400/45 bg-[#190c33]/95 px-4 py-2 text-[0.75rem] font-bold text-purple-100 shadow-lg backdrop-blur-md"
          >
            {toastText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Media / Mood Tag Confirmation */}
      <AnimatePresence>
        {confirmDeleteMedia && (
          <div
            className="fixed inset-0 z-[76] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setConfirmDeleteMedia(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-[330px] space-y-4 border-rose-400/35 bg-[#120724] p-5 text-center"
            >
              <p className="text-[0.95rem] font-extrabold text-white">Підтвердь видалення</p>
              <p className="text-[0.78rem] text-white/65">
                {confirmDeleteMedia.kind === 'photo'
                  ? 'Видалити прикріплене фото?'
                  : confirmDeleteMedia.kind === 'video'
                  ? 'Видалити прикріплене відео?'
                  : confirmDeleteMedia.kind === 'voice'
                  ? 'Видалити голосовий запис?'
                  : `Видалити тег настрою «${confirmDeleteMedia.value}»?`}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteMedia(null)}
                  className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/80 hover:text-white"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirmDeleteMedia.kind === 'photo') setPhotoUrl(null);
                    else if (confirmDeleteMedia.kind === 'video') setVideoUrl(null);
                    else if (confirmDeleteMedia.kind === 'voice') setVoiceUrl(null);
                    else if (confirmDeleteMedia.kind === 'mood') {
                      const next = customMoods.filter((m) => m !== confirmDeleteMedia.value);
                      setCustomMoods(next);
                      try {
                        localStorage.setItem(STORAGE_CUSTOM_MOODS_KEY, JSON.stringify(next));
                      } catch {
                        // ignore
                      }
                      if (moodWord === confirmDeleteMedia.value) setMoodWord('Фокус');
                    }
                    setConfirmDeleteMedia(null);
                  }}
                  className="cursor-pointer rounded-full border border-rose-400/60 bg-rose-500/25 py-2.5 text-[0.78rem] font-extrabold text-rose-200 hover:bg-rose-500/35"
                >
                  Видалити
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {confirmDeleteId && (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setConfirmDeleteId(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-xs space-y-4 p-5 text-center"
            >
              <p className="text-[1rem] font-extrabold text-white">Видалити капсулу часу?</p>
              <p className="text-[0.76rem] text-white/55">
                Послання у майбутнє буде безповоротно видалено.
              </p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="tc-btn-secondary flex-1 !px-2 !tracking-normal py-2.5 text-[0.75rem]"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCapsules((prev) => prev.filter((c) => c.id !== confirmDeleteId));
                    setConfirmDeleteId(null);
                  }}
                  className="flex-1 cursor-pointer rounded-full border border-rose-400/50 bg-rose-500/25 py-2.5 text-[0.75rem] font-extrabold uppercase text-rose-200 hover:bg-rose-500/40"
                >
                  Видалити
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
