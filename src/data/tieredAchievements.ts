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
    id: 'unbreakable',
    category: 'discipline',
    icon: '🔥',
    title: 'Незламний',
    description: 'Тримай щоденний вогник без перерв',
    currentValue: 1,
    tiers: [3, 7, 30, 100, 365],
    rewards: [15, 30, 75, 150, 500],
    unlockedTier: 0,
    unlockedDates: []
  },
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
  }
];

export function loadTieredBadges(liveStreakDays?: number): TieredBadge[] {
  let list = DEFAULT_TIERED_BADGES;
  try {
    const raw = localStorage.getItem(TIERED_BADGES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TieredBadge[];
      if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
    }
  } catch {
    // ignore
  }
  if (typeof liveStreakDays === 'number') {
    list = list.map((b) =>
      b.id === 'unbreakable'
        ? {
            ...b,
            currentValue: Math.max(b.currentValue, liveStreakDays),
            unlockedTier: b.tiers.filter((t) => Math.max(b.currentValue, liveStreakDays) >= t).length
          }
        : b
    );
  }
  return list;
}

export function incrementTieredBadge(badgeId: string, delta = 1): number {
  const list = loadTieredBadges();
  let rewardEarned = 0;
  const updated = list.map((b) => {
    if (b.id !== badgeId) return b;
    const nextVal = b.currentValue + delta;
    let nextTier = b.unlockedTier;
    const nextDates = [...b.unlockedDates];
    while (nextTier < b.tiers.length && nextVal >= b.tiers[nextTier]) {
      rewardEarned += b.rewards[nextTier] || 0;
      nextDates.push(new Date().toISOString());
      nextTier += 1;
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
  return rewardEarned;
}
