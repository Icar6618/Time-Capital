import { useRef, useState } from 'react';
import { motion } from 'framer-motion';

type Difficulty = 'Легкий' | 'Середній' | 'Складний' | 'Екстремальний';
type Theme = 'Фокус' | 'Нотатки' | 'Звички' | "Здоров'я" | 'Фінанси';

interface ChallengeMission {
  id: string;
  title: string;
  confirmed: boolean;
}

interface ChallengeItem {
  id: string;
  title: string;
  desc: string;
  icon: string;
  theme: Theme;
  difficulty: Difficulty;
  basicsTime: string;
  masteryTime: string;
  missions: ChallengeMission[];
  rewardXp: number;
  rewardTime: number;
  claimed: boolean;
}

interface ChallengesViewProps {
  onClaimReward: (xp: number, time: number) => void;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Легкий: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  Середній: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
  Складний: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  Екстремальний: 'border-rose-400/40 bg-rose-500/15 text-rose-300'
};

const INITIAL_CHALLENGES: ChallengeItem[] = [
  {
    id: 'c-1',
    title: 'Перша нотатка дня',
    desc: 'Опануй швидку фіксацію думок та ідей',
    icon: '✍️',
    theme: 'Нотатки',
    difficulty: 'Легкий',
    basicsTime: '5 хв',
    masteryTime: '3 дні',
    missions: [
      { id: 'm1', title: 'Створити нотатку з тегом', confirmed: true },
      { id: 'm2', title: 'Додати чекбокс або список', confirmed: false },
      { id: 'm3', title: 'Прикріпити фото або голос', confirmed: false }
    ],
    rewardXp: 50,
    rewardTime: 25,
    claimed: false
  },
  {
    id: 'c-2',
    title: 'Глибокий фокус',
    desc: 'Навчись тримати концентрацію без відволікань',
    icon: '🎯',
    theme: 'Фокус',
    difficulty: 'Середній',
    basicsTime: '45 хв',
    masteryTime: '14 днів',
    missions: [
      { id: 'm1', title: 'Запланувати блок у розкладі', confirmed: false },
      { id: 'm2', title: 'Вимкнути сповіщення на 45 хв', confirmed: false },
      { id: 'm3', title: 'Завершити блок і зафіксувати підсумок', confirmed: false }
    ],
    rewardXp: 120,
    rewardTime: 60,
    claimed: false
  },
  {
    id: 'c-3',
    title: 'Тиждень без пропусків',
    desc: 'Закріпи щоденну звичку роботи над капіталом часу',
    icon: '🔥',
    theme: 'Звички',
    difficulty: 'Складний',
    basicsTime: '2 год',
    masteryTime: '21 день',
    missions: [
      { id: 'm1', title: 'Виконати 1 завдання 3 дні поспіль', confirmed: false },
      { id: 'm2', title: 'Зберегти вогник серії на вихідних', confirmed: false },
      { id: 'm3', title: 'Досягти 7-денної серії без заморозок', confirmed: false }
    ],
    rewardXp: 250,
    rewardTime: 150,
    claimed: false
  },
  {
    id: 'c-4',
    title: 'Енергія ранку',
    desc: 'Системний старт дня для максимальної продуктивності',
    icon: '⚡',
    theme: "Здоров'я",
    difficulty: 'Середній',
    basicsTime: '30 хв',
    masteryTime: '10 днів',
    missions: [
      { id: 'm1', title: 'Прокинутись у запланований час', confirmed: false },
      { id: 'm2', title: 'Провести 15 хв без телефону зранку', confirmed: false },
      { id: 'm3', title: 'Скласти план дня до 09:30', confirmed: false }
    ],
    rewardXp: 140,
    rewardTime: 70,
    claimed: false
  },
  {
    id: 'c-5',
    title: 'Фінансова дисципліна',
    desc: 'Контроль ресурсів, часу та прибутку',
    icon: '🏆',
    theme: 'Фінанси',
    difficulty: 'Екстремальний',
    basicsTime: '3 год',
    masteryTime: '30 днів',
    missions: [
      { id: 'm1', title: 'Записати всі витрати за тиждень', confirmed: false },
      { id: 'm2', title: 'Визначити 3 найефективніші години дня', confirmed: false },
      { id: 'm3', title: 'Виконати місячний план фокус-блоків', confirmed: false }
    ],
    rewardXp: 500,
    rewardTime: 350,
    claimed: false
  }
];

const THEMES: Array<'Усі' | Theme> = ['Усі', 'Фокус', 'Нотатки', 'Звички', "Здоров'я", 'Фінанси'];
const DIFFICULTIES: Array<'Усі' | Difficulty> = [
  'Усі',
  'Легкий',
  'Середній',
  'Складний',
  'Екстремальний'
];

export function ChallengesView({ onClaimReward }: ChallengesViewProps) {
  const [challenges, setChallenges] = useState<ChallengeItem[]>(INITIAL_CHALLENGES);
  const [themeFilter, setThemeFilter] = useState<'Усі' | Theme>('Усі');
  const [diffFilter, setDiffFilter] = useState<'Усі' | Difficulty>('Усі');

  const [proofTarget, setProofTarget] = useState<{
    challengeId: string;
    missionId: string;
    missionTitle: string;
  } | null>(null);
  const [proofs, setProofs] = useState<
    Array<{ id: string; kind: 'image' | 'video' | 'audio'; url: string; label: string }>
  >([]);
  const [proofNote, setProofNote] = useState('');
  const [verificationToast, setVerificationToast] = useState(false);
  const [celebrationReward, setCelebrationReward] = useState<{
    title: string;
    xp: number;
    time: number;
  } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);

  const handleOpenProof = (challengeId: string, mission: ChallengeMission) => {
    if (mission.confirmed) return;
    setProofs([]);
    setProofNote('');
    setProofTarget({ challengeId, missionId: mission.id, missionTitle: mission.title });
  };

  const handleConfirmWithProof = () => {
    if (!proofTarget || proofs.length === 0) return;
    setChallenges((prev) =>
      prev.map((c) => {
        if (c.id !== proofTarget.challengeId) return c;
        return {
          ...c,
          missions: c.missions.map((m) =>
            m.id === proofTarget.missionId ? { ...m, confirmed: true } : m
          )
        };
      })
    );
    setProofTarget(null);
    setProofs([]);
    setProofNote('');
    setVerificationToast(true);
  };

  const handleToggleAudioProof = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setProofs((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            kind: 'audio',
            url: URL.createObjectURL(blob),
            label: `Аудіофіксація 0:${String(recordSec).padStart(2, '0')}`
          }
        ]);
        setRecordSec(0);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSec(0);
      recordTimerRef.current = window.setInterval(() => setRecordSec((s) => s + 1), 1000);
    } catch {
      setIsRecording(false);
    }
  };

  const handleClaim = (item: ChallengeItem) => {
    const confirmedCount = item.missions.filter((m) => m.confirmed).length;
    if (item.claimed || confirmedCount < item.missions.length) return;
    setChallenges((prev) => prev.map((c) => (c.id === item.id ? { ...c, claimed: true } : c)));
    setCelebrationReward({
      title: item.title,
      xp: item.rewardXp,
      time: item.rewardTime
    });
    onClaimReward(item.rewardXp, item.rewardTime);
  };

  const visible = challenges.filter(
    (c) =>
      (themeFilter === 'Усі' || c.theme === themeFilter) &&
      (diffFilter === 'Усі' || c.difficulty === diffFilter)
  );

  return (
    <div className="flex flex-col gap-3 pb-2">
      <div className="flex items-center justify-between px-1">
        <h1 className="text-[1.15rem] font-extrabold tracking-tight text-white">Виклики</h1>
      </div>

      {/* Filters */}
      <div className="tc-card space-y-2 p-3">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {THEMES.map((t) => {
            const active = themeFilter === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setThemeFilter(t)}
                className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[0.7rem] font-bold transition-all ${
                  active
                    ? 'border-purple-300/60 bg-purple-600/45 text-white'
                    : 'border-white/12 bg-white/[0.04] text-white/60 hover:text-white'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {DIFFICULTIES.map((d) => {
            const active = diffFilter === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[0.68rem] font-bold transition-all ${
                  active
                    ? 'border-amber-300/60 bg-amber-500/25 text-amber-200'
                    : 'border-white/10 bg-white/[0.03] text-white/55 hover:text-white'
                }`}
              >
                {d === 'Усі' ? 'Будь-яка складність' : d}
              </button>
            );
          })}
        </div>
      </div>

      {/* Challenges List */}
      <div className="space-y-2.5">
        {visible.length === 0 ? (
          <div className="tc-card p-6 text-center text-[0.82rem] text-white/50">
            За обраними фільтрами викликів немає.
          </div>
        ) : (
          visible.map((item) => {
            const confirmedCount = item.missions.filter((m) => m.confirmed).length;
            const totalMissions = item.missions.length;
            const pct = Math.round((confirmedCount / totalMissions) * 100);
            const canClaim = confirmedCount === totalMissions && !item.claimed;

            return (
              <div key={item.id} className="tc-card space-y-3 p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[0.64rem] font-extrabold ${
                      DIFFICULTY_STYLES[item.difficulty]
                    }`}
                  >
                    {item.difficulty}
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/[0.05] px-2 py-0.5 text-[0.64rem] font-bold text-white/75">
                    {item.theme}
                  </span>
                  <span className="rounded-full border border-white/10 bg-black/40 px-2 py-0.5 font-mono text-[0.62rem] text-white/65">
                    Основи: {item.basicsTime}
                  </span>
                  <span className="rounded-full border border-purple-400/25 bg-purple-500/10 px-2 py-0.5 font-mono text-[0.62rem] text-purple-200">
                    Напрямок: ~{item.masteryTime}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-600/20 text-xl">
                      {item.icon}
                    </span>
                    <div>
                      <p className="text-[0.94rem] font-extrabold text-white">{item.title}</p>
                      <p className="text-[0.74rem] text-white/55">{item.desc}</p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[0.76rem] font-extrabold text-purple-200">
                    {confirmedCount}/{totalMissions}
                  </span>
                </div>

                {/* 3 Confirmable Missions */}
                <div className="space-y-1.5 rounded-2xl border border-white/8 bg-black/35 p-2.5">
                  {item.missions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      disabled={item.claimed || m.confirmed}
                      onClick={() => handleOpenProof(item.id, m)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-white/[0.04]"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[0.62rem] font-black ${
                            m.confirmed
                              ? 'border-emerald-400 bg-emerald-500 text-black'
                              : 'border-white/30 bg-transparent'
                          }`}
                        >
                          {m.confirmed && '✓'}
                        </span>
                        <span
                          className={`text-[0.76rem] font-semibold ${
                            m.confirmed ? 'text-white/50 line-through' : 'text-white/90'
                          }`}
                        >
                          {m.title}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 text-[0.64rem] font-extrabold uppercase ${
                          m.confirmed ? 'text-emerald-300' : 'text-purple-300/80'
                        }`}
                      >
                        {m.confirmed ? 'Підтверджено' : 'Підтвердити'}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-400 to-amber-300 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[0.7rem] font-extrabold">
                    <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-purple-200">
                      +{item.rewardXp} XP
                    </span>
                    <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-amber-300">
                      +{item.rewardTime} $TIME
                    </span>
                  </div>

                  {item.claimed ? (
                    <span className="text-[0.72rem] font-extrabold uppercase text-emerald-300">
                      ✓ Завершено
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canClaim}
                      onClick={() => handleClaim(item)}
                      className={`rounded-full px-3 py-1.5 text-[0.72rem] font-extrabold transition-all ${
                        canClaim
                          ? 'cursor-pointer bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-[0_0_16px_rgba(139,92,246,0.5)] hover:brightness-110'
                          : 'cursor-not-allowed bg-white/10 text-white/40'
                      }`}
                    >
                      Забрати
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Proof-of-Completion Modal */}
      {proofTarget && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 px-3 backdrop-blur-md"
          onClick={() => setProofTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-card flex min-h-[420px] w-full max-w-[420px] flex-col justify-between gap-3.5 p-5"
          >
            <div>
              <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-300">
                Підтвердження виконання
              </p>
              <h2 className="mt-1 text-[1rem] font-extrabold text-white">
                {proofTarget.missionTitle}
              </h2>
            </div>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setProofs((prev) => [
                    ...prev,
                    {
                      id: `img-${Date.now()}`,
                      kind: 'image',
                      url: URL.createObjectURL(file),
                      label: file.name
                    }
                  ]);
                }
              }}
              className="hidden"
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setProofs((prev) => [
                    ...prev,
                    {
                      id: `vid-${Date.now()}`,
                      kind: 'video',
                      url: URL.createObjectURL(file),
                      label: file.name
                    }
                  ]);
                }
              }}
              className="hidden"
            />

            {/* 1. Media Preview (on top, square tiles for photo/video) */}
            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {proofs.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {proofs.map((item) =>
                    item.kind === 'audio' ? (
                      <div
                        key={item.id}
                        className="relative flex w-full items-center justify-between rounded-2xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2"
                      >
                        <span className="text-[0.76rem] font-bold text-emerald-300">
                          ✓ {item.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => setProofs((p) => p.filter((x) => x.id !== item.id))}
                          className="cursor-pointer text-xs text-white/70 hover:text-white"
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <div
                        key={item.id}
                        className="relative aspect-square h-24 w-24 overflow-hidden rounded-2xl border border-emerald-400/40 bg-black/50"
                      >
                        <button
                          type="button"
                          onClick={() => setProofs((p) => p.filter((x) => x.id !== item.id))}
                          className="absolute right-1 top-1 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/75 text-xs text-white"
                        >
                          ×
                        </button>
                        {item.kind === 'image' ? (
                          <img
                            src={item.url}
                            alt="Proof"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <video src={item.url} controls className="h-full w-full object-cover" />
                        )}
                      </div>
                    )
                  )}
                </div>
              ) : (
                <div className="flex aspect-square h-24 w-24 items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/[0.03] text-center text-[0.65rem] font-semibold text-white/45">
                  Фото / Відео
                </div>
              )}
            </div>

            {/* 2. Description / Note input */}
            <textarea
              rows={2}
              value={proofNote}
              onChange={(e) => setProofNote(e.target.value)}
              placeholder="Додай опис або коментар до виконання..."
              className="w-full resize-none rounded-2xl border border-white/12 bg-black/45 p-3 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/50 focus:outline-none"
            />

            {/* 3. Media Action Buttons (below) */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-white/12 bg-black/45 py-2.5 text-[0.72rem] font-bold text-white/85 hover:border-purple-400/50"
              >
                <span>📷</span>
                <span>Фото</span>
              </button>
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-white/12 bg-black/45 py-2.5 text-[0.72rem] font-bold text-emerald-200 hover:border-emerald-400/50"
              >
                <span>🎥</span>
                <span>Відео</span>
              </button>
              <button
                type="button"
                onClick={handleToggleAudioProof}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border py-2.5 text-[0.72rem] font-bold ${
                  isRecording
                    ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                    : 'border-white/12 bg-black/45 text-purple-200 hover:border-purple-400/50'
                }`}
              >
                <span>{isRecording ? '⏹️' : '🎙️'}</span>
                <span>{isRecording ? `0:${String(recordSec).padStart(2, '0')}` : 'Аудіо'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setProofTarget(null)}
                className="tc-btn-secondary w-full !px-2 !py-2.5 !text-[0.7rem] !tracking-normal"
              >
                Скасувати
              </button>
              <button
                type="button"
                disabled={proofs.length === 0}
                onClick={handleConfirmWithProof}
                className={`tc-btn-primary w-full !px-2 !py-2.5 !text-[0.7rem] !tracking-normal ${
                  proofs.length === 0 ? 'cursor-not-allowed opacity-45' : ''
                }`}
              >
                Підтвердити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verification Message Modal */}
      {verificationToast && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 px-5 backdrop-blur-sm">
          <div className="tc-card relative w-full max-w-xs space-y-3 border-purple-400/60 bg-[#140c28]/95 p-5 text-center shadow-[0_12px_40px_rgba(124,58,237,0.5)]">
            <button
              type="button"
              onClick={() => setVerificationToast(false)}
              aria-label="Закрити"
              className="absolute right-3 top-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-sm text-white/75 hover:text-white"
            >
              ×
            </button>
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-purple-400/40 bg-purple-500/20 text-xl">
              ⏳
            </div>
            <p className="text-[0.84rem] font-semibold leading-relaxed text-purple-100">
              Ми перевіряємо, як було виконане завдання. Ви можете поки робити наступне, ми
              повідомимо, якщо щось пішло не так.
            </p>
            <button
              type="button"
              onClick={() => setVerificationToast(false)}
              className="tc-btn-primary py-2.5 text-[0.74rem]"
            >
              Зрозуміло
            </button>
          </div>
        </div>
      )}

      {/* Celebratory Reward Animation Modal */}
      {celebrationReward && (
        <div className="fixed inset-0 z-[90] mx-auto flex max-w-[430px] flex-col justify-between bg-[#080412]/95 px-5 pb-6 pt-10 text-white backdrop-blur-md">
          <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/25 blur-3xl" />

          <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
            <div className="relative mb-6 flex h-32 w-32 items-center justify-center">
              <motion.span
                animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="absolute left-2 top-3 text-lg text-amber-300"
              >
                ✦
              </motion.span>
              <motion.span
                animate={{ scale: [1, 0.8, 1], opacity: [0.9, 0.45, 0.9] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 0.4 }}
                className="absolute right-3 top-1 text-xl text-purple-300"
              >
                ✦
              </motion.span>
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, y: [0, -6, 0] }}
                transition={{
                  scale: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                }}
                className="flex h-24 w-24 items-center justify-center rounded-3xl border border-purple-300/40 bg-gradient-to-b from-[#9d6bff]/45 to-[#4c1d95]/75 text-5xl shadow-[0_14px_40px_rgba(139,92,246,0.55)]"
              >
                ⚡
              </motion.div>
            </div>

            <h2 className="text-[1.45rem] font-extrabold tracking-tight text-amber-300">
              Виклик виконано!
            </h2>
            <p className="mt-1 text-[0.84rem] text-white/70">{celebrationReward.title}</p>

            <div className="mt-6 grid w-full max-w-xs grid-cols-2 gap-3">
              <div className="overflow-hidden rounded-2xl border border-purple-400/45 bg-black/50">
                <div className="bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] py-1.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-white">
                  ДОСВІД
                </div>
                <div className="py-4 font-mono text-[1.2rem] font-black text-white">
                  +{celebrationReward.xp} XP
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-amber-400/50 bg-black/50">
                <div className="bg-gradient-to-r from-amber-400 to-amber-500 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-black">
                  НАГОРОДА
                </div>
                <div className="py-4 font-mono text-[1.2rem] font-black text-amber-300">
                  +{celebrationReward.time} $TIME
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCelebrationReward(null)}
            className="tc-btn-primary relative z-10"
          >
            Отримати бали
          </button>
        </div>
      )}
    </div>
  );
}
