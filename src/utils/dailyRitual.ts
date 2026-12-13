export interface MorningRitualEntry {
  energy: number; // 1..5
  sleepHours?: number; // auto-calculated hours
  sleepStart?: string; // "HH:MM"
  sleepEnd?: string; // "HH:MM"
  sleepPeriod?: string; // e.g. "Нічний сон" | "Пізній сон" | "Денний сон"
  mood?: number; // 1..5
  mainGoal: string;
  addedToSchedule?: boolean;
  completedAt: number;
}

export interface EveningRitualEntry {
  mainGoalDone: boolean;
  win: string;
  lesson: string;
  dayRating: number; // 1..5
  completedAt: number;
}

export interface DailyRitualDay {
  dateKey: string; // YYYY-MM-DD
  morning?: MorningRitualEntry;
  evening?: EveningRitualEntry;
}

const RITUAL_STORAGE_KEY = 'tc3_daily_rituals_v1';
export const RITUAL_CHANGED_EVENT = 'tc3-ritual-changed';

export function getTodayRitualKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadAllRituals(): Record<string, DailyRitualDay> {
  try {
    const raw = localStorage.getItem(RITUAL_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, DailyRitualDay>) : {};
  } catch {
    return {};
  }
}

export function getTodayRitual(): DailyRitualDay {
  const key = getTodayRitualKey();
  const all = loadAllRituals();
  return all[key] ?? { dateKey: key };
}

export function saveMorningRitual(entry: MorningRitualEntry): DailyRitualDay {
  const key = getTodayRitualKey();
  const all = loadAllRituals();
  const next: DailyRitualDay = {
    ...(all[key] ?? { dateKey: key }),
    morning: entry
  };
  all[key] = next;
  try {
    localStorage.setItem(RITUAL_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(RITUAL_CHANGED_EVENT, { detail: next }));
  }
  return next;
}

export function saveEveningRitual(entry: EveningRitualEntry): DailyRitualDay {
  const key = getTodayRitualKey();
  const all = loadAllRituals();
  const next: DailyRitualDay = {
    ...(all[key] ?? { dateKey: key }),
    evening: entry
  };
  all[key] = next;
  try {
    localStorage.setItem(RITUAL_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(RITUAL_CHANGED_EVENT, { detail: next }));
  }
  return next;
}

export function getLast7DaysRituals(): DailyRitualDay[] {
  const all = loadAllRituals();
  const res: DailyRitualDay[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    res.push(all[key] ?? { dateKey: key });
  }
  return res;
}
