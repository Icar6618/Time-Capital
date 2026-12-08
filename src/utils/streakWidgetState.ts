import { getAppLanguage } from './appLanguage';

export type StreakWidgetMood = 'lit' | 'frozen' | 'morning' | 'evening' | 'critical';

export interface StreakWidgetVisual {
  mood: StreakWidgetMood;
  icon: string;
  headline: string;
  subtext: string;
  cardCls: string;
  badgeCls: string;
}

export function getStreakWidgetVisual(
  streakDays: number,
  isTodayCompleted: boolean,
  isTodayFrozen = false
): StreakWidgetVisual {
  const isEn = getAppLanguage() !== 'uk';
  const now = new Date();
  const hour = now.getHours();
  const hoursLeft = Math.max(1, 24 - hour);

  if (isTodayFrozen) {
    return {
      mood: 'frozen',
      icon: '❄️',
      headline: isEn ? `${streakDays}d protected` : `${streakDays} дн. під захистом`,
      subtext: isEn
        ? 'Streak saved with a Freeze. Come back tomorrow!'
        : 'Серію врятовано заморозкою. Повертайся завтра!',
      cardCls: 'border-sky-400/45 bg-gradient-to-br from-sky-950/50 via-[#120b24] to-[#0d081c]',
      badgeCls: 'border-sky-400/40 bg-sky-500/20 text-sky-200'
    };
  }

  if (isTodayCompleted) {
    return {
      mood: 'lit',
      icon: '🔥',
      headline: isEn ? `Flame is lit · ${streakDays}d` : `Вогник горить · ${streakDays} дн.`,
      subtext: isEn
        ? 'Great job! Today is already counted.'
        : 'Чудова робота! Сьогоднішній день уже зараховано.',
      cardCls: 'border-amber-400/45 bg-gradient-to-br from-amber-950/45 via-[#180d29] to-[#120920]',
      badgeCls: 'border-amber-400/45 bg-amber-500/20 text-amber-200'
    };
  }

  if (hour >= 21) {
    return {
      mood: 'critical',
      icon: '🚨',
      headline: isEn ? `~${hoursLeft}h left!` : `Залишилось ~${hoursLeft} год!`,
      subtext: isEn
        ? 'Critical zone: complete 1 action to keep your streak.'
        : 'Критична зона: виконай 1 дію, щоб не втратити серію.',
      cardCls:
        'border-rose-500/65 bg-gradient-to-br from-rose-950/60 via-[#1a0a1f] to-[#12081a] animate-pulse',
      badgeCls: 'border-rose-400/55 bg-rose-500/25 text-rose-200'
    };
  }

  if (hour >= 18) {
    return {
      mood: 'evening',
      icon: '🌆',
      headline: isEn ? 'Evening! Your flame awaits' : 'Вечір! Вогник ще чекає',
      subtext: isEn
        ? `~${hoursLeft}h left today — finish 1 task or quest.`
        : `До кінця доби ~${hoursLeft} год — закрий 1 задачу або виклик.`,
      cardCls: 'border-amber-400/40 bg-gradient-to-br from-orange-950/40 via-[#150d26] to-[#120920]',
      badgeCls: 'border-amber-400/40 bg-amber-500/15 text-amber-200'
    };
  }

  return {
    mood: 'morning',
    icon: '✨',
    headline: isEn ? 'Start your day with 1 action' : 'Почни день із 1 дії',
    subtext: isEn
      ? `Streak: ${streakDays}d. Complete 1 task to light your flame.`
      : `Серія: ${streakDays} дн. Виконай 1 задачу, щоб запалити вогник.`,
    cardCls: 'border-purple-400/35 bg-gradient-to-br from-purple-950/45 via-[#140c24] to-[#0f081c]',
    badgeCls: 'border-purple-400/40 bg-purple-500/20 text-purple-200'
  };
}

export function syncNativeStreakWidget(
  streakDays: number,
  isTodayCompleted: boolean,
  isTodayFrozen = false
) {
  try {
    const bridge = (
      window as unknown as {
        TimeCapitalBridge?: {
          updateStreakWidget?: (days: number, lit: boolean, frozen: boolean) => void;
        };
      }
    ).TimeCapitalBridge;
    bridge?.updateStreakWidget?.(streakDays, isTodayCompleted, isTodayFrozen);
  } catch {
    // ignore in web browser
  }
}
