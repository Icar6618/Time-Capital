import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { getMascotSrc } from '../utils/mascot';
import { TestRewardedAdModal } from './TestRewardedAdModal';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

export interface YearSnapshot {
  where: string;
  who: string;
  what: string;
}

export interface StrategyOneYearGoal {
  id: string;
  text: string;
  category: string;
  completed: boolean;
}

export interface CustomGoalTag {
  id: string;
  label: string;
  icon: string;
  color?: string;
}

const TAG_COLORS = [
  '#8b5cf6',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#ef4444',
  '#06b6d4',
  '#eab308'
];

const TAG_ICONS = ['💪', '💰', '🎯', '🔥', '💡', '❤️', '✈️', '📚', '🏆', '✨', '💼', '🏠'];

export interface Strategy5x5Data {
  cycleId: string;
  createdAt: string;
  baseYear: number;
  completedWizard: boolean;
  sealedNextYearAt?: string;
  customTags?: CustomGoalTag[];
  past: Record<'-5' | '-4' | '-3' | '-2' | '-1', YearSnapshot>;
  today: YearSnapshot & { growthProofInsight: string };
  future: Record<'1' | '2' | '3' | '4' | '5', YearSnapshot>;
  backcasting: {
    threeYearStrategy: string;
    oneYearGoals: StrategyOneYearGoal[];
  };
}

const STORAGE_KEY = 'tc3_strategy_5x5_v1';
const PAST_KEYS = ['-5', '-4', '-3', '-2', '-1'] as const;
const FUTURE_KEYS = ['1', '2', '3', '4', '5'] as const;
type PastKey = (typeof PAST_KEYS)[number];
type FutureKey = (typeof FUTURE_KEYS)[number];

type WizardPhase =
  | 'intro'
  | 'past'
  | 'anchor'
  | 'future'
  | 'backcast3'
  | 'backcast1'
  | 'dashboard';

const emptySnap = (): YearSnapshot => ({ where: '', who: '', what: '' });

function createDefaultData(): Strategy5x5Data {
  const now = new Date();
  const baseYear = now.getFullYear();
  return {
    cycleId: `${baseYear}-strategy`,
    createdAt: now.toISOString().slice(0, 10),
    baseYear,
    completedWizard: false,
    past: {
      '-5': emptySnap(),
      '-4': emptySnap(),
      '-3': emptySnap(),
      '-2': emptySnap(),
      '-1': emptySnap()
    },
    today: { ...emptySnap(), growthProofInsight: '' },
    future: {
      '1': emptySnap(),
      '2': emptySnap(),
      '3': emptySnap(),
      '4': emptySnap(),
      '5': emptySnap()
    },
    backcasting: {
      threeYearStrategy: '',
      oneYearGoals: []
    }
  };
}

function loadStrategyData(): Strategy5x5Data {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultData();
    const parsed = JSON.parse(raw) as Partial<Strategy5x5Data>;
    const def = createDefaultData();
    return {
      ...def,
      ...parsed,
      past: { ...def.past, ...(parsed.past || {}) },
      today: { ...def.today, ...(parsed.today || {}) },
      future: { ...def.future, ...(parsed.future || {}) },
      backcasting: {
        threeYearStrategy: parsed.backcasting?.threeYearStrategy || '',
        oneYearGoals: Array.isArray(parsed.backcasting?.oneYearGoals)
          ? parsed.backcasting!.oneYearGoals
          : []
      }
    };
  } catch {
    return createDefaultData();
  }
}

interface Strategy5x5ModalProps {
  onClose: () => void;
  timeBalance?: number;
  onSpendTime?: (amount: number) => void;
  onGrantReward?: (time: number, xp: number) => void;
  onAddGoalToSchedule?: (payload: { title: string; dateKey: string; startTime: string }) => void;
}

const GOAL_CAT_META: Record<'where' | 'who' | 'what', { label: string; icon: string; pill: string }> = {
  where: { label: 'Середовище', icon: '🌍', pill: 'border-sky-400/40 bg-sky-500/15 text-sky-200' },
  who: { label: 'Люди', icon: '🤝', pill: 'border-pink-400/40 bg-pink-500/15 text-pink-200' },
  what: { label: 'Проєкти', icon: '🚀', pill: 'border-purple-400/40 bg-purple-500/15 text-purple-200' }
};

export function Strategy5x5Modal({
  onClose,
  timeBalance = 0,
  onSpendTime,
  onGrantReward,
  onAddGoalToSchedule
}: Strategy5x5ModalProps) {
  const [data, setData] = useState<Strategy5x5Data>(() => loadStrategyData());
  const [phase, setPhase] = useState<WizardPhase>(() =>
    loadStrategyData().completedWizard ? 'dashboard' : 'intro'
  );
  // Phase 1 step: 0..4 => -5..-1, 5 => today
  const [pastStepIdx, setPastStepIdx] = useState<number>(0);
  // Phase 2 comparison year
  const [comparePastKey, setComparePastKey] = useState<PastKey>('-5');
  // Phase 3 step: 0..4 => +1..+5
  const [futureStepIdx, setFutureStepIdx] = useState<number>(0);
  // Phase 4.2 new goal input & custom tags
  const [newGoalText, setNewGoalText] = useState('');
  const [newGoalCat, setNewGoalCat] = useState<string>('what');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagLabel, setNewTagLabel] = useState('');
  const [newTagIcon, setNewTagIcon] = useState('💡');
  const [newTagColor, setNewTagColor] = useState('#8b5cf6');
  const [confirmDeleteTag, setConfirmDeleteTag] = useState<CustomGoalTag | null>(null);
  const [showCapsuleLimitModal, setShowCapsuleLimitModal] = useState(false);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [showWebTestAd, setShowWebTestAd] = useState(false);
  // Schedule goal date & time picker
  const [schedulingGoalTitle, setSchedulingGoalTitle] = useState<string | null>(null);
  const [scheduleDateKey, setScheduleDateKey] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [scheduleStartTime, setScheduleStartTime] = useState<string>('10:00');
  // Dashboard detail sheet
  const [inspectNode, setInspectNode] = useState<{
    label: string;
    year: number;
    snap: YearSnapshot;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [data]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const pastSteps: Array<{ key: PastKey | 'today'; offset: number; label: string; optional: boolean }> =
    useMemo(
      () => [
        { key: '-5', offset: -5, label: '5 років тому', optional: false },
        { key: '-4', offset: -4, label: '4 роки тому', optional: true },
        { key: '-3', offset: -3, label: '3 роки тому', optional: true },
        { key: '-2', offset: -2, label: '2 роки тому', optional: true },
        { key: '-1', offset: -1, label: '1 рік тому', optional: false },
        { key: 'today', offset: 0, label: 'Сьогодні', optional: false }
      ],
      []
    );

  const currentPastStep = pastSteps[pastStepIdx] ?? pastSteps[0];
  const currentPastSnap: YearSnapshot =
    currentPastStep.key === 'today' ? data.today : data.past[currentPastStep.key];

  const updateCurrentPastSnap = (field: keyof YearSnapshot, value: string) => {
    setData((prev) => {
      if (currentPastStep.key === 'today') {
        return { ...prev, today: { ...prev.today, [field]: value } };
      }
      const k = currentPastStep.key;
      return {
        ...prev,
        past: { ...prev.past, [k]: { ...prev.past[k], [field]: value } }
      };
    });
  };

  const currentFutureKey: FutureKey = FUTURE_KEYS[futureStepIdx] ?? '1';
  const prevFutureSnap: YearSnapshot =
    futureStepIdx === 0 ? data.today : data.future[FUTURE_KEYS[futureStepIdx - 1]];
  const currentFutureSnap: YearSnapshot = data.future[currentFutureKey];

  const updateFutureSnap = (k: FutureKey, field: keyof YearSnapshot, value: string) => {
    setData((prev) => ({
      ...prev,
      future: { ...prev.future, [k]: { ...prev.future[k], [field]: value } }
    }));
  };

  const customTags: CustomGoalTag[] = data.customTags ?? [];

  const getTagIcon = (catId: string): string => {
    if (catId in GOAL_CAT_META) {
      return GOAL_CAT_META[catId as keyof typeof GOAL_CAT_META].icon;
    }
    return customTags.find((t) => t.id === catId)?.icon || '🏷️';
  };

  const handleAddCustomTag = () => {
    const clean = newTagLabel.trim();
    if (!clean) return;
    const tag: CustomGoalTag = {
      id: `tag_${Date.now()}`,
      label: clean,
      icon: newTagIcon,
      color: newTagColor
    };
    setData((prev) => ({
      ...prev,
      customTags: [...(prev.customTags ?? []), tag]
    }));
    setNewGoalCat(tag.id);
    setNewTagLabel('');
    setIsAddingTag(false);
    playAppSound('success');
    triggerHaptic('light');
  };

  const handleConfirmDeleteTag = (tag: CustomGoalTag) => {
    setData((prev) => ({
      ...prev,
      customTags: (prev.customTags ?? []).filter((t) => t.id !== tag.id)
    }));
    if (newGoalCat === tag.id) setNewGoalCat('what');
    setConfirmDeleteTag(null);
    playAppSound('tap');
  };

  const handleAddGoal = () => {
    const clean = newGoalText.trim();
    if (!clean) return;
    playAppSound('success');
    triggerHaptic('light');
    setData((prev) => ({
      ...prev,
      backcasting: {
        ...prev.backcasting,
        oneYearGoals: [
          ...prev.backcasting.oneYearGoals,
          { id: `g-${Date.now()}`, text: clean, category: newGoalCat, completed: false }
        ]
      }
    }));
    setNewGoalText('');
    // Offer to pick date & time for Schedule right away
    if (onAddGoalToSchedule) {
      setScheduleDateKey(new Date().toISOString().slice(0, 10));
      setScheduleStartTime('10:00');
      setSchedulingGoalTitle(clean);
    }
  };

  const handleToggleGoal = (id: string) => {
    playAppSound('success');
    triggerHaptic('light');
    setData((prev) => ({
      ...prev,
      backcasting: {
        ...prev.backcasting,
        oneYearGoals: prev.backcasting.oneYearGoals.map((g) =>
          g.id === id ? { ...g, completed: !g.completed } : g
        )
      }
    }));
  };

  const handleDeleteGoal = (id: string) => {
    playAppSound('tap');
    setData((prev) => ({
      ...prev,
      backcasting: {
        ...prev.backcasting,
        oneYearGoals: prev.backcasting.oneYearGoals.filter((g) => g.id !== id)
      }
    }));
  };

  const handleExportPoster = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1480;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, 1080, 1480);
      bg.addColorStop(0, '#090414');
      bg.addColorStop(0.5, '#170a2e');
      bg.addColorStop(1, '#080412');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1480);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 46px system-ui, sans-serif';
      ctx.fillText('TIME CAPITAL · СТРАТЕГІЯ 5×5', 70, 95);
      ctx.fillStyle = '#c4b5fd';
      ctx.font = '600 24px system-ui, sans-serif';
      ctx.fillText(`Горизонт ${data.baseYear - 5} → ${data.baseYear} → ${data.baseYear + 5}`, 70, 138);

      // Draw symmetric U columns
      const rows = [
        { p: '-5' as PastKey, f: '5' as FutureKey },
        { p: '-4' as PastKey, f: '4' as FutureKey },
        { p: '-3' as PastKey, f: '3' as FutureKey },
        { p: '-2' as PastKey, f: '2' as FutureKey },
        { p: '-1' as PastKey, f: '1' as FutureKey }
      ];
      rows.forEach((r, idx) => {
        const y = 195 + idx * 145;
        const pSnap = data.past[r.p];
        const fSnap = data.future[r.f];

        // Left card (past)
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(60, y, 440, 120);
        ctx.fillStyle = '#a78bfa';
        ctx.font = 'bold 22px system-ui, sans-serif';
        ctx.fillText(`${data.baseYear + Number(r.p)} (${r.p}р)`, 80, y + 34);
        ctx.fillStyle = '#e5e7eb';
        ctx.font = '19px system-ui, sans-serif';
        ctx.fillText((pSnap.what || pSnap.where || '—').slice(0, 38), 80, y + 70);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '17px system-ui, sans-serif';
        ctx.fillText((pSnap.where || '').slice(0, 42), 80, y + 100);

        // Right card (future)
        ctx.fillStyle = r.f === '5' ? 'rgba(139,92,246,0.22)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(580, y, 440, 120);
        ctx.fillStyle = r.f === '5' ? '#fbbf24' : '#34d399';
        ctx.font = 'bold 22px system-ui, sans-serif';
        ctx.fillText(`${data.baseYear + Number(r.f)} (+${r.f}р)`, 600, y + 34);
        ctx.fillStyle = '#ffffff';
        ctx.font = '19px system-ui, sans-serif';
        ctx.fillText((fSnap.what || fSnap.where || '—').slice(0, 38), 600, y + 70);
        ctx.fillStyle = '#d1d5db';
        ctx.font = '17px system-ui, sans-serif';
        ctx.fillText((fSnap.where || '').slice(0, 42), 600, y + 100);
      });

      // Today anchor
      ctx.fillStyle = 'rgba(168,85,247,0.25)';
      ctx.fillRect(240, 935, 600, 125);
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText(`СЬОГОДНІ (${data.baseYear})`, 270, 974);
      ctx.fillStyle = '#ffffff';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText((data.today.what || data.today.where || 'Точка відліку').slice(0, 50), 270, 1012);
      ctx.fillStyle = '#d8b4fe';
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText((data.today.growthProofInsight || '').slice(0, 54), 270, 1044);

      // 3-year strategy & 1-year goals
      ctx.fillStyle = '#c084fc';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('СТРАТЕГІЯ +3 РОКИ:', 70, 1125);
      ctx.fillStyle = '#ffffff';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText((data.backcasting.threeYearStrategy || '—').slice(0, 76), 70, 1162);

      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('ЦІЛІ НА НАЙБЛИЖЧИЙ РІК:', 70, 1225);
      ctx.fillStyle = '#ffffff';
      ctx.font = '20px system-ui, sans-serif';
      data.backcasting.oneYearGoals.slice(0, 5).forEach((g, i) => {
        ctx.fillText(`${g.completed ? '☑' : '☐'} ${g.text.slice(0, 70)}`, 70, 1265 + i * 36);
      });

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `time-capital-strategy-5x5-${data.baseYear}.png`;
      a.click();
      playAppSound('celebrate');
      showToast('🖼️ Постер карти 5×5 збережено!');
    } catch {
      showToast('Не вдалося згенерувати постер');
    }
  };

  const createRealTimeCapsule = () => {
    const now = new Date();
    const unlockDate = new Date(now);
    unlockDate.setFullYear(unlockDate.getFullYear() + 1);
    const iso = unlockDate.toISOString().slice(0, 10);

    try {
      const raw = localStorage.getItem('tc3_time_capsules_v1');
      const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
      const newCapsule = {
        id: `cap_s5x5_${Date.now()}`,
        scenarioId: 'year',
        scenarioTitle: 'Річний цикл · Стратегія 5×5',
        dotColor: '#8b5cf6',
        moodWord: '🧭 Стратегія 5×5',
        message: [
          `Прогноз на ${data.baseYear + 1} рік (Стратегія 5×5)`,
          `🌍 Де: ${data.future['1'].where || '—'}`,
          `🤝 З ким: ${data.future['1'].who || '—'}`,
          `⚡ Що роблю: ${data.future['1'].what || '—'}`,
          data.backcasting.threeYearStrategy
            ? `\n🎯 Стратегія +3 роки: ${data.backcasting.threeYearStrategy}`
            : '',
          data.future['5'].what ? `\n✨ Візія +5 років: ${data.future['5'].what}` : ''
        ]
          .filter(Boolean)
          .join('\n'),
        createdAt: now.toISOString(),
        unlockAt: unlockDate.toISOString(),
        daysLeft: 365
      };
      localStorage.setItem('tc3_time_capsules_v1', JSON.stringify([newCapsule, ...existing]));
    } catch {
      // ignore storage errors
    }

    setData((prev) => ({ ...prev, sealedNextYearAt: iso }));
    playAppSound('celebrate');
    triggerHaptic('success');
    showToast(`⏳ Капсулу часу запечатано до ${iso}!`);
  };

  const [isPinnedToHome, setIsPinnedToHome] = useState<boolean>(
    () => localStorage.getItem('tc3_strategy_5x5_home_pin') === '1'
  );

  const handleTogglePinToHome = () => {
    const next = !isPinnedToHome;
    setIsPinnedToHome(next);
    try {
      localStorage.setItem('tc3_strategy_5x5_home_pin', next ? '1' : '0');
      window.dispatchEvent(new CustomEvent('tc3-strategy-pin-changed'));
    } catch {
      // ignore
    }
    playAppSound('success');
    triggerHaptic('light');
    showToast(next ? '📌 Карту 5×5 додано на Головну!' : 'Прибрано з Головної');
  };

  const handleSealNextYear = () => {
    try {
      const raw = localStorage.getItem('tc3_time_capsules_v1');
      const existing = raw ? (JSON.parse(raw) as Array<{ createdAt?: number }>) : [];
      const now = new Date();
      const thisMonthCount = existing.filter((c) => {
        if (!c?.createdAt) return false;
        const d = new Date(c.createdAt);
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      }).length;

      if (thisMonthCount >= 2) {
        setShowCapsuleLimitModal(true);
        return;
      }
    } catch {
      // ignore
    }
    createRealTimeCapsule();
  };

  const handleUnlockCapsuleWithAd = () => {
    if (isWatchingAd) return;
    setIsWatchingAd(true);
    const bridge = (
      window as unknown as {
        TimeCapitalBridge?: { showRewardedAd?: () => void };
      }
    ).TimeCapitalBridge;

    if (bridge?.showRewardedAd) {
      const onAdResult = (e: Event) => {
        window.removeEventListener('tc-ad-result', onAdResult);
        setIsWatchingAd(false);
        const detail = (e as CustomEvent<string>).detail;
        if (detail === 'rewarded') {
          setShowCapsuleLimitModal(false);
          createRealTimeCapsule();
        } else {
          showToast('Перегляньте рекламу до кінця, щоб запечатати капсулу');
        }
      };
      window.addEventListener('tc-ad-result', onAdResult);
      bridge.showRewardedAd();
    } else {
      // Web preview: show realistic 5s Test Ad player
      setShowWebTestAd(true);
    }
  };

  const handleUnlockCapsuleWithTime = () => {
    const cost = 100;
    if (timeBalance < cost) {
      showToast(`Потрібно ${cost} $TIME (у тебе ${timeBalance})`);
      return;
    }
    onSpendTime?.(cost);
    setShowCapsuleLimitModal(false);
    createRealTimeCapsule();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={() => {
            playAppSound('tap');
            onClose();
          }}
          aria-label="Назад"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/85 active:scale-95"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div className="text-center">
          <h1 className="text-[1rem] font-black tracking-tight text-white">
            🧭 Стратегія 5×5
          </h1>
          <p className="text-[0.68rem] font-semibold text-purple-200/70">
            Ретроспектива та зворотне планування
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPhase(phase === 'dashboard' ? 'intro' : 'dashboard')}
          className="cursor-pointer rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-1 text-[0.68rem] font-bold text-purple-200"
        >
          {phase === 'dashboard' ? 'Інтро' : 'Карта'}
        </button>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-10 pt-4">
        {/* SCREEN 0: INTRO */}
        {phase === 'intro' && (
          <div className="space-y-4">
            <div className="tc-card space-y-4 p-5 text-center">
              <img
                src={getMascotSrc('time_to_act')}
                alt="Mascot"
                className="mx-auto h-24 w-24 rounded-3xl border border-purple-400/40 object-cover shadow-[0_0_28px_rgba(139,92,246,0.45)]"
              />
              <div>
                <p className="text-[0.68rem] font-black uppercase tracking-[0.2em] text-purple-300">
                  Горизонт 10 років
                </p>
                <h2 className="mt-1 text-[1.2rem] font-black text-white">
                  Спуск у минуле → Підйом у майбутнє
                </h2>
              </div>

              {/* Visual U-Curve Preview */}
              <svg viewBox="0 0 320 110" className="mx-auto w-full max-w-[290px]">
                <defs>
                  <linearGradient id="uCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#a78bfa" />
                    <stop offset="50%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <path
                  d="M 30 22 C 65 92, 115 92, 160 92 C 205 92, 255 92, 290 22"
                  fill="none"
                  stroke="url(#uCurveGrad)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx="30" cy="22" r="7" fill="#a78bfa" />
                <circle cx="160" cy="92" r="8" fill="#fbbf24" />
                <circle cx="290" cy="22" r="7" fill="#34d399" />
                <text x="12" y="12" fill="#d8b4fe" fontSize="11" fontWeight="800">-5 р.</text>
                <text x="132" y="76" fill="#fde68a" fontSize="11" fontWeight="800">Сьогодні</text>
                <text x="272" y="12" fill="#6ee7b7" fontSize="11" fontWeight="800">+5 р.</text>
              </svg>

              <p className="text-[0.8rem] leading-relaxed text-white/80">
                Мозок знецінює те, що ти вже пройшов, і боїться великих цілей. Спочатку ми
                спустимось на 5 років назад до точки «Сьогодні», зафіксуємо твій реальний прогрес,
                а потім піднімемось на +5 років уперед і розкладемо Візію на конкретні кроки на рік.
              </p>

              <button
                type="button"
                onClick={() => {
                  playAppSound('success');
                  triggerHaptic('medium');
                  setPastStepIdx(0);
                  setPhase('past');
                }}
                className="tc-btn-primary w-full py-3.5 text-[0.86rem]"
              >
                🚀 Почати шлях 5×5
              </button>
            </div>
          </div>
        )}

        {/* PHASE 1: RETROSPECTIVE (-5 -> TODAY) */}
        {phase === 'past' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-[0.68rem] font-extrabold uppercase text-purple-200">
                Фаза 1/4 • Спуск у минуле ↓
              </span>
              <span className="font-mono text-[0.74rem] font-bold text-white/60">
                {pastStepIdx + 1} / {pastSteps.length}
              </span>
            </div>

            {/* Collapsed Completed Years Above */}
            {pastStepIdx > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {pastSteps.slice(0, pastStepIdx).map((st, idx) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setPastStepIdx(idx)}
                    className="tc-card cursor-pointer !rounded-full px-2.5 py-1 text-[0.68rem] font-bold text-purple-200"
                  >
                    ✓ {data.baseYear + st.offset}
                  </button>
                ))}
              </div>
            )}

            <div
              className={`tc-card space-y-3.5 p-4 ${
                currentPastStep.key === 'today' ? '!border-amber-400/60 shadow-[0_0_24px_rgba(251,191,36,0.2)]' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-300">
                    {currentPastStep.label}
                  </p>
                  <h2 className="font-mono text-[1.4rem] font-black text-white">
                    {data.baseYear + currentPastStep.offset} рік
                  </h2>
                </div>
                {currentPastStep.optional && (
                  <button
                    type="button"
                    onClick={() => setPastStepIdx((i) => Math.min(pastSteps.length - 1, i + 1))}
                    className="cursor-pointer rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[0.7rem] font-bold text-white/60 hover:text-white"
                  >
                    Пропустити →
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="text-[0.72rem] font-extrabold text-white/75">🌍 Де ти був(ла)?</label>
                  <input
                    type="text"
                    value={currentPastSnap.where}
                    onChange={(e) => updateCurrentPastSnap('where', e.target.value)}
                    placeholder="Напр.: Орендована квартира у Києві, пошук себе"
                    className="mt-1 w-full rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[0.72rem] font-extrabold text-white/75">🤝 З ким поруч?</label>
                  <input
                    type="text"
                    value={currentPastSnap.who}
                    onChange={(e) => updateCurrentPastSnap('who', e.target.value)}
                    placeholder="Напр.: Сім’я, друзі з університету, перша команда"
                    className="mt-1 w-full rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[0.72rem] font-extrabold text-white/75">⚡ Що робив(ла)?</label>
                  <textarea
                    rows={2}
                    value={currentPastSnap.what}
                    onChange={(e) => updateCurrentPastSnap('what', e.target.value)}
                    placeholder="Напр.: Перша робота, навчання, головний фокус року..."
                    className="mt-1 w-full resize-none rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (pastStepIdx > 0) setPastStepIdx(pastStepIdx - 1);
                  else setPhase('intro');
                }}
                className="tc-card cursor-pointer !rounded-full py-3 text-[0.8rem] font-bold text-white/80"
              >
                ← Назад
              </button>
              <button
                type="button"
                onClick={() => {
                  playAppSound('tap');
                  if (pastStepIdx < pastSteps.length - 1) {
                    setPastStepIdx(pastStepIdx + 1);
                  } else {
                    setPhase('anchor');
                  }
                }}
                className="tc-btn-primary py-3 text-[0.8rem]"
              >
                {pastStepIdx < pastSteps.length - 1 ? 'Далі ↓' : 'До Якоря прогресу →'}
              </button>
            </div>
          </div>
        )}

        {/* PHASE 2: PAUSE & ANCHOR OF PROGRESS */}
        {phase === 'anchor' && (
          <div className="space-y-4">
            <span className="inline-block rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[0.68rem] font-extrabold uppercase text-amber-200">
              Фаза 2/4 • Якір прогресу
            </span>

            <div className="tc-card space-y-2 p-4 text-center">
              <h2 className="text-[1rem] font-black text-white">
                Дивись, який шлях ти вже пройшов(ла)!
              </h2>
              <p className="text-[0.76rem] text-white/70">
                Твій мозок часто знецінює цей прогрес. Порівняй минуле і «Сьогодні»:
              </p>
              <div className="flex justify-center gap-1.5 pt-1">
                {PAST_KEYS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setComparePastKey(k)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[0.68rem] font-bold ${
                      comparePastKey === k
                        ? 'bg-purple-600/60 text-white'
                        : 'bg-white/[0.06] text-white/55'
                    }`}
                  >
                    {data.baseYear + Number(k)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="tc-card space-y-1.5 p-3.5">
                <p className="font-mono text-[0.72rem] font-black text-purple-300">
                  {data.baseYear + Number(comparePastKey)} ({comparePastKey}р)
                </p>
                <p className="text-[0.74rem] text-white/80">
                  🌍 {data.past[comparePastKey].where || '—'}
                </p>
                <p className="text-[0.74rem] text-white/80">
                  🤝 {data.past[comparePastKey].who || '—'}
                </p>
                <p className="text-[0.74rem] text-white/80">
                  ⚡ {data.past[comparePastKey].what || '—'}
                </p>
              </div>
              <div className="tc-card space-y-1.5 !border-amber-400/50 p-3.5">
                <p className="font-mono text-[0.72rem] font-black text-amber-300">
                  СЬОГОДНІ ({data.baseYear})
                </p>
                <p className="text-[0.74rem] text-white/90">🌍 {data.today.where || '—'}</p>
                <p className="text-[0.74rem] text-white/90">🤝 {data.today.who || '—'}</p>
                <p className="text-[0.74rem] text-white/90">⚡ {data.today.what || '—'}</p>
              </div>
            </div>

            <div className="tc-card space-y-2 p-4">
              <label className="text-[0.76rem] font-extrabold text-amber-200">
                ✨ Головний доказ мого зростання за ці 5 років:
              </label>
              <textarea
                rows={3}
                value={data.today.growthProofInsight}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    today: { ...prev.today, growthProofInsight: e.target.value }
                  }))
                }
                placeholder="Що змінилося найбільше? Чим ти можеш пишатися вже зараз?"
                className="w-full resize-none rounded-2xl border border-white/12 bg-black/35 p-3 text-[0.82rem] text-white placeholder:text-white/35 focus:border-amber-400/60 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                playAppSound('success');
                setFutureStepIdx(0);
                setPhase('future');
              }}
              className="tc-btn-primary w-full py-3.5 text-[0.84rem]"
            >
              Я готовий проєктувати майбутнє ↑
            </button>
          </div>
        )}

        {/* PHASE 3: FUTURE PROJECTION (+1 -> +5) */}
        {phase === 'future' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[0.68rem] font-extrabold uppercase text-emerald-200">
                Фаза 3/4 • Підйом у майбутнє ↑
              </span>
              <span className="font-mono text-[0.74rem] font-bold text-white/60">
                +{currentFutureKey} / +5 р.
              </span>
            </div>

            {/* Translucent Previous Year Continuity Reference */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 opacity-80">
              <p className="text-[0.66rem] font-extrabold uppercase text-white/50">
                Орієнтир попереднього кроку ({data.baseYear + futureStepIdx}):
              </p>
              <p className="mt-1 truncate text-[0.74rem] text-white/75">
                🌍 {prevFutureSnap.where || '—'} · ⚡ {prevFutureSnap.what || '—'}
              </p>
            </div>

            <div
              className={`tc-card space-y-3.5 p-4 ${
                currentFutureKey === '5'
                  ? '!border-amber-300/70 shadow-[0_0_28px_rgba(251,191,36,0.28)]'
                  : ''
              }`}
            >
              <div>
                <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-emerald-300">
                  {currentFutureKey === '5'
                    ? '✨ Це твоя Візія (Головний орієнтир)'
                    : `Через ${currentFutureKey} ${currentFutureKey === '1' ? 'рік' : 'роки'}`}
                </p>
                <h2 className="font-mono text-[1.4rem] font-black text-white">
                  {data.baseYear + Number(currentFutureKey)} рік (+{currentFutureKey})
                </h2>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="text-[0.72rem] font-extrabold text-white/75">🌍 Де ти живеш?</label>
                  <input
                    type="text"
                    value={currentFutureSnap.where}
                    onChange={(e) => updateFutureSnap(currentFutureKey, 'where', e.target.value)}
                    placeholder="Напр.: Власний дім біля моря або власна студія"
                    className="mt-1 w-full rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-emerald-400/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[0.72rem] font-extrabold text-white/75">🤝 Хто поруч?</label>
                  <input
                    type="text"
                    value={currentFutureSnap.who}
                    onChange={(e) => updateFutureSnap(currentFutureKey, 'who', e.target.value)}
                    placeholder="Напр.: Міцна сім’я, сильна команда, ментори"
                    className="mt-1 w-full rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-emerald-400/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[0.72rem] font-extrabold text-white/75">⚡ Що ти створюєш / робиш?</label>
                  <textarea
                    rows={2}
                    value={currentFutureSnap.what}
                    onChange={(e) => updateFutureSnap(currentFutureKey, 'what', e.target.value)}
                    placeholder="Напр.: Власний бізнес, фінансова свобода, подорожі..."
                    className="mt-1 w-full resize-none rounded-2xl border border-white/12 bg-black/35 px-3.5 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-emerald-400/60 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (futureStepIdx > 0) setFutureStepIdx(futureStepIdx - 1);
                  else setPhase('anchor');
                }}
                className="tc-card cursor-pointer !rounded-full py-3 text-[0.8rem] font-bold text-white/80"
              >
                ← Назад
              </button>
              <button
                type="button"
                onClick={() => {
                  playAppSound('tap');
                  if (futureStepIdx < FUTURE_KEYS.length - 1) {
                    setFutureStepIdx(futureStepIdx + 1);
                  } else {
                    setPhase('backcast3');
                  }
                }}
                className="tc-btn-primary py-3 text-[0.8rem]"
              >
                {futureStepIdx < FUTURE_KEYS.length - 1 ? 'Вище ↑' : 'Зворотна декомпозиція →'}
              </button>
            </div>
          </div>
        )}

        {/* PHASE 4.1: BACKCASTING (+5 -> +3 STRATEGY) */}
        {phase === 'backcast3' && (
          <div className="space-y-3.5">
            <span className="inline-block rounded-full border border-purple-400/40 bg-purple-500/15 px-3 py-1 text-[0.68rem] font-extrabold uppercase text-purple-200">
              Фаза 4.1 • Міст: Стратегія 3-го року
            </span>

            {/* Pinned +5 Vision Reference */}
            <div className="tc-card !border-amber-400/50 p-3.5">
              <p className="text-[0.68rem] font-black uppercase text-amber-300">
                ✨ Твоя Візія (+5 років · {data.baseYear + 5})
              </p>
              <p className="mt-1 text-[0.78rem] text-white/90">
                🌍 {data.future['5'].where || '—'} • 🤝 {data.future['5'].who || '—'}
              </p>
              <p className="mt-0.5 text-[0.78rem] font-semibold text-white">
                ⚡ {data.future['5'].what || '—'}
              </p>
            </div>

            <div className="tc-card space-y-2.5 p-4">
              <p className="text-[0.8rem] font-bold leading-snug text-white/90">
                Дивлячись із точки +5 років назад: що ти маєш побудувати на 3-му році (
                {data.baseYear + 3}), щоб через 2 роки опинитись у своїй Візії?
              </p>
              <textarea
                rows={4}
                value={data.backcasting.threeYearStrategy}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    backcasting: { ...prev.backcasting, threeYearStrategy: e.target.value }
                  }))
                }
                placeholder="Ключова стратегія на 3 роки (система дій / зміна моделі життя)..."
                className="w-full resize-none rounded-2xl border border-white/12 bg-black/35 p-3 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('future')}
                className="tc-card cursor-pointer !rounded-full py-3 text-[0.8rem] font-bold text-white/80"
              >
                ← Назад
              </button>
              <button
                type="button"
                onClick={() => {
                  playAppSound('tap');
                  setPhase('backcast1');
                }}
                className="tc-btn-primary py-3 text-[0.8rem]"
              >
                Тактика 1-го року →
              </button>
            </div>
          </div>
        )}

        {/* PHASE 4.2: BACKCASTING (+3 -> +1 GOALS) */}
        {phase === 'backcast1' && (
          <div className="space-y-3.5">
            <span className="inline-block rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[0.68rem] font-extrabold uppercase text-emerald-200">
              Фаза 4.2 • Тактика на 12 місяців
            </span>

            <div className="tc-card p-3.5">
              <p className="text-[0.68rem] font-black uppercase text-purple-300">
                🎯 Твоя Стратегія 3-го року
              </p>
              <p className="mt-1 text-[0.78rem] text-white/85">
                {data.backcasting.threeYearStrategy || 'Заповни ключовий вектор на кроці 4.1'}
              </p>
            </div>

            <div className="tc-card space-y-3 p-4">
              <p className="text-[0.8rem] font-bold text-white">
                Додай 3–7 конкретних цілей на найближчий рік:
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['where', 'who', 'what'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewGoalCat(cat)}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-[0.68rem] font-bold ${
                      newGoalCat === cat
                        ? GOAL_CAT_META[cat].pill
                        : 'border-white/10 bg-white/[0.04] text-white/55'
                    }`}
                  >
                    {GOAL_CAT_META[cat].icon} {GOAL_CAT_META[cat].label}
                  </button>
                ))}

                {customTags.map((tag) => {
                  const active = newGoalCat === tag.id;
                  const accent = tag.color || '#f59e0b';
                  return (
                    <div
                      key={tag.id}
                      style={
                        active
                          ? { borderColor: `${accent}99`, backgroundColor: `${accent}2b` }
                          : undefined
                      }
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold ${
                        active ? 'text-white' : 'border-white/12 bg-white/[0.04] text-white/70'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setNewGoalCat(tag.id)}
                        className="cursor-pointer"
                      >
                        {tag.icon} {tag.label}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteTag(tag);
                        }}
                        aria-label="Видалити тег"
                        className="ml-0.5 cursor-pointer text-[0.66rem] text-white/45 hover:text-rose-400"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIsAddingTag((v) => !v)}
                  className="cursor-pointer rounded-full border border-dashed border-purple-400/45 bg-purple-500/10 px-2.5 py-1 text-[0.68rem] font-bold text-purple-200 hover:bg-purple-500/20"
                >
                  + Свій тег
                </button>
              </div>

              {isAddingTag && (
                <div className="space-y-3 rounded-2xl border border-white/12 bg-black/35 p-3">
                  <p className="text-[0.66rem] font-black uppercase tracking-wider text-purple-300">
                    Новий тег
                  </p>
                  <div className="flex items-center gap-2">
                    <span
                      style={{ borderColor: `${newTagColor}99`, backgroundColor: `${newTagColor}28` }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border text-lg"
                    >
                      {newTagIcon}
                    </span>
                    <input
                      type="text"
                      value={newTagLabel}
                      onChange={(e) => setNewTagLabel(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddCustomTag()}
                      placeholder="Назва тегу (напр. Здоров’я)..."
                      className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-black/40 px-3 py-2 text-[0.78rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <p className="mb-1.5 text-[0.62rem] font-extrabold uppercase tracking-wider text-white/50">
                      Колір тегу
                    </p>
                    <div className="flex items-center justify-between gap-1.5">
                      {TAG_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNewTagColor(c)}
                          style={{ backgroundColor: c }}
                          className={`h-6 w-6 cursor-pointer rounded-full transition-transform ${
                            newTagColor === c ? 'scale-110 ring-2 ring-white' : 'opacity-75'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-[0.62rem] font-extrabold uppercase tracking-wider text-white/50">
                      Іконка тегу
                    </p>
                    <div className="grid grid-cols-6 gap-1.5">
                      {TAG_ICONS.map((ic) => (
                        <button
                          key={ic}
                          type="button"
                          onClick={() => setNewTagIcon(ic)}
                          className={`flex h-9 cursor-pointer items-center justify-center rounded-xl border text-base transition ${
                            newTagIcon === ic
                              ? 'border-amber-400/80 bg-amber-500/20'
                              : 'border-white/10 bg-white/[0.04]'
                          }`}
                        >
                          {ic}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddCustomTag}
                    className="tc-btn-primary w-full py-2 text-[0.76rem]"
                  >
                    + Створити тег
                  </button>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGoalText}
                  onChange={(e) => setNewGoalText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddGoal()}
                  placeholder="Конкретна ціль на 12 місяців..."
                  className="flex-1 rounded-2xl border border-white/12 bg-black/35 px-3 py-2 text-[0.8rem] text-white placeholder:text-white/35 focus:border-emerald-400/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddGoal}
                  className="cursor-pointer rounded-2xl bg-purple-600 px-3.5 text-[0.8rem] font-black text-white active:scale-95"
                >
                  +
                </button>
              </div>

              <div className="space-y-2">
                {data.backcasting.oneYearGoals.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="mr-1.5 text-xs">{getTagIcon(g.category)}</span>
                      <span className="text-[0.78rem] font-semibold text-white">{g.text}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGoal(g.id)}
                      className="cursor-pointer text-xs text-white/40 hover:text-rose-400"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playAppSound('celebrate');
                triggerHaptic('success');
                if (!data.completedWizard) {
                  onGrantReward?.(50, 50);
                }
                setData((prev) => ({ ...prev, completedWizard: true }));
                setPhase('dashboard');
              }}
              className="tc-btn-primary w-full py-3.5 text-[0.86rem]"
            >
              🗺️ Відкрити Карту Життя 5×5 {!data.completedWizard ? '(+50 $TIME)' : ''}
            </button>
          </div>
        )}

        {/* SCREEN 5: FINAL DASHBOARD (U-CURVE LIFE MAP 5x5) */}
        {phase === 'dashboard' && (
          <div className="space-y-4">
            {/* 1. Symmetric U-Curve 10-Year Map */}
            <div className="tc-card space-y-2.5 p-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[0.86rem] font-black uppercase tracking-wider text-purple-200">
                  🗺️ U-Карта 10 років
                </h2>
                <span className="text-[0.68rem] font-semibold text-white/50">
                  Натисни на рік
                </span>
              </div>

              <div className="space-y-2">
                {(
                  [
                    { p: '-5' as PastKey, f: '5' as FutureKey },
                    { p: '-4' as PastKey, f: '4' as FutureKey },
                    { p: '-3' as PastKey, f: '3' as FutureKey },
                    { p: '-2' as PastKey, f: '2' as FutureKey },
                    { p: '-1' as PastKey, f: '1' as FutureKey }
                  ] as const
                ).map((row) => (
                  <div key={row.p} className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setInspectNode({
                          label: `${row.p} років`,
                          year: data.baseYear + Number(row.p),
                          snap: data.past[row.p]
                        })
                      }
                      className="cursor-pointer rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 text-left transition hover:border-purple-400/50"
                    >
                      <p className="font-mono text-[0.68rem] font-extrabold text-purple-300">
                        {data.baseYear + Number(row.p)} ({row.p}р)
                      </p>
                      <p className="mt-0.5 truncate text-[0.74rem] font-semibold text-white/85">
                        {data.past[row.p].what || data.past[row.p].where || 'Натисни для огляду'}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setInspectNode({
                          label: `+${row.f} років`,
                          year: data.baseYear + Number(row.f),
                          snap: data.future[row.f]
                        })
                      }
                      className={`cursor-pointer rounded-2xl border p-2.5 text-left transition ${
                        row.f === '5'
                          ? 'border-amber-400/55 bg-amber-500/10'
                          : 'border-emerald-400/25 bg-emerald-500/[0.06] hover:border-emerald-400/60'
                      }`}
                    >
                      <p
                        className={`font-mono text-[0.68rem] font-extrabold ${
                          row.f === '5' ? 'text-amber-300' : 'text-emerald-300'
                        }`}
                      >
                        {data.baseYear + Number(row.f)} (+{row.f}р) {row.f === '5' ? '✨' : ''}
                      </p>
                      <p className="mt-0.5 truncate text-[0.74rem] font-semibold text-white">
                        {data.future[row.f].what || data.future[row.f].where || 'Натисни для огляду'}
                      </p>
                    </button>
                  </div>
                ))}

                {/* Center Bottom Point: TODAY */}
                <button
                  type="button"
                  onClick={() =>
                    setInspectNode({
                      label: 'Сьогодні',
                      year: data.baseYear,
                      snap: data.today
                    })
                  }
                  className="w-full cursor-pointer rounded-2xl border border-purple-400/50 bg-gradient-to-b from-[#9d6bff]/25 to-[#6d28d9]/30 p-3 text-center shadow-[0_0_20px_rgba(139,92,246,0.25),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:border-purple-300/70 active:scale-[0.99]"
                >
                  <p className="font-mono text-[0.72rem] font-black uppercase tracking-wider text-purple-200">
                    СЬОГОДНІ · {data.baseYear}
                  </p>
                  <p className="mt-0.5 truncate text-[0.78rem] font-bold text-white">
                    {data.today.what || data.today.where || 'Точка відліку'}
                  </p>
                </button>
              </div>
            </div>

            {/* 2. Three-Tier Focus Panel */}
            <div className="tc-card space-y-3 p-4">
              <div>
                <p className="text-[0.66rem] font-black uppercase text-amber-300">
                  ✨ Візія (+5 років)
                </p>
                <p className="mt-0.5 text-[0.8rem] font-semibold text-white">
                  {data.future['5'].what || data.future['5'].where || 'Не заповнено'}
                </p>
              </div>
              <div className="border-t border-white/8 pt-2.5">
                <p className="text-[0.66rem] font-black uppercase text-purple-300">
                  🎯 Стратегія (+3 роки)
                </p>
                <p className="mt-0.5 text-[0.78rem] text-white/85">
                  {data.backcasting.threeYearStrategy || 'Не заповнено'}
                </p>
              </div>
              <div className="border-t border-white/8 pt-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[0.66rem] font-black uppercase text-emerald-300">
                    ✅ Цілі на рік ({data.backcasting.oneYearGoals.filter((g) => g.completed).length}/
                    {data.backcasting.oneYearGoals.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => setPhase('backcast1')}
                    className="cursor-pointer text-[0.68rem] font-bold text-purple-300 hover:underline"
                  >
                    Редагувати
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {data.backcasting.oneYearGoals.length === 0 ? (
                    <p className="text-[0.74rem] text-white/45">
                      Додай перші цілі на рік у кроці 4.2.
                    </p>
                  ) : (
                    data.backcasting.oneYearGoals.map((g) => (
                      <div
                        key={g.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleGoal(g.id)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[0.68rem] ${
                              g.completed
                                ? 'border-emerald-400 bg-emerald-500/30 text-emerald-200'
                                : 'border-white/25 text-transparent'
                            }`}
                          >
                            ✓
                          </span>
                          <span
                            className={`truncate text-[0.78rem] font-semibold ${
                              g.completed ? 'text-white/45 line-through' : 'text-white'
                            }`}
                          >
                            {g.text}
                          </span>
                        </button>
                        {onAddGoalToSchedule && !g.completed && (
                          <button
                            type="button"
                            onClick={() => {
                              playAppSound('tap');
                              setScheduleDateKey(new Date().toISOString().slice(0, 10));
                              setScheduleStartTime('10:00');
                              setSchedulingGoalTitle(g.text);
                            }}
                            className="shrink-0 cursor-pointer rounded-full border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 text-[0.64rem] font-bold text-purple-200"
                          >
                            → У розклад
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* 3. Actions: Pin to Home, Poster, Seal +1 Year, New Cycle */}
            <button
              type="button"
              onClick={handleTogglePinToHome}
              className={`tc-card w-full cursor-pointer !rounded-2xl py-3 text-[0.78rem] font-extrabold transition active:scale-95 ${
                isPinnedToHome ? '!border-emerald-400/55 text-emerald-200' : 'text-purple-200'
              }`}
            >
              {isPinnedToHome ? '✓ Закріплено на Головній (прибрати)' : '📌 Додати на Головну сторінку'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportPoster}
                className="tc-card cursor-pointer !rounded-2xl py-3 text-[0.76rem] font-extrabold text-white active:scale-95"
              >
                🖼️ Постер (PNG)
              </button>
              <button
                type="button"
                onClick={handleSealNextYear}
                className="tc-card cursor-pointer !rounded-2xl !border-amber-400/40 py-3 text-[0.76rem] font-extrabold text-amber-200 active:scale-95"
              >
                {data.sealedNextYearAt
                  ? `🔒 До ${data.sealedNextYearAt}`
                  : '⏳ Запечатати +1 рік'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setPastStepIdx(0);
                setPhase('past');
              }}
              className="w-full cursor-pointer py-2 text-[0.74rem] font-bold text-white/50 hover:text-white"
            >
              🔄 Пройти заново / Оновити шлях
            </button>
          </div>
        )}
      </div>

      {/* Year Detail Inspector Sheet */}
      {inspectNode && (
        <div
          onClick={() => setInspectNode(null)}
          className="fixed inset-0 z-[120] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-modal-glass w-full max-w-sm space-y-3 rounded-[26px] p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-[1.05rem] font-black text-white">
                {inspectNode.year} рік ({inspectNode.label})
              </h3>
              <button
                type="button"
                onClick={() => setInspectNode(null)}
                className="cursor-pointer text-white/55 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 text-[0.8rem] text-white/85">
              <p>
                <span className="font-bold text-purple-300">🌍 Де:</span>{' '}
                {inspectNode.snap.where || 'Не вказано'}
              </p>
              <p>
                <span className="font-bold text-purple-300">🤝 З ким:</span>{' '}
                {inspectNode.snap.who || 'Не вказано'}
              </p>
              <p>
                <span className="font-bold text-purple-300">⚡ Що роблю:</span>{' '}
                {inspectNode.snap.what || 'Не вказано'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Custom Tag Modal */}
      {confirmDeleteTag && (
        <div
          onClick={() => setConfirmDeleteTag(null)}
          className="fixed inset-0 z-[125] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-modal-glass w-full max-w-sm space-y-4 rounded-[26px] border border-rose-400/35 p-5 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/40 bg-rose-500/15 text-2xl">
              🗑️
            </div>
            <div className="space-y-1">
              <h3 className="text-[0.98rem] font-extrabold text-white">Видалити тег?</h3>
              <p className="text-[0.78rem] leading-relaxed text-white/65">
                Ти точно хочеш видалити тег «{confirmDeleteTag.label}»?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteTag(null)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.8rem] font-bold text-white/85 transition active:scale-95"
              >
                Скасувати
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeleteTag(confirmDeleteTag)}
                className="cursor-pointer rounded-full border border-rose-400/50 bg-rose-600/80 py-2.5 text-[0.8rem] font-extrabold text-white transition active:scale-95"
              >
                Видалити
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Capsule Monthly Limit Modal (Watch Ad or Pay 100 $TIME) */}
      {showCapsuleLimitModal && (
        <div
          onClick={() => setShowCapsuleLimitModal(false)}
          className="fixed inset-0 z-[128] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-modal-glass w-full max-w-sm space-y-4 rounded-[26px] border border-purple-400/40 p-5 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-purple-400/40 bg-purple-500/20 text-2xl">
              ⏳
            </div>
            <div className="space-y-1">
              <h3 className="text-[1rem] font-black text-white">
                Безкоштовний ліміт капсул вичерпано
              </h3>
              <p className="text-[0.78rem] leading-relaxed text-white/70">
                Ти вже створив(ла) 2 капсули цього місяця. Обери спосіб запечатати прогноз +1 рік
                прямо зараз:
              </p>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={isWatchingAd}
                onClick={handleUnlockCapsuleWithAd}
                className="w-full cursor-pointer rounded-full border border-purple-300/50 bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] py-3 text-[0.82rem] font-extrabold text-white active:scale-95 disabled:opacity-60"
              >
                {isWatchingAd ? '🎬 Завантаження реклами...' : '🎬 Подивитись рекламу (безкоштовно)'}
              </button>
              <button
                type="button"
                onClick={handleUnlockCapsuleWithTime}
                className="w-full cursor-pointer rounded-full border border-amber-400/50 bg-amber-500/20 py-3 text-[0.82rem] font-extrabold text-amber-200 active:scale-95"
              >
                🪙 Запечатати за 100 $TIME
              </button>
              <button
                type="button"
                onClick={() => setShowCapsuleLimitModal(false)}
                className="w-full cursor-pointer py-1.5 text-[0.74rem] font-bold text-white/45 hover:text-white"
              >
                Скасувати
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Goal Date & Time Picker Modal */}
      {schedulingGoalTitle && (
        <div
          onClick={() => setSchedulingGoalTitle(null)}
          className="fixed inset-0 z-[129] mx-auto flex max-w-[412px] items-center justify-center bg-black/75 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tc-modal-glass w-full max-w-sm space-y-4 rounded-[26px] border border-purple-400/40 p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[0.98rem] font-black text-white">📅 Записати у Розклад</h3>
              <button
                type="button"
                onClick={() => setSchedulingGoalTitle(null)}
                className="cursor-pointer text-white/55 hover:text-white"
              >
                ✕
              </button>
            </div>
            <p className="truncate rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[0.8rem] font-bold text-purple-200">
              🧭 {schedulingGoalTitle}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[0.68rem] font-extrabold uppercase text-white/60">
                  Дата
                </label>
                <input
                  type="date"
                  value={scheduleDateKey}
                  onChange={(e) => setScheduleDateKey(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-white/15 bg-black/45 px-3 py-2.5 font-mono text-[0.8rem] font-bold text-white focus:border-purple-400/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[0.68rem] font-extrabold uppercase text-white/60">
                  Час
                </label>
                <input
                  type="time"
                  value={scheduleStartTime}
                  onChange={(e) => setScheduleStartTime(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-white/15 bg-black/45 px-3 py-2.5 font-mono text-[0.8rem] font-bold text-white focus:border-purple-400/60 focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSchedulingGoalTitle(null)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/75"
              >
                Пізніше
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddGoalToSchedule?.({
                    title: schedulingGoalTitle,
                    dateKey: scheduleDateKey,
                    startTime: scheduleStartTime
                  });
                  playAppSound('celebrate');
                  triggerHaptic('success');
                  showToast(`📅 Записано на ${scheduleDateKey} о ${scheduleStartTime}!`);
                  setSchedulingGoalTitle(null);
                }}
                className="tc-btn-primary py-2.5 text-[0.78rem]"
              >
                Записати ✓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[130] mx-auto flex max-w-[380px] justify-center px-4">
          <div className="tc-modal-glass rounded-full border border-purple-400/45 px-4 py-2 text-[0.76rem] font-extrabold text-white shadow-xl">
            {toast}
          </div>
        </div>
      )}
      {/* Web Test AdMob Player */}
      {showWebTestAd && (
        <TestRewardedAdModal
          rewardLabel="Додаткова Капсула часу (+1 рік)"
          onRewarded={() => {
            setShowWebTestAd(false);
            setIsWatchingAd(false);
            setShowCapsuleLimitModal(false);
            createRealTimeCapsule();
          }}
          onDismiss={() => {
            setShowWebTestAd(false);
            setIsWatchingAd(false);
            showToast('Перегляньте рекламу до кінця, щоб запечатати капсулу');
          }}
        />
      )}
    </motion.div>
  );
}
