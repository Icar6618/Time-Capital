import { getTodayRitual } from './dailyRitual';
import { getCurrentWeekReview } from './weeklyReview';
import type { MascotKey } from './mascot';

export type MascotMoodId = 'celebrating' | 'sleepy' | 'energized' | 'tired' | 'waiting';

export interface LiveMascotState {
  mood: MascotMoodId;
  mascotKey: MascotKey;
  badge: string;
  emoji: string;
  message: string;
  glowClass: string;
  borderClass: string;
}

export function getLiveMascotState(streakDays: number): LiveMascotState {
  const today = getTodayRitual();
  const weekReview = getCurrentWeekReview();
  const energy = today.morning?.energy ?? 0;
  const sleep = today.morning?.sleepHours ?? 0;

  if ((today.morning && today.evening) || weekReview) {
    return {
      mood: 'celebrating',
      mascotKey: 'top',
      badge: 'Святкує перемогу',
      emoji: '🎉',
      message:
        streakDays >= 3
          ? `Ти машина! Серія ${streakDays} дн. у вогні — день закрито на відмінно!`
          : 'Чудовий день! Усі ключові ритуали виконано, час відпочити.',
      glowClass: 'from-amber-500/25 via-purple-600/20 to-emerald-500/20',
      borderClass: 'border-amber-400/45'
    };
  }

  if (sleep > 0 && sleep < 6) {
    return {
      mood: 'sleepy',
      mascotKey: 'coffee',
      badge: 'Сонний режим',
      emoji: '😴',
      message: `Сон ${sleep} год — це замало. Сьогодні бережи сили й зроби лише 1 головну справу.`,
      glowClass: 'from-indigo-600/25 via-slate-800/25 to-purple-900/20',
      borderClass: 'border-indigo-400/40'
    };
  }

  if (energy > 0 && energy <= 2) {
    return {
      mood: 'tired',
      mascotKey: 'no_panic',
      badge: 'Режим відновлення',
      emoji: '🔋',
      message: 'Енергія зараз низька — зменш навантаження на 30%, випий води і не вигоряй.',
      glowClass: 'from-rose-500/20 via-purple-900/25 to-slate-900/20',
      borderClass: 'border-rose-400/35'
    };
  }

  if (energy >= 4) {
    return {
      mood: 'energized',
      mascotKey: 'at_100',
      badge: 'Заряджений на 100%',
      emoji: '⚡',
      message: today.morning?.mainGoal
        ? `Енергія на піку! Ідеальний момент закрити: «${today.morning.mainGoal}»`
        : 'Енергія на максимумі! Використай цей імпульс для головного прориву дня.',
      glowClass: 'from-emerald-500/20 via-purple-600/25 to-amber-500/15',
      borderClass: 'border-emerald-400/40'
    };
  }

  return {
    mood: 'waiting',
    mascotKey: 'hello',
    badge: 'Чекає на старт',
    emoji: '☀️',
    message:
      streakDays > 0
        ? `Серія ${streakDays} дн. тримається! Заповни ранковий ритуал, щоб я підлаштував план.`
        : 'Привіт! Заповни ранковий ритуал за 30 сек — і я підлаштуюся під твій стан.',
    glowClass: 'from-purple-600/25 via-fuchsia-600/15 to-indigo-600/20',
    borderClass: 'border-purple-400/35'
  };
}
