import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ANTI_PROCRASTINATION_TAGS,
  ChallengeDifficulty,
  LifeChallenge
} from '../data/lifeChallenges';
import { ALL_300_CHALLENGES, ALL_300_SKILL_NODES } from '../data/challenges300';
import { SkillNode } from '../data/skillTreeData';
import { LifeSkillTreeView } from './LifeSkillTreeView';
import { VoiceRecorderWidget } from './VoiceRecorderWidget';
import { addMemoriesToArchive } from '../utils/memoryArchive';

interface ChallengesViewProps {
  initialOpenQuestId?: string | null;
  onClearInitialQuest?: () => void;
  onClaimReward?: (addXp: number, addTime: number) => void;
  onQuestCompleted?: (questNodeId: string) => void;
  onAddToSchedule?: (task: {
    dateKey: string;
    title: string;
    startTime: string;
    durationMin: number;
    questNodeId?: string;
  }) => void;
}

interface ChallengeProgressEntry {
  completed: boolean;
  completedDate?: string;
  pendingReviewUntil?: number;
  note?: string;
  photoDataUrl?: string;
}

type ProgressMap = Record<number, ChallengeProgressEntry>;

const STORAGE_PROGRESS_KEY = 'tc3_try_everything_progress';
const STORAGE_CUSTOM_KEY = 'tc3_try_everything_custom';

const DIFFICULTY_STYLES: Record<
  ChallengeDifficulty,
  { badge: string; label: string; xp: number; time: number }
> = {
  Beginner: {
    badge: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300',
    label: 'Beginner',
    xp: 50,
    time: 15
  },
  Intermediate: {
    badge: 'border-amber-400/50 bg-amber-500/15 text-amber-300',
    label: 'Intermediate',
    xp: 150,
    time: 35
  },
  Hardcore: {
    badge: 'border-rose-500/70 bg-rose-500/20 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.35)]',
    label: 'Hardcore',
    xp: 400,
    time: 120
  }
};

export function ChallengesView({
  initialOpenQuestId,
  onClearInitialQuest,
  onClaimReward,
  onQuestCompleted,
  onAddToSchedule
}: ChallengesViewProps) {
  const [customChallenges, setCustomChallenges] = useState<LifeChallenge[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_KEY);
      return raw ? (JSON.parse(raw) as LifeChallenge[]) : [];
    } catch {
      return [];
    }
  });

  const [progress, setProgress] = useState<ProgressMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as ProgressMap) : {};
    } catch {
      return {};
    }
  });

  const [viewMode, setViewMode] = useState<'tree' | 'list'>('tree');
  const [verifyingChallenge, setVerifyingChallenge] = useState<LifeChallenge | null>(null);
  const [verifyChecks, setVerifyChecks] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false
  ]);
  const [verifyNote, setVerifyNote] = useState('');
  const [verifyPhotos, setVerifyPhotos] = useState<string[]>([]);
  const [verifyVideos, setVerifyVideos] = useState<string[]>([]);
  const [verifyAudios, setVerifyAudios] = useState<string[]>([]);
  const [showVerifyVoice, setShowVerifyVoice] = useState(false);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  const [rewardBanner, setRewardBanner] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Усі теми');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'Всі' | ChallengeDifficulty>('Всі');
  const [selectedStatus, setSelectedStatus] = useState<'Всі' | 'В процесі' | 'Виконані'>('Всі');
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [expandedDiaryId, setExpandedDiaryId] = useState<number | null>(null);
  const [expandedGuideId, setExpandedGuideId] = useState<number | null>(null);

  // Add custom challenge modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Кулінарія та гастрономія');
  const [newDifficulty, setNewDifficulty] = useState<ChallengeDifficulty>('Beginner');
  const [newDescription, setNewDescription] = useState('');
  const [newTime, setNewTime] = useState('2 год');
  const [newTags, setNewTags] = useState<string[]>(['#на_один_вечір']);

  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const topAnchorRef = useRef<HTMLDivElement | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    if (viewMode !== 'list') {
      setShowScrollTop(false);
      return;
    }
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement | Document | Window | null;
      let y = window.scrollY || document.documentElement.scrollTop || 0;
      if (target && 'scrollTop' in target && typeof target.scrollTop === 'number') {
        y = Math.max(y, target.scrollTop);
      }
      setShowScrollTop(y > 320);
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(customChallenges));
    } catch {
      // ignore quota errors
    }
  }, [customChallenges]);

  const allChallenges = useMemo(
    () => [...customChallenges, ...ALL_300_CHALLENGES],
    [customChallenges]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(allChallenges.map((c) => c.category)));
    return ['Усі теми', ...unique];
  }, [allChallenges]);

  // Stats
  const stats = useMemo(() => {
    const total = allChallenges.length;
    let done = 0;
    const byDiff: Record<ChallengeDifficulty, { done: number; total: number }> = {
      Beginner: { done: 0, total: 0 },
      Intermediate: { done: 0, total: 0 },
      Hardcore: { done: 0, total: 0 }
    };

    for (const c of allChallenges) {
      byDiff[c.difficulty].total += 1;
      if (progress[c.id]?.completed) {
        done += 1;
        byDiff[c.difficulty].done += 1;
      }
    }

    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct, byDiff };
  }, [allChallenges, progress]);

  // Filtered challenges
  const filteredChallenges = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allChallenges.filter((c) => {
      const isDone = Boolean(progress[c.id]?.completed);
      if (selectedCategory !== 'Усі теми' && c.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'Всі' && c.difficulty !== selectedDifficulty) return false;
      if (selectedStatus === 'Виконані' && !isDone) return false;
      if (selectedStatus === 'В процесі' && isDone) return false;
      if (activeTags.length > 0 && !activeTags.every((t) => c.tags.includes(t))) return false;
      if (q) {
        const hay = `${c.title} ${c.description} ${c.category} ${c.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allChallenges,
    progress,
    search,
    selectedCategory,
    selectedDifficulty,
    selectedStatus,
    activeTags
  ]);

  const toggleTagFilter = (tag: string) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleToggleComplete = (challenge: LifeChallenge) => {
    const prevEntry = progress[challenge.id];
    if (prevEntry?.completed) {
      setProgress((prev) => ({
        ...prev,
        [challenge.id]: { ...prev[challenge.id], completed: false }
      }));
      return;
    }

    // Anti-cheat quota check: Beginner 2/day, Intermediate 1/day, Hardcore 1/week
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const weekAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
    let sameDiffCount = 0;
    for (const c of allChallenges) {
      if (c.difficulty !== challenge.difficulty) continue;
      const entry = progress[c.id];
      if (!entry?.completed || !entry.completedDate) continue;
      if (challenge.difficulty === 'Hardcore') {
        if (new Date(entry.completedDate).getTime() >= weekAgoMs) sameDiffCount += 1;
      } else if (entry.completedDate === todayStr) {
        sameDiffCount += 1;
      }
    }

    const maxAllowed =
      challenge.difficulty === 'Beginner' ? 2 : 1;
    if (sameDiffCount >= maxAllowed) {
      const msg =
        challenge.difficulty === 'Beginner'
          ? 'Ліміт простих місій: максимум 2 на день. Повертайся завтра!'
          : challenge.difficulty === 'Intermediate'
            ? 'Ліміт середніх місій: максимум 1 на день. Повертайся завтра!'
            : 'Ліміт складних (Hardcore) місій: максимум 1 на тиждень.';
      setLimitNotice(msg);
      window.setTimeout(() => setLimitNotice(null), 3200);
      return;
    }

    setVerifyChecks([false, false, false]);
    setVerifyNote('');
    setVerifyPhotos([]);
    setVerifyVideos([]);
    setVerifyAudios([]);
    setShowVerifyVoice(false);
    setVerifyingChallenge(challenge);
  };

  useEffect(() => {
    const hasPending = Object.values(progress).some(
      (p) => !p.completed && p.pendingReviewUntil && p.pendingReviewUntil > 0
    );
    if (!hasPending) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      const readyIds = Object.entries(progress)
        .filter(([, p]) => !p.completed && p.pendingReviewUntil && now >= p.pendingReviewUntil)
        .map(([k]) => Number(k));
      if (readyIds.length === 0) return;

      setProgress((prev) => {
        const next = { ...prev };
        readyIds.forEach((cid) => {
          next[cid] = { ...next[cid], completed: true, pendingReviewUntil: undefined };
        });
        return next;
      });

      readyIds.forEach((cid) => {
        const ch = allChallenges.find((x) => x.id === cid);
        if (!ch) return;
        const reward = DIFFICULTY_STYLES[ch.difficulty];
        onClaimReward?.(reward.xp, reward.time);
        try {
          const rawTree = localStorage.getItem('tc3_skill_tree_completed_v4_web');
          const treeCompleted: string[] = rawTree ? JSON.parse(rawTree) : ['hub'];
          const nodeId = `c-${cid}`;
          if (!treeCompleted.includes(nodeId)) {
            treeCompleted.push(nodeId);
            localStorage.setItem('tc3_skill_tree_completed_v4_web', JSON.stringify(treeCompleted));
          }
          onQuestCompleted?.(nodeId);
        } catch {
          // ignore
        }
        const msg = `🎉 Все супер! Ваше завдання «${ch.title}» успішно пройшло перевірку — отримуйте нагороду: +${reward.xp} XP та +${reward.time} $TIME!`;
        setRewardBanner(msg);
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification('TIME CAPITAL · Завдання перевірено!', { body: msg });
          } catch {
            // ignore
          }
        }
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [progress, allChallenges, onClaimReward, onQuestCompleted]);

  const handleConfirmChallengeVerification = () => {
    if (!verifyingChallenge) return;
    const allChecked = verifyChecks[0] && verifyChecks[1] && verifyChecks[2];
    const hasMediaProof =
      verifyPhotos.length > 0 || verifyVideos.length > 0 || verifyAudios.length > 0;
    if (!allChecked || verifyNote.trim().length < 5 || !hasMediaProof) return;

    const todayStr = new Date().toISOString().slice(0, 10);
    const reviewUntil = Date.now() + 5 * 60 * 1000;
    setNowMs(Date.now());
    setProgress((prev) => ({
      ...prev,
      [verifyingChallenge.id]: {
        ...prev[verifyingChallenge.id],
        completed: false,
        completedDate: todayStr,
        pendingReviewUntil: reviewUntil,
        note: verifyNote.trim(),
        photoDataUrl: verifyPhotos[0] || prev[verifyingChallenge.id]?.photoDataUrl
      }
    }));

    // Archive all unlimited photos, videos & voice memos into «Історія»
    if (verifyPhotos.length > 0 || verifyVideos.length > 0 || verifyAudios.length > 0) {
      const mems: Parameters<typeof addMemoriesToArchive>[0] = [];
      verifyPhotos.forEach((url) =>
        mems.push({
          mediaType: 'photo',
          mediaUrl: url,
          source: 'challenge',
          sourceTitle: verifyingChallenge.title,
          category: verifyingChallenge.category,
          reflection: verifyNote.trim()
        })
      );
      verifyVideos.forEach((url) =>
        mems.push({
          mediaType: 'video',
          mediaUrl: url,
          source: 'challenge',
          sourceTitle: verifyingChallenge.title,
          category: verifyingChallenge.category,
          reflection: verifyNote.trim()
        })
      );
      verifyAudios.forEach((url) =>
        mems.push({
          mediaType: 'audio',
          mediaUrl: url,
          source: 'challenge',
          sourceTitle: verifyingChallenge.title,
          category: verifyingChallenge.category,
          reflection: verifyNote.trim()
        })
      );
      addMemoriesToArchive(mems);
    }

    setExpandedDiaryId(verifyingChallenge.id);
    setVerifyingChallenge(null);
  };

  const getAvailableUncompletedIds = () => {
    let treeCompleted: string[] = ['hub'];
    try {
      const raw = localStorage.getItem('tc3_skill_tree_completed_v4_web');
      if (raw) treeCompleted = JSON.parse(raw);
    } catch {
      // ignore
    }
    const doneSet = new Set<string>(treeCompleted);
    Object.entries(progress).forEach(([idStr, entry]) => {
      if (entry?.completed) doneSet.add(`c-${idStr}`);
    });
    doneSet.add('hub');

    const availableIds = new Set<number>();
    for (const node of ALL_300_SKILL_NODES) {
      if (node.id === 'hub') continue;
      if (doneSet.has(node.id)) continue;
      const isUnlocked = node.parentIds.some((pid) => doneSet.has(pid));
      if (isUnlocked) {
        const numId = Number(node.id.replace(/\D/g, ''));
        if (Number.isFinite(numId) && numId > 0) availableIds.add(numId);
      }
    }
    // Custom challenges are always available if not completed
    for (const c of customChallenges) {
      if (!progress[c.id]?.completed) availableIds.add(c.id);
    }
    return availableIds;
  };

  const handleOpenNodeInList = (node: SkillNode) => {
    const numId = Number(node.id.replace(/\D/g, ''));
    const target =
      allChallenges.find((c) => c.id === numId) ||
      allChallenges.find((c) => c.title.toLowerCase() === node.title.toLowerCase());

    setViewMode('list');
    if (!target) return;

    setSelectedCategory('Усі теми');
    setSelectedDifficulty('Всі');
    setSelectedStatus('Всі');
    setActiveTags([]);
    setSearch('');
    setHighlightedId(target.id);

    setTimeout(() => {
      cardRefs.current[target.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleRandomChallenge = () => {
    const availableIds = getAvailableUncompletedIds();
    const isAvailableAndNotDone = (c: LifeChallenge) =>
      !progress[c.id]?.completed && (availableIds.size === 0 || availableIds.has(c.id));

    const pool = filteredChallenges.filter(isAvailableAndNotDone);
    const source = pool.length > 0 ? pool : allChallenges.filter(isAvailableAndNotDone);
    if (source.length === 0) return;

    const pick = source[Math.floor(Math.random() * source.length)];
    setHighlightedId(pick.id);

    // Ensure it's visible if it was outside current filters
    if (!filteredChallenges.some((c) => c.id === pick.id)) {
      setSelectedCategory('Усі теми');
      setSelectedDifficulty('Всі');
      setSelectedStatus('Всі');
      setActiveTags([]);
      setSearch('');
    }

    setTimeout(() => {
      cardRefs.current[pick.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const handleUpdateDiary = (id: number, patch: Partial<ChallengeProgressEntry>) => {
    setProgress((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? { completed: true }),
        ...patch
      }
    }));
  };

  const handlePhotoUpload = (id: number, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleUpdateDiary(id, { photoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;
    const nextId = Math.max(1000, ...allChallenges.map((c) => c.id)) + 1;
    const created: LifeChallenge = {
      id: nextId,
      category: newCategory,
      title: newTitle.trim(),
      description: newDescription.trim(),
      difficulty: newDifficulty,
      tags: newTags.length > 0 ? newTags : ['#на_один_вечір'],
      estimatedTime: newTime.trim() || '2 год'
    };
    setCustomChallenges((prev) => [created, ...prev]);
    setNewTitle('');
    setNewDescription('');
    setNewTime('2 год');
    setIsAddModalOpen(false);
  };

  return (
    <div ref={topAnchorRef} className="flex flex-col gap-3.5 pb-6">
      {/* Header + Mode Switcher */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[1.18rem] font-extrabold tracking-tight text-white">
          Життєві виклики
        </h1>
        {viewMode === 'list' && (
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="cursor-pointer rounded-full border border-purple-300/55 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 px-3.5 py-1.5 text-[0.74rem] font-extrabold text-white shadow-[0_0_18px_rgba(139,92,246,0.45)] transition-transform hover:scale-[1.02] active:scale-95"
          >
            + Свій виклик
          </button>
        )}
      </div>

      {rewardBanner && (
        <div className="flex items-start justify-between gap-2 rounded-2xl border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-2.5 text-[0.76rem] font-bold text-emerald-100">
          <span>{rewardBanner}</span>
          <button
            type="button"
            onClick={() => setRewardBanner(null)}
            className="shrink-0 cursor-pointer text-xs text-emerald-200/75 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {limitNotice && (
        <div className="rounded-2xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2.5 text-center text-[0.76rem] font-bold text-amber-200">
          ⏳ {limitNotice}
        </div>
      )}

      {/* Mode Switcher: RPG Skill Tree vs List */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-black/40 p-1">
        <button
          type="button"
          onClick={() => setViewMode('tree')}
          className={`cursor-pointer rounded-xl py-2 text-[0.76rem] font-extrabold transition-all ${
            viewMode === 'tree'
              ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
              : 'text-white/55 hover:text-white'
          }`}
        >
          🌳 Дерево навичок
        </button>
        <button
          type="button"
          onClick={() => setViewMode('list')}
          className={`cursor-pointer rounded-xl py-2 text-[0.76rem] font-extrabold transition-all ${
            viewMode === 'list'
              ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
              : 'text-white/55 hover:text-white'
          }`}
        >
          📋 Список ({stats.done}/{stats.total})
        </button>
      </div>

      {viewMode === 'tree' ? (
        <LifeSkillTreeView
          initialOpenQuestId={initialOpenQuestId}
          onClearInitialQuest={onClearInitialQuest}
          onClaimReward={onClaimReward}
          onOpenInList={handleOpenNodeInList}
          onQuestCompleted={onQuestCompleted}
          onAddToSchedule={onAddToSchedule}
        />
      ) : (
        <>

      {/* Top Stats Panel */}
      <div className="tc-card space-y-3 border-purple-400/25 bg-[#120924]/75 p-4 backdrop-blur-xl">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-white/55">
              Загальний прогрес
            </p>
            <p className="mt-0.5 font-mono text-[1.15rem] font-black text-white">
              {stats.done} / {stats.total}{' '}
              <span className="text-[0.82rem] font-bold text-amber-300">({stats.pct}%)</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleRandomChallenge}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-400/55 bg-purple-500/20 px-3 py-1.5 text-[0.72rem] font-extrabold text-purple-100 shadow-[0_0_14px_rgba(139,92,246,0.3)] transition-all hover:bg-purple-500/30 active:scale-95"
          >
            <span>🎲</span>
            <span>Випадковий</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.pct}%` }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-purple-500 via-amber-400 to-orange-500 shadow-[0_0_14px_rgba(245,158,11,0.5)]"
          />
        </div>

        {/* Difficulty Counters */}
        <div className="grid grid-cols-3 gap-2">
          {(['Beginner', 'Intermediate', 'Hardcore'] as ChallengeDifficulty[]).map((diff) => (
            <div
              key={diff}
              className="rounded-2xl border border-white/10 bg-black/35 px-2.5 py-2 text-center"
            >
              <p className="text-[0.62rem] font-bold text-white/55">{diff}</p>
              <p className="mt-0.5 font-mono text-[0.82rem] font-black text-white">
                {stats.byDiff[diff].done}/{stats.byDiff[diff].total}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 rounded-2xl border border-white/12 bg-black/45 px-3.5 py-2.5 backdrop-blur-md focus-within:border-purple-400/65">
        <span className="text-sm text-white/45">🔍</span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Пошук за назвою, описом або тегом..."
          className="w-full bg-transparent text-[0.82rem] text-white placeholder:text-white/35 focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="cursor-pointer text-xs text-white/45 hover:text-white"
          >
            ✕
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 whitespace-nowrap cursor-pointer rounded-full border px-3 py-1.5 text-[0.72rem] font-bold transition-all ${
                active
                  ? 'border-purple-300/65 bg-purple-600/35 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                  : 'border-white/10 bg-white/[0.04] text-white/60 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Difficulty + Status Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none]">
          {(['Всі', 'Beginner', 'Intermediate', 'Hardcore'] as const).map((diff) => {
            const active = selectedDifficulty === diff;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[0.68rem] font-bold transition-all ${
                  active
                    ? diff === 'Hardcore'
                      ? 'border-rose-500/75 bg-rose-500/25 text-rose-200'
                      : 'border-amber-400/65 bg-amber-500/20 text-amber-200'
                    : 'border-white/10 bg-white/[0.03] text-white/55 hover:text-white'
                }`}
              >
                {diff}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          {(['Всі', 'В процесі', 'Виконані'] as const).map((st) => {
            const active = selectedStatus === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStatus(st)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[0.68rem] font-bold transition-all ${
                  active
                    ? 'border-purple-300/60 bg-purple-500/25 text-white'
                    : 'border-white/10 bg-white/[0.03] text-white/55 hover:text-white'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Anti-procrastination Format Tags */}
      <div className="flex flex-wrap items-center gap-1.5">
        {ANTI_PROCRASTINATION_TAGS.map((tag) => {
          const active = activeTags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTagFilter(tag)}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[0.68rem] font-bold transition-all ${
                active
                  ? 'border-purple-300/75 bg-purple-500/25 text-purple-100 shadow-[0_0_10px_rgba(168,85,247,0.35)]'
                  : 'border-white/10 bg-black/35 text-white/55 hover:border-white/25 hover:text-white'
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Challenges List */}
      <div className="space-y-3">
        {filteredChallenges.length === 0 ? (
          <div className="tc-card p-6 text-center">
            <p className="text-[0.86rem] font-bold text-white/75">
              За цими фільтрами викликів не знайдено
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('Усі теми');
                setSelectedDifficulty('Всі');
                setSelectedStatus('Всі');
                setActiveTags([]);
              }}
              className="mt-3 cursor-pointer text-[0.74rem] font-extrabold text-purple-300 hover:underline"
            >
              Скинути всі фільтри
            </button>
          </div>
        ) : (
          filteredChallenges.map((c) => {
            const entry = progress[c.id];
            const isDone = Boolean(entry?.completed);
            const pendingSecLeft =
              !isDone && entry?.pendingReviewUntil
                ? Math.max(0, Math.ceil((entry.pendingReviewUntil - nowMs) / 1000))
                : 0;
            const isPendingReview = pendingSecLeft > 0;
            const pendingTimerStr = `${String(Math.floor(pendingSecLeft / 60)).padStart(2, '0')}:${String(pendingSecLeft % 60).padStart(2, '0')}`;
            const isHighlighted = highlightedId === c.id;
            const isDiaryOpen = expandedDiaryId === c.id;
            const diffStyle = DIFFICULTY_STYLES[c.difficulty];

            return (
              <motion.div
                key={c.id}
                ref={(el) => {
                  cardRefs.current[c.id] = el;
                }}
                layout
                className={`tc-card space-y-3 p-4 transition-all ${
                  isHighlighted
                    ? 'border-amber-300/85 bg-amber-950/25 shadow-[0_0_28px_rgba(245,158,11,0.4)]'
                    : isDone
                      ? 'border-emerald-400/45 bg-emerald-950/20'
                      : isPendingReview
                        ? 'border-amber-400/55 bg-amber-950/20'
                        : c.difficulty === 'Hardcore'
                          ? 'border-rose-500/35 bg-[#150818]/80 hover:border-rose-400/60'
                          : 'border-white/12 bg-[#110822]/75 hover:border-purple-400/45'
                }`}
              >
                {isPendingReview && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-[0.72rem] font-bold text-amber-200">
                    <span>
                      ⏳ Ми перевіряємо ваше підтвердження. Якщо все добре — завдання стане зеленим!
                    </span>
                    <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 text-[0.62rem] font-extrabold text-amber-300">
                      На перевірці
                    </span>
                  </div>
                )}
                {/* Top Meta Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[0.66rem] font-extrabold uppercase tracking-wider text-purple-300/85">
                    {c.category}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded-full border border-white/10 bg-black/40 px-2 py-0.5 font-mono text-[0.64rem] text-white/70">
                      ⏱ {c.estimatedTime}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[0.64rem] font-extrabold ${diffStyle.badge}`}
                    >
                      {diffStyle.label}
                    </span>
                  </div>
                </div>

                {/* Title + Description + Checkbox */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3
                      className={`text-[0.94rem] font-extrabold leading-snug ${
                        isDone ? 'text-emerald-200 line-through' : 'text-white'
                      }`}
                    >
                      {c.title}
                    </h3>
                    <p className="mt-1 text-[0.76rem] leading-relaxed text-white/65">
                      {c.description}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedGuideId((prev) => (prev === c.id ? null : c.id))
                      }
                      className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[0.7rem] font-extrabold text-purple-300 hover:text-purple-200"
                    >
                      {expandedGuideId === c.id
                        ? '▾ Сховати детальний гайд'
                        : '▸ Детальніше: як виконати та що зарахується'}
                    </button>

                    {expandedGuideId === c.id && (
                      <div className="mt-2.5 space-y-2 rounded-2xl border border-purple-400/25 bg-black/35 p-3 text-[0.73rem] leading-relaxed text-white/75">
                        <div>
                          <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-300">
                            🎯 Контекст і мета
                          </p>
                          <p className="mt-0.5">
                            {c.description} Це завдання розвиває напрямок «{c.category}» та відкриває
                            доступ до наступних гілок і перехідних мостів у Дереві навичок.
                          </p>
                        </div>

                        <div>
                          <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-300">
                            📋 Покроковий план
                          </p>
                          <ol className="mt-0.5 list-decimal space-y-1 pl-4 text-white/70">
                            <li>
                              <strong>Підготовка:</strong> виділи орієнтовно {c.estimatedTime} без
                              відволікань і підготуй усе необхідне для «{c.title}».
                            </li>
                            <li>
                              <strong>Практика:</strong> виконай головну умову завдання повністю,
                              без скорочень і халтури.
                            </li>
                            <li>
                              <strong>Підтвердження:</strong> зроби фото, коротке відео або запиши
                              голосовий відгук та опиши враження у щоденнику.
                            </li>
                          </ol>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[0.68rem]">
                          <span className="font-bold text-emerald-300">
                            🏆 Нагорода: +{diffStyle.xp} XP · +{diffStyle.time} $TIME
                          </span>
                          <span className="text-white/50">
                            Статус: перевірка підтвердження модератором
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleComplete(c)}
                    aria-label="Виконано"
                    className={`mt-0.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 text-sm font-black transition-all ${
                      isDone
                        ? 'border-emerald-300 bg-emerald-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.7)]'
                        : 'border-white/25 bg-black/40 text-transparent hover:border-purple-400'
                    }`}
                  >
                    ✓
                  </button>
                </div>

                {/* Tags + Diary toggle */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <div className="flex flex-wrap gap-1">
                    {c.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[0.64rem] font-semibold text-white/55"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {isDone && (
                    <button
                      type="button"
                      onClick={() => setExpandedDiaryId(isDiaryOpen ? null : c.id)}
                      className="cursor-pointer text-[0.68rem] font-extrabold text-purple-300 hover:underline"
                    >
                      {isDiaryOpen ? 'Сховати враження ▲' : '📝 Враження / фото-пруф ▼'}
                    </button>
                  )}
                </div>

                {/* Personal Diary & Photo Proof Drawer */}
                <AnimatePresence>
                  {isDone && isDiaryOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2.5 overflow-hidden border-t border-white/10 pt-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[0.68rem] font-bold text-white/60">
                          Дата виконання:
                        </span>
                        <input
                          type="date"
                          value={entry?.completedDate || ''}
                          onChange={(e) =>
                            handleUpdateDiary(c.id, { completedDate: e.target.value })
                          }
                          className="rounded-lg border border-white/12 bg-black/45 px-2 py-1 font-mono text-[0.7rem] text-white focus:border-purple-400/60 focus:outline-none"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={entry?.note || ''}
                        onChange={(e) => handleUpdateDiary(c.id, { note: e.target.value })}
                        placeholder="Пара слів вражень про цей досвід..."
                        className="w-full resize-none rounded-xl border border-white/12 bg-black/45 p-2.5 text-[0.76rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <label className="cursor-pointer rounded-xl border border-purple-400/40 bg-purple-500/15 px-3 py-1.5 text-[0.7rem] font-extrabold text-purple-200 hover:bg-purple-500/25">
                          📷 {entry?.photoDataUrl ? 'Змінити фото-пруф' : 'Додати фото-пруф'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handlePhotoUpload(c.id, file);
                            }}
                          />
                        </label>
                        {entry?.photoDataUrl && (
                          <button
                            type="button"
                            onClick={() => handleUpdateDiary(c.id, { photoDataUrl: undefined })}
                            className="cursor-pointer text-[0.68rem] text-rose-300 hover:underline"
                          >
                            Видалити фото
                          </button>
                        )}
                      </div>

                      {entry?.photoDataUrl && (
                        <img
                          src={entry.photoDataUrl}
                          alt="Фото-пруф"
                          className="max-h-44 w-full rounded-2xl border border-white/15 object-cover"
                        />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Add Custom Challenge Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] mx-auto flex max-w-[430px] items-center justify-center bg-black/75 px-4 backdrop-blur-md"
          >
            <motion.form
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              onSubmit={handleAddCustomChallenge}
              className="tc-card w-full space-y-3.5 border-purple-400/35 bg-[#0f0620] p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[1rem] font-extrabold text-white">Додати свій виклик</h2>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="cursor-pointer text-white/55 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Назва виклику..."
                className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2.5 text-[0.82rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />

              <textarea
                rows={3}
                required
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Конкретний критерій виконання..."
                className="w-full resize-none rounded-xl border border-white/12 bg-black/45 p-3 text-[0.8rem] text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#160a2c] px-2.5 py-2 text-[0.76rem] text-white focus:outline-none"
                >
                  {categories
                    .filter((cat) => cat !== 'Усі теми')
                    .map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                </select>
                <select
                  value={newDifficulty}
                  onChange={(e) => setNewDifficulty(e.target.value as ChallengeDifficulty)}
                  className="rounded-xl border border-white/12 bg-[#160a2c] px-2.5 py-2 text-[0.76rem] text-white focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Hardcore">Hardcore</option>
                </select>
              </div>

              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="Орієнтовний час (напр. 2 год)"
                className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2 text-[0.8rem] text-white placeholder:text-white/35 focus:outline-none"
              />

              <div className="flex flex-wrap gap-1.5">
                {ANTI_PROCRASTINATION_TAGS.map((tag) => {
                  const active = newTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setNewTags((prev) =>
                          prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                        )
                      }
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[0.68rem] font-bold ${
                        active
                          ? 'border-purple-400/70 bg-purple-500/25 text-purple-200'
                          : 'border-white/10 bg-white/[0.04] text-white/55'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <button type="submit" className="tc-btn-primary w-full py-2.5 text-[0.8rem]">
                Зберегти виклик
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
      {/* 3-Step Verification Modal for List Challenges */}
      <AnimatePresence>
        {verifyingChallenge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] mx-auto flex max-w-[430px] items-center justify-center bg-black/75 px-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              className="tc-card w-full space-y-3.5 border-purple-400/40 bg-[#100622] p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[0.96rem] font-extrabold text-white">
                  Перевірка виконання (3 дії)
                </h2>
                <button
                  type="button"
                  onClick={() => setVerifyingChallenge(null)}
                  className="cursor-pointer text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <p className="text-[0.78rem] font-bold text-purple-200">
                {verifyingChallenge.title}
              </p>

              {[
                'Я реально виконав(ла) основний критерій цього виклику',
                'Я витратив(ла) необхідний час без скорочень і халтури',
                'Я готовий(а) зафіксувати цей досвід у своєму щоденнику'
              ].map((label, idx) => {
                const checked = verifyChecks[idx as 0 | 1 | 2];
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      setVerifyChecks((prev) => {
                        const next: [boolean, boolean, boolean] = [...prev] as [
                          boolean,
                          boolean,
                          boolean
                        ];
                        next[idx as 0 | 1 | 2] = !next[idx as 0 | 1 | 2];
                        return next;
                      })
                    }
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[0.75rem] transition-all ${
                      checked
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                        : 'border-white/10 bg-white/[0.03] text-white/75'
                    }`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border text-[0.65rem] font-black ${
                        checked
                          ? 'border-emerald-300 bg-emerald-500 text-white'
                          : 'border-white/30 bg-black/30 text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}

              <textarea
                rows={4}
                value={verifyNote}
                onChange={(e) => setVerifyNote(e.target.value)}
                placeholder="Опиши результат, емоції та враження від виклику (мін. 5 симв.)..."
                className="min-h-[104px] w-full resize-none rounded-2xl border border-white/12 bg-black/50 p-3 text-[0.8rem] leading-relaxed text-white placeholder:text-white/35 focus:border-purple-400/60 focus:outline-none"
              />

              {/* Unlimited Media Attachments (Camera / Gallery / Video / Voice) */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-2.5 py-2 text-[0.72rem] font-bold text-white/85 hover:bg-white/[0.08]">
                    <span>📷 Зробити фото</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setVerifyPhotos((prev) => [...prev, reader.result as string]);
                          }
                        };
                        reader.readAsDataURL(file);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-2.5 py-2 text-[0.72rem] font-bold text-white/85 hover:bg-white/[0.08]">
                    <span>🖼️ Фото ({verifyPhotos.length})</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        files.forEach((file) => {
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setVerifyPhotos((prev) => [...prev, reader.result as string]);
                            }
                          };
                          reader.readAsDataURL(file);
                        });
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-2.5 py-2 text-[0.72rem] font-bold text-white/85 hover:bg-white/[0.08]">
                    <span>🎥 Відео ({verifyVideos.length})</span>
                    <input
                      type="file"
                      accept="video/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        files.forEach((file) => {
                          const url = URL.createObjectURL(file);
                          setVerifyVideos((prev) => [...prev, url]);
                        });
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowVerifyVoice((v) => !v)}
                    className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[0.72rem] font-bold transition ${
                      showVerifyVoice
                        ? 'border-purple-400/60 bg-purple-500/25 text-white'
                        : 'border-white/12 bg-white/[0.04] text-white/85 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span>🎙️ Аудіо ({verifyAudios.length})</span>
                  </button>
                </div>

                {showVerifyVoice && (
                  <VoiceRecorderWidget
                    audioUrl={null}
                    onChangeAudio={(url) => {
                      if (url) {
                        setVerifyAudios((prev) => [...prev, url]);
                        setShowVerifyVoice(false);
                      }
                    }}
                  />
                )}

                {verifyPhotos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {verifyPhotos.map((src, idx) => (
                      <div key={idx} className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15">
                        <img src={src} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setVerifyPhotos((p) => p.filter((_, i) => i !== idx))}
                          className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/75 text-[0.55rem] text-white"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {verifyVideos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {verifyVideos.map((src, idx) => (
                      <div key={idx} className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black">
                        <video src={src} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setVerifyVideos((p) => p.filter((_, i) => i !== idx))}
                          className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/75 text-[0.55rem] text-white"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {verifyAudios.length > 0 && (
                  <div className="space-y-1.5">
                    {verifyAudios.map((src, idx) => (
                      <div key={idx} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
                        <audio src={src} controls className="h-7 flex-1" />
                        <button
                          type="button"
                          onClick={() => setVerifyAudios((p) => p.filter((_, i) => i !== idx))}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[0.65rem] text-white/75"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={
                  !(verifyChecks[0] && verifyChecks[1] && verifyChecks[2]) ||
                  verifyNote.trim().length < 5 ||
                  (verifyPhotos.length === 0 &&
                    verifyVideos.length === 0 &&
                    verifyAudios.length === 0)
                }
                onClick={handleConfirmChallengeVerification}
                className="tc-btn-primary w-full py-2.5 text-[0.8rem] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {verifyPhotos.length === 0 &&
                verifyVideos.length === 0 &&
                verifyAudios.length === 0
                  ? 'Додай фото, відео або аудіо для підтвердження'
                  : 'Підтвердити та зарахувати'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Floating Scroll-to-Top button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              topAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Повернутись нагору"
            className="fixed bottom-24 right-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#120b24]/75 text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-colors hover:border-purple-400/45 hover:bg-[#1a1033]/85 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>
        </>
      )}
    </div>
  );
}
