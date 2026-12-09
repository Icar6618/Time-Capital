import {
  ALL_COLLECTIBLE_TIERS_BY_CATEGORY,
  type CollectibleCategory
} from './collectibleAwards';

export type BadgeCategory = 'discipline' | 'focus' | 'tasks' | 'vision';

export interface TieredBadge {
  id: string;
  category: BadgeCategory;
  icon: string;
  title: string;
  description: string;
  currentValue: number;
  tiers: number[];
  rewards: number[];
  unlockedTier: number;
  unlockedDates: string[];
}

export const BADGE_CATEGORY_LABELS: Record<BadgeCategory, string> = {
  discipline: '🔥 Серія та Дисципліна',
  focus: '⏳ Фокус та Час',
  tasks: '🎯 Задачі та Цілі',
  vision: '🚀 Довгострокове бачення'
};

export const TIERED_BADGES_STORAGE_KEY = 'tc3_tiered_badges_v1';

export const DEFAULT_TIERED_BADGES: TieredBadge[] = [
  {
    id: 'weekend_hero',
    category: 'discipline',
    icon: '🛡️',
    title: 'Герой вихідних',
    description: 'Запалюй вогник у суботу та неділю поспіль',
    currentValue: 0,
    tiers: [2, 4, 12, 26],
    rewards: [20, 40, 100, 250],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'time_lord',
    category: 'focus',
    icon: '⏳',
    title: 'Володар часу',
    description: 'Накопичуй години чистого фокусу в таймері',
    currentValue: 0,
    tiers: [10, 50, 150, 500, 1000],
    rewards: [25, 60, 150, 300, 750],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'focus_sniper',
    category: 'focus',
    icon: '🎯',
    title: 'Снайпер фокусу',
    description: 'Завершуй фокус-сесії до кінця без переривань',
    currentValue: 0,
    tiers: [5, 25, 100, 250],
    rewards: [20, 50, 120, 300],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'early_start',
    category: 'focus',
    icon: '🌅',
    title: 'Ранній старт',
    description: 'Закривай першу задачу дня до 09:00 ранку',
    currentValue: 0,
    tiers: [3, 15, 50, 100],
    rewards: [15, 40, 100, 250],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'productivity_machine',
    category: 'tasks',
    icon: '⚡',
    title: 'Машина продуктивності',
    description: 'Виконуй заплановані та швидкі задачі сумарно',
    currentValue: 1,
    tiers: [25, 100, 500, 2500],
    rewards: [25, 60, 180, 500],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'perfect_day',
    category: 'tasks',
    icon: '💎',
    title: 'Ідеальний день',
    description: 'Виконуй 100% запланованих задач за добу',
    currentValue: 0,
    tiers: [3, 10, 30, 100],
    rewards: [20, 50, 150, 400],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'time_traveler',
    category: 'vision',
    icon: '🌌',
    title: 'Мандрівник у часі',
    description: 'Створюй капсули часу для себе в майбутньому',
    currentValue: 0,
    tiers: [1, 5, 15],
    rewards: [25, 75, 200],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'letter_from_past',
    category: 'vision',
    icon: '💌',
    title: 'Лист із минулого',
    description: 'Відкрий свою першу капсулу часу в призначену дату',
    currentValue: 0,
    tiers: [1],
    rewards: [100],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'slot_architect',
    category: 'vision',
    icon: '🔓',
    title: 'Архітектор слотів',
    description: 'Розширюй слоти функцій у Магазині $TIME',
    currentValue: 0,
    tiers: [1, 5, 15, 35, 75],
    rewards: [20, 40, 80, 150, 300],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'time_investor',
    category: 'vision',
    icon: '💰',
    title: 'Інвестор $TIME',
    description: 'Вкладай $TIME у покупки та прокачку додатку',
    currentValue: 0,
    tiers: [100, 500, 1500, 5000, 15000],
    rewards: [25, 60, 120, 250, 500],
    unlockedTier: 0,
    unlockedDates: []
  },
  {
    id: 'style_collector',
    category: 'vision',
    icon: '👑',
    title: 'Колекціонер стилю',
    description: 'Збирай міфічні рамки аватарки та шапки профілю',
    currentValue: 0,
    tiers: [1, 3, 10, 25, 50],
    rewards: [25, 50, 120, 250, 500],
    unlockedTier: 0,
    unlockedDates: []
  }
];

function readLiveBadgeMetrics(liveStreakDays?: number, liveTimeBalance?: number): Record<string, number> {
  const metrics: Record<string, number> = {};
  if (typeof liveStreakDays === 'number' && liveStreakDays > 0) {
    metrics.weekend_hero = Math.floor(liveStreakDays / 7);
  }
  if (typeof liveTimeBalance === 'number' && liveTimeBalance > 0) {
    metrics.time_investor = liveTimeBalance;
  }
  try {
    const capsulesRaw = localStorage.getItem('tc3_time_capsules_v1');
    if (capsulesRaw) {
      const caps = JSON.parse(capsulesRaw);
      if (Array.isArray(caps)) metrics.time_traveler = caps.length;
    }
  } catch {
    // ignore
  }
  try {
    let completedTasks = 0;
    let totalSlots = 0;
    const schedRaw = localStorage.getItem('tc3_schedule_tasks_v1');
    if (schedRaw) {
      const arr = JSON.parse(schedRaw);
      if (Array.isArray(arr)) {
        totalSlots += arr.length;
        completedTasks += arr.filter((t: { done?: boolean }) => t?.done).length;
      }
    }
    const quickRaw = localStorage.getItem('tc3_quick_tasks_v1');
    if (quickRaw) {
      const arr = JSON.parse(quickRaw);
      if (Array.isArray(arr)) {
        completedTasks += arr.filter((t: { done?: boolean }) => t?.done).length;
      }
    }
    const habitsRaw = localStorage.getItem('tc3_habits_v1');
    if (habitsRaw) {
      const arr = JSON.parse(habitsRaw);
      if (Array.isArray(arr)) {
        for (const h of arr) {
          if (h?.kind === 'build' && Array.isArray(h.completedDates)) {
            completedTasks += h.completedDates.length;
          }
        }
      }
    }
    if (completedTasks > 0) metrics.productivity_machine = completedTasks;
    if (totalSlots > 0) metrics.slot_architect = totalSlots;
  } catch {
    // ignore
  }
  try {
    const ownedFramesRaw = localStorage.getItem('tc3_owned_frames_v1');
    if (ownedFramesRaw) {
      const arr = JSON.parse(ownedFramesRaw);
      if (Array.isArray(arr)) metrics.style_collector = arr.length;
    }
  } catch {
    // ignore
  }
  try {
    const focusSec = Number(localStorage.getItem('tc3_total_focus_seconds_v1') || '0');
    if (focusSec >= 3600) metrics.time_lord = Math.floor(focusSec / 3600);
    const earlyRaw = localStorage.getItem('tc3_early_start_dates_v1');
    if (earlyRaw) {
      const arr = JSON.parse(earlyRaw);
      if (Array.isArray(arr) && arr.length > 0) metrics.early_start = arr.length;
    }
    const perfRaw = localStorage.getItem('tc3_perfect_day_dates_v1');
    if (perfRaw) {
      const arr = JSON.parse(perfRaw);
      if (Array.isArray(arr) && arr.length > 0) metrics.perfect_day = arr.length;
    }
    const openedCapsRaw = localStorage.getItem('tc3_opened_capsules_v1');
    if (openedCapsRaw) {
      const arr = JSON.parse(openedCapsRaw);
      if (Array.isArray(arr) && arr.length > 0) metrics.letter_from_past = arr.length;
    }
  } catch {
    // ignore
  }
  return metrics;
}

export function loadTieredBadges(liveStreakDays?: number, liveTimeBalance?: number): TieredBadge[] {
  let list = DEFAULT_TIERED_BADGES;
  try {
    const raw = localStorage.getItem(TIERED_BADGES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TieredBadge[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Filter out removed duplicates and merge in newly added default badges
        const filtered = parsed.filter((b) => b.id !== 'unbreakable');
        const existingIds = new Set(filtered.map((b) => b.id));
        const missing = DEFAULT_TIERED_BADGES.filter((b) => !existingIds.has(b.id));
        list = [...filtered, ...missing];
      }
    }
  } catch {
    // ignore
  }
  const liveMetrics = readLiveBadgeMetrics(liveStreakDays, liveTimeBalance);
  list = list.map((b) => {
    const liveVal = liveMetrics[b.id] ?? 0;
    const nextVal = Math.max(b.currentValue, liveVal);
    const nextTier = b.tiers.filter((t) => nextVal >= t).length;
    return {
      ...b,
      currentValue: nextVal,
      unlockedTier: Math.max(b.unlockedTier, nextTier)
    };
  });
  return list;
}

export const ACHIEVEMENT_UNLOCKED_EVENT = 'tc3_achievement_unlocked';
export const COLLECTIBLE_UNLOCKED_KEY = 'tc3_collectible_unlocked_v1';
export const COLLECTIBLE_CLAIMED_KEY = 'tc3_collectible_claimed_v1';

export interface AchievementUnlockPayload {
  id: string;
  title: string;
  subtitle: string;
  rewardTime: number;
}

export function dispatchAchievementUnlocked(payload: AchievementUnlockPayload): void {
  try {
    window.dispatchEvent(new CustomEvent<AchievementUnlockPayload>(ACHIEVEMENT_UNLOCKED_EVENT, { detail: payload }));
  } catch {
    // ignore
  }
}

export function getCollectibleUnlockedCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(COLLECTIBLE_UNLOCKED_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function getCollectibleClaimedCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(COLLECTIBLE_CLAIMED_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function getUnclaimedCollectibleReward(category: CollectibleCategory): {
  unclaimedCount: number;
  rewardTime: number;
} {
  const unlocked = getCollectibleUnlockedCounts()[category] ?? 0;
  const claimed = getCollectibleClaimedCounts()[category] ?? 0;
  if (unlocked <= claimed) return { unclaimedCount: 0, rewardTime: 0 };
  const tiers = ALL_COLLECTIBLE_TIERS_BY_CATEGORY[category] || [];
  const unclaimedTiers = tiers.slice(claimed, unlocked);
  return {
    unclaimedCount: unclaimedTiers.length,
    rewardTime: unclaimedTiers.reduce((acc, t) => acc + t.rewardTime, 0)
  };
}

export function getTotalUnclaimedCollectibles(): number {
  const cats = Object.keys(ALL_COLLECTIBLE_TIERS_BY_CATEGORY) as CollectibleCategory[];
  return cats.reduce((acc, cat) => acc + getUnclaimedCollectibleReward(cat).unclaimedCount, 0);
}

export function claimCollectibleCategoryReward(category: CollectibleCategory): number {
  const { unclaimedCount, rewardTime } = getUnclaimedCollectibleReward(category);
  if (unclaimedCount <= 0) return 0;
  const unlocked = getCollectibleUnlockedCounts()[category] ?? 0;
  const claimedMap = getCollectibleClaimedCounts();
  claimedMap[category] = unlocked;
  try {
    localStorage.setItem(COLLECTIBLE_CLAIMED_KEY, JSON.stringify(claimedMap));
  } catch {
    // ignore
  }
  return rewardTime;
}

const COLLECTIBLE_VECTOR_META: Record<
  CollectibleCategory,
  { id: string; title: string }
> = {
  ideas: { id: 'ideas-insights', title: 'Ідеї та інсайти' },
  days: { id: 'time-regularity', title: 'Час і регулярність' },
  streams: { id: 'finance-streams', title: 'Фінансові потоки' },
  missions: { id: 'daily-mission', title: 'Щоденні місії' },
  templates: { id: 'templates-structure', title: 'Структура дня' },
  audio: { id: 'audio-reports', title: 'Аудіо-звіти' },
  media: { id: 'media-visual', title: 'Медіа-архів' }
};

export function syncCollectibleProgress(
  counts: Partial<Record<CollectibleCategory, number>>,
  silent = false
): number {
  const prev = getCollectibleUnlockedCounts();
  let totalReward = 0;
  let changed = false;
  const next = { ...prev };

  (Object.keys(counts) as CollectibleCategory[]).forEach((cat) => {
    const val = counts[cat] ?? 0;
    const meta = COLLECTIBLE_VECTOR_META[cat];
    const tiers = ALL_COLLECTIBLE_TIERS_BY_CATEGORY[cat] || [];
    if (!meta || tiers.length === 0) return;
    const unlockedNow = tiers.filter((t) => val >= t.requirement).length;
    const prevUnlocked = prev[cat] ?? 0;
    if (unlockedNow > prevUnlocked) {
      next[cat] = unlockedNow;
      changed = true;
      const newlyUnlocked = tiers.slice(prevUnlocked, unlockedNow);
      const reward = newlyUnlocked.reduce((acc, t) => acc + t.rewardTime, 0);
      totalReward += reward;
      if (!silent) {
        dispatchAchievementUnlocked({
          id: meta.id,
          title: meta.title,
          subtitle: `Нова картка (${unlockedNow}/${tiers.length})`,
          rewardTime: reward
        });
      }
    }
  });

  if (changed) {
    try {
      localStorage.setItem(COLLECTIBLE_UNLOCKED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return totalReward;
}

export function incrementTieredBadge(badgeId: string, delta = 1): number {
  const list = loadTieredBadges();
  let rewardEarned = 0;
  let unlockedMeta: { title: string; tier: number; total: number } | null = null;
  const updated = list.map((b) => {
    if (b.id !== badgeId) return b;
    const nextVal = b.currentValue + delta;
    let nextTier = b.unlockedTier;
    const nextDates = [...b.unlockedDates];
    while (nextTier < b.tiers.length && nextVal >= b.tiers[nextTier]) {
      rewardEarned += b.rewards[nextTier] || 0;
      nextDates.push(new Date().toISOString());
      nextTier += 1;
      unlockedMeta = { title: b.title, tier: nextTier, total: b.tiers.length };
    }
    return {
      ...b,
      currentValue: nextVal,
      unlockedTier: nextTier,
      unlockedDates: nextDates
    };
  });
  try {
    localStorage.setItem(TIERED_BADGES_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  if (rewardEarned > 0 && unlockedMeta) {
    const meta = unlockedMeta as { title: string; tier: number; total: number };
    dispatchAchievementUnlocked({
      id: badgeId,
      title: meta.title,
      subtitle: `Рівень ${meta.tier}/${meta.total} розблоковано!`,
      rewardTime: rewardEarned
    });
  }
  return rewardEarned;
}
