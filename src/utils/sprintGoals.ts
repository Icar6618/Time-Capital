export interface SprintMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface SprintGoal {
  id: string;
  title: string;
  horizonDays: 30 | 90;
  createdAt: number;
  targetDate: number;
  milestones: SprintMilestone[];
}

const STORAGE_KEY = 'tc3_sprint_goals_v1';
export const SPRINT_GOALS_CHANGED_EVENT = 'tc3-sprint-goals-changed';

export function loadSprintGoals(): SprintGoal[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SprintGoal[]) : [];
  } catch {
    return [];
  }
}

export function saveSprintGoals(goals: SprintGoal[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SPRINT_GOALS_CHANGED_EVENT, { detail: goals }));
  }
}

export function getGoalProgress(goal: SprintGoal): { done: number; total: number; pct: number } {
  const total = goal.milestones.length;
  const done = goal.milestones.filter((m) => m.done).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { done, total, pct };
}

export function getDaysLeft(targetDate: number): number {
  const diff = targetDate - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
