export type NavSlotId =
  | 'home'
  | 'schedule'
  | 'ai'
  | 'missions'
  | 'notes'
  | 'finance'
  | 'timers'
  | 'recipe-vault'
  | 'cook-vs-buy'
  | 'travel-gear'
  | 'time-capsule'
  | 'shop'
  | 'habits'
  | 'strategy-5x5';

export interface NavSlotOption {
  id: NavSlotId;
  icon: string;
  labelUk: string;
  labelEn: string;
  isMainTab?: boolean;
}

export const ALL_NAV_SLOT_OPTIONS: NavSlotOption[] = [
  { id: 'home', icon: '🏠', labelUk: 'Головна', labelEn: 'Home', isMainTab: true },
  { id: 'schedule', icon: '📅', labelUk: 'Розклад', labelEn: 'Schedule', isMainTab: true },
  { id: 'ai', icon: '✨', labelUk: 'AI Чат', labelEn: 'AI Chat', isMainTab: true },
  { id: 'missions', icon: '📋', labelUk: 'Виклики', labelEn: 'Quests', isMainTab: true },
  { id: 'notes', icon: '📝', labelUk: 'Нотатки', labelEn: 'Notes' },
  { id: 'finance', icon: '💎', labelUk: 'Фінанси', labelEn: 'Finance' },
  { id: 'timers', icon: '⏱️', labelUk: 'Таймери', labelEn: 'Timers' },
  { id: 'recipe-vault', icon: '📖', labelUk: 'Рецепти', labelEn: 'Recipes' },
  { id: 'cook-vs-buy', icon: '🍳', labelUk: 'Готувати', labelEn: 'Cook' },
  { id: 'travel-gear', icon: '🧳', labelUk: 'Багаж', labelEn: 'Gear' },
  { id: 'time-capsule', icon: '⏳', labelUk: 'Капсула', labelEn: 'Capsule' },
  { id: 'shop', icon: '🪙', labelUk: 'Магазин', labelEn: 'Store' },
  { id: 'habits', icon: '🔥', labelUk: 'Звички', labelEn: 'Habits' },
  { id: 'strategy-5x5', icon: '🧭', labelUk: '5×5', labelEn: '5×5' }
];

export const DEFAULT_NAV_SLOTS: NavSlotId[] = ['home', 'schedule', 'ai', 'missions'];

const STORAGE_KEY = 'tc3_bottom_nav_slots_v1';
export const BOTTOM_NAV_CHANGED_EVENT = 'tc3-bottom-nav-changed';

export function getBottomNavSlots(): NavSlotId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_NAV_SLOTS;
    const parsed = JSON.parse(raw) as string[];
    const valid = parsed.filter((id): id is NavSlotId =>
      ALL_NAV_SLOT_OPTIONS.some((o) => o.id === id)
    );
    if (valid.length >= 2 && valid.length <= 4) return valid;
  } catch {
    // ignore
  }
  return DEFAULT_NAV_SLOTS;
}

export function setBottomNavSlots(slots: NavSlotId[]): void {
  const unique = Array.from(new Set(slots)).slice(0, 4);
  if (unique.length === 0) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent<NavSlotId[]>(BOTTOM_NAV_CHANGED_EVENT, { detail: unique }));
}
