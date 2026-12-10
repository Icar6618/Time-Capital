export type UserPrimaryGoal = 'focus' | 'finance' | 'habits' | 'energy';

export interface PrimaryGoalDef {
  id: UserPrimaryGoal;
  label: string;
  emoji: string;
  subtitle: string;
  featuredModuleIds: string[];
}

export const PRIMARY_GOALS: PrimaryGoalDef[] = [
  {
    id: 'focus',
    label: 'Фокус',
    emoji: '🎯',
    subtitle: 'Глибока робота, таймери та стратегія',
    featuredModuleIds: ['timers', 'notes', 'strategy-5x5', 'social']
  },
  {
    id: 'finance',
    label: 'Фінанси',
    emoji: '💰',
    subtitle: 'Потік грошей, калькулятори та економія',
    featuredModuleIds: ['finance', 'startup-calc', 'cook-vs-buy', 'shop']
  },
  {
    id: 'habits',
    label: 'Звички',
    emoji: '🔥',
    subtitle: 'Дисципліна, стріки та змагання в Арені',
    featuredModuleIds: ['habits', 'social', 'life-calendar', 'shop']
  },
  {
    id: 'energy',
    label: 'Енергія',
    emoji: '⚡',
    subtitle: 'Харчування, ритм і відновлення',
    featuredModuleIds: ['recipe-vault', 'cook-vs-buy', 'habits', 'timers']
  }
];

const GOAL_KEY = 'tc3_user_primary_goal_v1';
const SHOW_ALL_KEY = 'tc3_more_show_all_v1';

export function getUserPrimaryGoal(): UserPrimaryGoal {
  try {
    const raw = localStorage.getItem(GOAL_KEY) as UserPrimaryGoal | null;
    if (raw && PRIMARY_GOALS.some((g) => g.id === raw)) return raw;
  } catch {
    // ignore
  }
  return 'focus';
}

export function setUserPrimaryGoal(goal: UserPrimaryGoal): void {
  try {
    localStorage.setItem(GOAL_KEY, goal);
  } catch {
    // ignore
  }
}

export function getShowAllModules(): boolean {
  try {
    return localStorage.getItem(SHOW_ALL_KEY) === '1';
  } catch {
    return false;
  }
}

export function setShowAllModules(showAll: boolean): void {
  try {
    localStorage.setItem(SHOW_ALL_KEY, showAll ? '1' : '0');
  } catch {
    // ignore
  }
}

export function getFeaturedModuleIds(goal: UserPrimaryGoal): string[] {
  return PRIMARY_GOALS.find((g) => g.id === goal)?.featuredModuleIds ?? PRIMARY_GOALS[0].featuredModuleIds;
}
