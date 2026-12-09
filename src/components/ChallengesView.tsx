import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ANTI_PROCRASTINATION_TAGS,
  ChallengeDifficulty,
  LifeChallenge
} from '../data/lifeChallenges';
import { ALL_300_CHALLENGES, ALL_300_SKILL_NODES } from '../data/challenges300';
import { localizeChallenge, localizeSkillNode } from '../data/challengesEn';
import { APP_LANG_CHANGED_EVENT, getAppLanguage, type SupportedLangCode } from '../utils/appLanguage';
import { SkillNode } from '../data/skillTreeData';
import { LifeSkillTreeView } from './LifeSkillTreeView';
import { VoiceRecorderWidget } from './VoiceRecorderWidget';
import { addMemoriesToArchive } from '../utils/memoryArchive';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import { FREE_LIMITS } from '../utils/freeLimits';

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
    label: 'Початковий',
    xp: 50,
    time: 15
  },
  Intermediate: {
    badge: 'border-amber-400/50 bg-amber-500/15 text-amber-300',
    label: 'Середній',
    xp: 150,
    time: 35
  },
  Hardcore: {
    badge: 'border-rose-500/70 bg-rose-500/20 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.35)]',
    label: 'Складний',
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
  const [listScope, setListScope] = useState<'frontier' | 'all'>('frontier');
  const [visibleLimit, setVisibleLimit] = useState<number>(40);
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [expandedDiaryId, setExpandedDiaryId] = useState<number | null>(null);
  const [expandedGuideId, setExpandedGuideId] = useState<number | null>(null);

  // Add custom challenge modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Кулінарія та гастрономія');
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tc3_custom_challenge_cats_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [customTags, setCustomTags] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tc3_custom_challenge_tags_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [isCatPickerOpen, setIsCatPickerOpen] = useState(false);
  const [catSearch, setCatSearch] = useState('');
  const [customCatDraft, setCustomCatDraft] = useState('');
  const [customTagDraft, setCustomTagDraft] = useState('');
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<{
    kind: 'cat' | 'tag';
    value: string;
  } | null>(null);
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

  const [appLang, setAppLang] = useState<SupportedLangCode>(() => getAppLanguage());

  useEffect(() => {
    const onLangChange = (e: Event) => {
      const next = (e as CustomEvent<SupportedLangCode>).detail ?? getAppLanguage();
      setAppLang(next);
    };
    window.addEventListener(APP_LANG_CHANGED_EVENT, onLangChange);
    return () => window.removeEventListener(APP_LANG_CHANGED_EVENT, onLangChange);
  }, []);

  const localized300Challenges = useMemo(
    () => ALL_300_CHALLENGES.map((c) => localizeChallenge(c, appLang)),
    [appLang]
  );

  const allChallenges = useMemo(
    () => [...customChallenges, ...localized300Challenges],
    [customChallenges, localized300Challenges]
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set([...customCategories, ...allChallenges.map((c) => c.category)])
    );
    return ['Усі теми', ...unique];
  }, [allChallenges, customCategories]);

  const allAvailableTags = useMemo(
    () => Array.from(new Set([...ANTI_PROCRASTINATION_TAGS, ...customTags])),
    [customTags]
  );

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
  // Progressive Ring / Unlocked Frontier IDs (Ring 1 + unlocked main/side branches + completed + custom)
  const frontierIdSet = useMemo(() => {
    let treeCompleted: string[] = ['hub'];
    try {
      const raw = localStorage.getItem('tc3_skill_tree_completed_v4_web');
      if (raw) treeCompleted = JSON.parse(raw);
    } catch {
      // ignore
    }
    const doneSet = new Set<string>(treeCompleted);
    const titleToId = new Map<string, number>();
    for (const c of allChallenges) {
      titleToId.set(c.title.trim().toLowerCase(), c.id);
    }
    Object.entries(progress).forEach(([idStr, entry]) => {
      if (entry?.completed) doneSet.add(`c-${idStr}`);
    });
    doneSet.add('hub');

    const allowed = new Set<number>();
    for (const node of ALL_300_SKILL_NODES) {
      if (node.id === 'hub') continue;
      const isUnlocked =
        doneSet.has(node.id) ||
        node.parentIds.includes('hub') ||
        node.parentIds.some((pid) => doneSet.has(pid));
      if (isUnlocked) {
        const matchedId =
          titleToId.get(node.title.trim().toLowerCase()) ??
          (node.id.startsWith('c-') ? Number(node.id.slice(2)) : NaN);
        if (Number.isFinite(matchedId) && matchedId > 0) allowed.add(matchedId);
      }
    }
    for (const c of customChallenges) {
      allowed.add(c.id);
    }
    if (highlightedId) allowed.add(highlightedId);
    return allowed;
  }, [allChallenges, progress, customChallenges, highlightedId]);

  const filteredChallenges = useMemo(() => {
    const q = search.trim().toLowerCase();
    const useFrontier = listScope === 'frontier' && !q && selectedCategory === 'Усі теми';
    return allChallenges.filter((c) => {
      if (useFrontier && !frontierIdSet.has(c.id)) return false;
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
    activeTags,
    listScope,
    frontierIdSet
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

    const titleToId = new Map<string, number>();
    for (const c of allChallenges) {
      titleToId.set(c.title.trim().toLowerCase(), c.id);
    }
    const availableIds = new Set<number>();
    for (const node of ALL_300_SKILL_NODES) {
      if (node.id === 'hub') continue;
      if (doneSet.has(node.id)) continue;
      const isUnlocked = node.parentIds.some((pid) => doneSet.has(pid));
      if (isUnlocked) {
        const matchedId =
          titleToId.get(node.title.trim().toLowerCase()) ??
          (node.id.startsWith('c-') ? Number(node.id.slice(2)) : NaN);
        if (Number.isFinite(matchedId) && matchedId > 0) availableIds.add(matchedId);
      }
    }
    // Custom challenges are always available if not completed
    for (const c of customChallenges) {
      if (!progress[c.id]?.completed) availableIds.add(c.id);
    }
    return availableIds;
  };

  const handleOpenNodeInList = (node: SkillNode) => {
    const cleanTitle = node.title.trim().toLowerCase();
    const numId = node.id.startsWith('c-') ? Number(node.id.slice(2)) : NaN;
    const target =
      allChallenges.find((c) => c.title.trim().toLowerCase() === cleanTitle) ||
      (Number.isFinite(numId) ? allChallenges.find((c) => c.id === numId) : undefined);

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

  const [rouletteState, setRouletteState] = useState<{
    items: LifeChallenge[];
    centerIndex: number;
    winner: LifeChallenge;
    done: boolean;
    secondsLeft: number;
  } | null>(null);
  const rouletteRafRef = useRef<number | null>(null);
  const rouletteFinishRef = useRef<(() => void) | null>(null);

  const jumpToChallenge = (pick: LifeChallenge) => {
    setHighlightedId(pick.id);
    if (!filteredChallenges.some((c) => c.id === pick.id)) {
      setSelectedCategory('Усі теми');
      setSelectedDifficulty('Всі');
      setSelectedStatus('Всі');
      setActiveTags([]);
      setSearch('');
    }
    setVisibleLimit((curr) => Math.max(curr, allChallenges.length));
    setTimeout(() => {
      cardRefs.current[pick.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  };

  useEffect(() => {
    return () => {
      if (rouletteRafRef.current) cancelAnimationFrame(rouletteRafRef.current);
    };
  }, []);

  const handleRandomChallenge = () => {
    const availableIds = getAvailableUncompletedIds();
    const isAvailableAndNotDone = (c: LifeChallenge) =>
      !progress[c.id]?.completed && (availableIds.size === 0 || availableIds.has(c.id));

    const pool = filteredChallenges.filter(isAvailableAndNotDone);
    const source = pool.length > 0 ? pool : allChallenges.filter(isAvailableAndNotDone);
    if (source.length === 0) return;

    const winner = source[Math.floor(Math.random() * source.length)];
    const startIdx = 2;
    const totalSteps = 60;
    const targetIndex = startIdx + totalSteps;
    const items: LifeChallenge[] = [];
    for (let i = 0; i < targetIndex + 6; i++) {
      items.push(source[Math.floor(Math.random() * source.length)]);
    }
    items[targetIndex] = winner;

    if (rouletteRafRef.current) cancelAnimationFrame(rouletteRafRef.current);

    // 3s fast + 2s medium + 1s slow dramatic crawl onto the winning slot = 6s total
    const DURATION_MS = 6000;
    const startTs = performance.now();
    let lastTickIdx = startIdx;

    const finishSpin = () => {
      if (rouletteRafRef.current) {
        cancelAnimationFrame(rouletteRafRef.current);
        rouletteRafRef.current = null;
      }
      setRouletteState({
        items,
        centerIndex: targetIndex,
        winner,
        done: true,
        secondsLeft: 0
      });
      playAppSound('celebrate');
      triggerHaptic('success');
      window.setTimeout(() => {
        setRouletteState(null);
        jumpToChallenge(winner);
      }, 1300);
    };

    rouletteFinishRef.current = finishSpin;

    setRouletteState({
      items,
      centerIndex: startIdx,
      winner,
      done: false,
      secondsLeft: 6
    });

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const t = Math.min(1, elapsed / DURATION_MS);

      // Piecewise smooth 3-phase spin:
      // 0..3s (t: 0..0.5): fast spin (0 -> 44 steps)
      // 3..5s (t: 0.5..0.8333): medium deceleration (44 -> 58.65 steps)
      // 5..6s (t: 0.8333..1): slow dramatic crawl (58.65 -> 60.0 steps, barely tipping onto winner)
      let progressSteps = 0;
      if (elapsed <= 3000) {
        const u = elapsed / 3000;
        // Slight ramp-up then fast cruise
        progressSteps = 44 * (u < 0.12 ? (u * u) / 0.12 : u - 0.06 + (0.06 * u));
        progressSteps = Math.min(44, 44 * Math.pow(u, 0.92));
      } else if (elapsed <= 5000) {
        const u = (elapsed - 3000) / 2000;
        // Smooth medium ease-out from 44 to 58.65
        const easedMed = 1 - Math.pow(1 - u, 2.15);
        progressSteps = 44 + 14.65 * easedMed;
      } else {
        const u = Math.min(1, (elapsed - 5000) / 1000);
        // Ultra-slow edge-of-seat crawl over the final 1.35 slots
        const easedSlow = 1 - Math.pow(1 - u, 3.6);
        progressSteps = 58.65 + 1.35 * easedSlow;
      }

      const currentPos = Math.min(targetIndex, startIdx + progressSteps);
      const roundedIdx = Math.round(currentPos);
      const secLeft = Math.max(0, Math.ceil((DURATION_MS - elapsed) / 1000));

      if (roundedIdx !== lastTickIdx) {
        lastTickIdx = roundedIdx;
        playAppSound('tap');
      }

      setRouletteState({
        items,
        centerIndex: currentPos,
        winner,
        done: false,
        secondsLeft: secLeft
      });

      if (t >= 1) {
        finishSpin();
      } else {
        rouletteRafRef.current = requestAnimationFrame(tick);
      }
    };

    rouletteRafRef.current = requestAnimationFrame(tick);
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
    <div
      ref={topAnchorRef}
      className={`relative flex flex-col gap-3.5 ${viewMode === 'tree' ? 'pb-0' : 'pb-6'}`}
    >
      {/* Unified Frosted Glass Header + Mode Switcher (Home TopBar style, full viewport width) */}
      <div
        className={`relative z-30 ml-[calc(50%-50vw)] -mt-20 w-screen bg-transparent pb-2.5 pt-20 backdrop-blur-md ${
          viewMode === 'list' ? 'border-b border-white/[0.06]' : ''
        }`}
      >
      <div className="mx-auto max-w-[430px] space-y-3 px-5">
      {/* Header + Mode Switcher */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[1.18rem] font-extrabold tracking-tight text-white">
          Життєві виклики
        </h1>
        {viewMode === 'list' && (
          <button
            type="button"
            disabled={customChallenges.length >= FREE_LIMITS.maxCustomChallenges}
            onClick={() => {
              if (customChallenges.length < FREE_LIMITS.maxCustomChallenges) {
                setIsAddModalOpen(true);
              }
            }}
            className={`rounded-full border px-3.5 py-1.5 text-[0.74rem] font-extrabold transition-transform ${
              customChallenges.length >= FREE_LIMITS.maxCustomChallenges
                ? 'cursor-not-allowed border-white/15 bg-white/[0.05] text-white/45'
                : 'cursor-pointer border-purple-300/55 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white shadow-[0_0_18px_rgba(139,92,246,0.45)] hover:scale-[1.02] active:scale-95'
            }`}
          >
            {customChallenges.length >= FREE_LIMITS.maxCustomChallenges
              ? `🔒 Ліміт (${customChallenges.length}/${FREE_LIMITS.maxCustomChallenges})`
              : '+ Свій виклик'}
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
      </div>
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
              <p className="text-[0.62rem] font-bold text-white/55">
                {DIFFICULTY_STYLES[diff].label}
              </p>
              <p className="mt-0.5 font-mono text-[0.82rem] font-black text-white">
                {stats.byDiff[diff].done}/{stats.byDiff[diff].total}
              </p>
            </div>
          ))}
        </div>

        {/* Progressive Ring Scope Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-black/35 p-1">
          <button
            type="button"
            onClick={() => {
              setListScope('frontier');
              setVisibleLimit(40);
            }}
            className={`cursor-pointer rounded-xl py-1.5 text-[0.7rem] font-extrabold transition-all ${
              listScope === 'frontier'
                ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white'
                : 'text-white/55 hover:text-white'
            }`}
          >
            🧭 Доступні ({frontierIdSet.size})
          </button>
          <button
            type="button"
            onClick={() => {
              setListScope('all');
              setVisibleLimit(40);
            }}
            className={`cursor-pointer rounded-xl py-1.5 text-[0.7rem] font-extrabold transition-all ${
              listScope === 'all'
                ? 'border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 text-white'
                : 'text-white/55 hover:text-white'
            }`}
          >
            📚 Усі ({allChallenges.length})
          </button>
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
                {diff === 'Всі' ? 'Всі' : DIFFICULTY_STYLES[diff].label}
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
          <>
          {filteredChallenges.slice(0, visibleLimit).map((c) => {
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
                    ? '!border-2 !border-amber-300 bg-amber-950/30 ring-2 ring-amber-400/70 shadow-[0_0_34px_rgba(251,191,36,0.65)]'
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
          })}
          {filteredChallenges.length > visibleLimit && (
            <button
              type="button"
              onClick={() => setVisibleLimit((n) => n + 40)}
              className="w-full cursor-pointer rounded-2xl border border-purple-400/40 bg-purple-500/15 py-3 text-[0.78rem] font-extrabold text-purple-100 hover:bg-purple-500/25"
            >
              Показати ще ({Math.min(40, filteredChallenges.length - visibleLimit)} з{' '}
              {filteredChallenges.length - visibleLimit})
            </button>
          )}
          </>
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

              {/* 1) Category, Difficulty & Time */}
              <div className="space-y-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsCatPickerOpen((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-purple-400/35 bg-[#160a2c] px-3 py-2.5 text-left text-[0.78rem] font-bold text-white"
                  >
                    <span className="truncate">📂 {newCategory}</span>
                    <span className="text-purple-300">{isCatPickerOpen ? '▴' : '▾'}</span>
                  </button>

                  {isCatPickerOpen && (
                    <div className="absolute left-0 right-0 top-full z-30 mt-1.5 space-y-2 rounded-2xl border border-purple-400/45 bg-[#0c051a] p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.88)]">
                    <input
                      type="text"
                      value={catSearch}
                      onChange={(e) => setCatSearch(e.target.value)}
                      placeholder="🔍 Пошук теми..."
                      className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-1.5 text-[0.75rem] text-white placeholder:text-white/35 outline-none"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={customCatDraft}
                        onChange={(e) => setCustomCatDraft(e.target.value)}
                        placeholder="+ Своя тема..."
                        className="min-w-0 flex-1 rounded-xl border border-white/12 bg-black/45 px-2.5 py-1.5 text-[0.74rem] text-white placeholder:text-white/35 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const clean = customCatDraft.trim();
                          if (!clean) return;
                          if (!customCategories.includes(clean)) {
                            const next = [clean, ...customCategories];
                            setCustomCategories(next);
                            try {
                              localStorage.setItem('tc3_custom_challenge_cats_v1', JSON.stringify(next));
                            } catch {
                              // ignore
                            }
                          }
                          setNewCategory(clean);
                          setCustomCatDraft('');
                        }}
                        className="shrink-0 cursor-pointer rounded-xl border border-purple-300/50 bg-purple-600/35 px-2.5 py-1.5 text-[0.7rem] font-extrabold text-white"
                      >
                        Додати
                      </button>
                    </div>
                    <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                      {categories
                        .filter(
                          (cat) =>
                            cat !== 'Усі теми' &&
                            cat.toLowerCase().includes(catSearch.trim().toLowerCase())
                        )
                        .map((cat) => {
                          const isCustom = customCategories.includes(cat);
                          return (
                            <div key={cat} className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setNewCategory(cat);
                                  setIsCatPickerOpen(false);
                                }}
                                className={`min-w-0 flex-1 cursor-pointer truncate rounded-xl px-2.5 py-1.5 text-left text-[0.74rem] font-bold transition ${
                                  newCategory === cat
                                    ? 'bg-purple-600/35 text-white'
                                    : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                                }`}
                              >
                                {isCustom ? `📁 ${cat}` : cat}
                              </button>
                              {isCustom && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteItem({ kind: 'cat', value: cat })}
                                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/[0.05] text-[0.68rem] text-white/55 hover:text-rose-300"
                                  title="Видалити тему"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Glass Difficulty Selector (Ukrainian) */}
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Beginner', 'Intermediate', 'Hardcore'] as const).map((diff) => {
                    const active = newDifficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setNewDifficulty(diff)}
                        className={`cursor-pointer rounded-xl border py-2 text-[0.72rem] font-extrabold transition ${
                          active
                            ? DIFFICULTY_STYLES[diff].badge
                            : 'border-white/10 bg-white/[0.04] text-white/55 hover:text-white'
                        }`}
                      >
                        {DIFFICULTY_STYLES[diff].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="Орієнтовний час (напр. 2 год)"
                className="w-full rounded-xl border border-white/12 bg-black/45 px-3 py-2 text-[0.8rem] text-white placeholder:text-white/35 focus:outline-none"
              />

              {/* 2) Title & Description */}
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

              <div className="space-y-2">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={customTagDraft}
                    onChange={(e) => setCustomTagDraft(e.target.value)}
                    placeholder="+ Свій хештег (напр. #спорт)..."
                    className="min-w-0 flex-1 rounded-xl border border-white/12 bg-black/45 px-3 py-1.5 text-[0.74rem] text-white placeholder:text-white/35 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const raw = customTagDraft.trim().replace(/\s+/g, '_');
                      if (!raw) return;
                      const tag = raw.startsWith('#') ? raw : `#${raw}`;
                      if (!customTags.includes(tag)) {
                        const next = [...customTags, tag];
                        setCustomTags(next);
                        try {
                          localStorage.setItem('tc3_custom_challenge_tags_v1', JSON.stringify(next));
                        } catch {
                          // ignore
                        }
                      }
                      setNewTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
                      setCustomTagDraft('');
                    }}
                    className="shrink-0 cursor-pointer rounded-xl border border-purple-300/50 bg-purple-600/35 px-2.5 py-1.5 text-[0.7rem] font-extrabold text-white"
                  >
                    + Тег
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {allAvailableTags.map((tag) => {
                    const active = newTags.includes(tag);
                    const isCustomTag = customTags.includes(tag);
                    return (
                      <div key={tag} className="inline-flex items-center gap-0.5">
                        <button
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
                        {isCustomTag && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteItem({ kind: 'tag', value: tag })}
                            className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-white/10 text-[0.6rem] text-white/60 hover:text-rose-300"
                            title="Видалити хештег"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {confirmDeleteItem && (
                <div className="space-y-2 rounded-2xl border border-rose-400/45 bg-rose-950/40 p-3 text-center">
                  <p className="text-[0.76rem] font-bold text-rose-100">
                    Видалити {confirmDeleteItem.kind === 'cat' ? 'тему' : 'хештег'} «
                    {confirmDeleteItem.value}»?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteItem(null)}
                      className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] py-1.5 text-[0.72rem] font-bold text-white/80"
                    >
                      Скасувати
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirmDeleteItem.kind === 'cat') {
                          const next = customCategories.filter((c) => c !== confirmDeleteItem.value);
                          setCustomCategories(next);
                          localStorage.setItem('tc3_custom_challenge_cats_v1', JSON.stringify(next));
                          if (newCategory === confirmDeleteItem.value) {
                            setNewCategory('Кулінарія та гастрономія');
                          }
                        } else {
                          const next = customTags.filter((t) => t !== confirmDeleteItem.value);
                          setCustomTags(next);
                          localStorage.setItem('tc3_custom_challenge_tags_v1', JSON.stringify(next));
                          setNewTags((prev) => prev.filter((t) => t !== confirmDeleteItem.value));
                        }
                        setConfirmDeleteItem(null);
                      }}
                      className="cursor-pointer rounded-xl border border-rose-400/50 bg-rose-500/30 py-1.5 text-[0.72rem] font-extrabold text-rose-100"
                    >
                      Видалити
                    </button>
                  </div>
                </div>
              )}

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
          <div className="pointer-events-none fixed bottom-24 left-1/2 z-40 flex w-full max-w-[412px] -translate-x-1/2 justify-end px-4">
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
              className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#120b24]/75 text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-colors hover:border-purple-400/45 hover:bg-[#1a1033]/85 active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="18 15 12 9 6 15" />
              </svg>
            </motion.button>
          </div>
        )}
      </AnimatePresence>
        </>
      )}

      {/* 5-Slot Vertical Drum Random Quest Roulette (30s spin with scroll tick sound) */}
      <AnimatePresence>
        {rouletteState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] mx-auto flex max-w-[430px] flex-col items-center justify-center bg-[#06030d]/92 px-5 backdrop-blur-xl"
          >
            <div className="mb-5 text-center">
              <p className="text-[0.72rem] font-extrabold uppercase tracking-[0.2em] text-purple-300/80">
                {rouletteState.done
                  ? appLang === 'uk'
                    ? '🎯 Твій виклик обрано!'
                    : '🎯 Your quest is chosen!'
                  : appLang === 'uk'
                    ? `🎲 Крутимо барабан · ${rouletteState.secondsLeft}с`
                    : `🎲 Spinning the drum · ${rouletteState.secondsLeft}s`}
              </p>
            </div>

            {/* 5-Slot Smooth Continuous Vertical Drum */}
            <div
              className="relative w-full overflow-hidden rounded-3xl"
              style={{ height: 330 }}
            >
              {/* Fixed Center Highlight Frame */}
              <div
                className={`pointer-events-none absolute inset-x-0 z-10 rounded-3xl transition-all duration-300 ${
                  rouletteState.done
                    ? 'border-2 border-purple-300 bg-gradient-to-r from-[#7c3aed]/35 via-[#9333ea]/30 to-[#6d28d9]/35 shadow-[0_0_38px_rgba(168,85,247,0.75)]'
                    : 'border border-purple-300/45 bg-white/[0.07] shadow-[0_0_28px_rgba(168,85,247,0.35)]'
                }`}
                style={{ top: 132, height: 66 }}
              />

              {/* Top & Bottom Fade Masks */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-24 bg-gradient-to-b from-[#06030d] via-[#06030d]/70 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-[#06030d] via-[#06030d]/70 to-transparent" />

              {/* Gliding Drum Strip (only render visible window around centerIndex for 60fps) */}
              {(() => {
                const SLOT_H = 66;
                const pos = rouletteState.centerIndex;
                const baseIdx = Math.floor(pos);
                const frac = pos - baseIdx;
                const offsets = [-3, -2, -1, 0, 1, 2, 3];
                return (
                  <div
                    className="absolute inset-x-0 will-change-transform"
                    style={{
                      transform: `translate3d(0, ${(2 - frac) * SLOT_H}px, 0)`
                    }}
                  >
                    {offsets.map((offset) => {
                      const idx = baseIdx + offset;
                      const item =
                        rouletteState.items[
                          Math.max(0, Math.min(rouletteState.items.length - 1, idx))
                        ];
                      const dist = Math.abs(offset - frac);
                      const opacity = Math.max(0.14, 1 - dist * 0.36);
                      const scale = Math.max(0.86, 1 - dist * 0.06);
                      const isWinnerCenter = dist < 0.48;
                      return (
                        <div
                          key={offset}
                          className="flex items-center justify-center px-4 text-center"
                          style={{
                            position: 'absolute',
                            left: 0,
                            right: 0,
                            top: offset * SLOT_H,
                            height: SLOT_H,
                            opacity,
                            transform: `scale(${scale})`
                          }}
                        >
                          <div
                            className={`flex h-[56px] w-full items-center justify-center rounded-2xl px-4 ${
                              isWinnerCenter
                                ? 'text-[0.96rem] font-black text-white'
                                : 'border border-white/[0.04] bg-white/[0.02] text-[0.8rem] font-semibold text-white/60'
                            }`}
                          >
                            <span className="line-clamp-2 leading-snug">{item?.title}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {!rouletteState.done && (
              <button
                type="button"
                onClick={() => rouletteFinishRef.current?.()}
                className="mt-6 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] px-5 py-2 text-[0.76rem] font-bold text-white/70 hover:text-white active:scale-95"
              >
                ⏩ {appLang === 'uk' ? 'Перейти до результату' : 'Skip to result'}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
