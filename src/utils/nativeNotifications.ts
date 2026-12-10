import { getAppLanguage, type SupportedLangCode } from './appLanguage';

export interface NativeNotificationPrefs {
  focusReminder?: { push?: boolean };
  autoReminders?: boolean;
  reminderTime?: string; // "HH:MM"
  streakSaver?: { push?: boolean };
  morningRitual?: { push?: boolean }; // 08:30
  streakRisk?: { push?: boolean };    // 20:00
  eveningRitual?: { push?: boolean }; // 21:30
}

const NOTIF_STORAGE_KEY = 'tc3_notification_prefs_v2';
const FOCUS_REMINDER_ID = 9101;
const STREAK_SAVER_ID = 9102;
const MORNING_RITUAL_ID = 9103;
const STREAK_RISK_ID = 9104;
const EVENING_RITUAL_ID = 9105;
const TEST_NOTIFICATION_ID = 9199;

interface TimeCapitalNotifBridge {
  requestNotificationPermission?: () => void;
  scheduleLocalReminder?: (
    reminderId: number,
    triggerAtMs: number,
    title: string,
    body: string,
    targetScreen: string
  ) => void;
  cancelLocalReminder?: (reminderId: number) => void;
}

function getBridge(): TimeCapitalNotifBridge | null {
  if (typeof window === 'undefined') return null;
  const b = (window as unknown as { TimeCapitalBridge?: TimeCapitalNotifBridge }).TimeCapitalBridge;
  return b || null;
}

function getNotifLang(): SupportedLangCode {
  try {
    return getAppLanguage();
  } catch {
    return 'uk';
  }
}

export function requestNativeNotificationPermission(): void {
  const bridge = getBridge();
  if (bridge?.requestNotificationPermission) {
    try {
      bridge.requestNotificationPermission();
    } catch {
      // ignore
    }
  }
  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
}

function computeNextTriggerMs(hour: number, minute: number): number {
  const now = new Date();
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
    0,
    0
  );
  if (target.getTime() <= now.getTime() + 15_000) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

function hashToNotifId(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) | 0;
  }
  return 10000 + (Math.abs(h) % 49000);
}

export function syncNotificationSchedule(prefs: NativeNotificationPrefs): void {
  const bridge = getBridge();
  if (!bridge?.scheduleLocalReminder || !bridge?.cancelLocalReminder) return;

  const lang = getNotifLang();

  // 1. Daily focus reminder
  if (prefs.focusReminder?.push) {
    let hour = 17;
    let minute = 0;
    if (!prefs.autoReminders && prefs.reminderTime && /^\d{1,2}:\d{2}$/.test(prefs.reminderTime)) {
      const [h, m] = prefs.reminderTime.split(':').map(Number);
      if (Number.isFinite(h) && Number.isFinite(m)) {
        hour = Math.min(23, Math.max(0, h));
        minute = Math.min(59, Math.max(0, m));
      }
    }
    const triggerAt = computeNextTriggerMs(hour, minute);
    bridge.scheduleLocalReminder(
      FOCUS_REMINDER_ID,
      triggerAt,
      lang === 'ja'
        ? '⏳ TIME CAPITAL — フォーカスタイム'
        : lang === 'en'
          ? '⏳ TIME CAPITAL — Focus Time'
          : '⏳ TIME CAPITAL — Час фокусу',
      lang === 'ja'
        ? 'スケジュールを確認して、今日の $TIME を獲得しましょう。'
        : lang === 'en'
          ? 'Check your schedule and earn $TIME for your day.'
          : 'Зазирни у розклад і зароби $TIME за сьогоднішній день.',
      'schedule'
    );
  } else {
    bridge.cancelLocalReminder(FOCUS_REMINDER_ID);
  }

  // 2. Evening streak saver (21:00) — includes remaining habits count if any
  if (prefs.streakSaver?.push) {
    let remainingHabits = 0;
    try {
      const rawH = localStorage.getItem('tc3_habits_v1');
      if (rawH) {
        const list = JSON.parse(rawH) as Array<{ kind?: string; completedDates?: string[] }>;
        const now = new Date();
        const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        remainingHabits = list.filter(
          (h) => h.kind === 'build' && !(h.completedDates || []).includes(todayKey)
        ).length;
      }
    } catch {
      // ignore
    }
    const triggerAt = computeNextTriggerMs(21, 0);
    bridge.scheduleLocalReminder(
      STREAK_SAVER_ID,
      triggerAt,
      lang === 'ja'
        ? '🔥 連続記録を守ろう！'
        : lang === 'en'
          ? '🔥 Don’t lose your streak!'
          : '🔥 Не втрать свій вогник!',
      remainingHabits > 0
        ? lang === 'ja'
          ? `今日の習慣があと${remainingHabits}件残っています — 日付が変わる前にチェックしましょう！`
          : lang === 'en'
            ? `You still have ${remainingHabits} habits left today — check them off before midnight!`
            : `У тебе залишилось ${remainingHabits} невиконаних звичок на сьогодні — відміть їх до опівночі!`
        : lang === 'ja'
          ? '日付が変わる前に少なくとも1つのアクションを完了して、連続記録をキープしましょう。'
          : lang === 'en'
            ? 'Complete at least 1 task before midnight to keep your streak alive.'
            : 'Виконай хоча б 1 дію до опівночі, щоб зберегти серію.',
      'home'
    );
  } else {
    bridge.cancelLocalReminder(STREAK_SAVER_ID);
  }

  // 3. Morning Ritual (08:30)
  if (prefs.morningRitual?.push !== false) {
    bridge.scheduleLocalReminder(
      MORNING_RITUAL_ID,
      computeNextTriggerMs(8, 30),
      lang === 'ja'
        ? '☀️ 朝のルーティン（30秒）'
        : lang === 'en'
          ? '☀️ Morning Ritual (30 sec)'
          : '☀️ Ранковий ритуал (30 сек)',
      lang === 'ja'
        ? '睡眠・エネルギーを記録して、今日の最優先目標を1つ決めましょう！'
        : lang === 'en'
          ? 'Log your sleep & energy and set your 1 Main Goal for today!'
          : 'Відміть сон, енергію та задай 1 головну ціль на сьогодні (+20 XP).',
      'home'
    );
  } else {
    bridge.cancelLocalReminder(MORNING_RITUAL_ID);
  }

  // 4. Streak Risk Warning (20:00)
  if (prefs.streakRisk?.push !== false) {
    bridge.scheduleLocalReminder(
      STREAK_RISK_ID,
      computeNextTriggerMs(20, 0),
      lang === 'ja'
        ? '🔥 連続記録のピンチ！'
        : lang === 'en'
          ? '🔥 Streak at risk!'
          : '🔥 Ризик втрати стріку!',
      lang === 'ja'
        ? '残り4時間です。1つアクションを完了して連続記録を守りましょう。'
        : lang === 'en'
          ? '4 hours left today. Complete 1 quick action to protect your streak.'
          : 'До кінця дня 4 години — виконай 1 швидку дію, щоб не втратити серію.',
      'home'
    );
  } else {
    bridge.cancelLocalReminder(STREAK_RISK_ID);
  }

  // 5. Evening Wrap-up Ritual (21:30)
  if (prefs.eveningRitual?.push !== false) {
    bridge.scheduleLocalReminder(
      EVENING_RITUAL_ID,
      computeNextTriggerMs(21, 30),
      lang === 'ja'
        ? '🌙 夜の振り返り（30秒）'
        : lang === 'en'
          ? '🌙 Evening Wrap-up (30 sec)'
          : '🌙 Вечірній підсумок дня (30 сек)',
      lang === 'ja'
        ? '今日の小さな勝利と学びを記録して +25 XP を獲得しましょう。'
        : lang === 'en'
          ? 'Log 1 win and 1 lesson from today to earn +25 XP.'
          : 'Зафіксуй 1 перемогу дня та головний інсайт (+25 XP · +15 $TIME).',
      'home'
    );
  } else {
    bridge.cancelLocalReminder(EVENING_RITUAL_ID);
  }
}

export function syncNotificationScheduleFromStorage(): void {
  try {
    const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (!raw) {
      syncNotificationSchedule({
        focusReminder: { push: true },
        autoReminders: true,
        reminderTime: '17:00',
        streakSaver: { push: true },
      });
      return;
    }
    const parsed = JSON.parse(raw) as NativeNotificationPrefs;
    syncNotificationSchedule(parsed);
  } catch {
    // ignore
  }
}

export function scheduleTaskNotification(params: {
  id: string;
  title: string;
  dateKey: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  reminderBeforeMin?: number;
}): void {
  const bridge = getBridge();
  if (!bridge?.scheduleLocalReminder) return;

  const [y, mo, d] = params.dateKey.split('-').map(Number);
  const [h, mi] = params.startTime.split(':').map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(d) || !Number.isFinite(h) || !Number.isFinite(mi)) {
    return;
  }

  const eventMs = new Date(y, mo - 1, d, h, mi, 0, 0).getTime();
  const leadMs = (params.reminderBeforeMin ?? 10) * 60_000;
  const now = Date.now();
  const triggerAt = eventMs - leadMs > now + 5_000 ? eventMs - leadMs : eventMs;
  if (triggerAt <= now + 5_000) return;

  const lang = getNotifLang();
  const notifId = hashToNotifId(params.id);
  bridge.scheduleLocalReminder(
    notifId,
    triggerAt,
    lang === 'ja'
      ? `⏰ まもなく開始: ${params.title}`
      : lang === 'en'
        ? `⏰ Upcoming: ${params.title}`
        : `⏰ Скоро: ${params.title}`,
    lang === 'ja'
      ? `TIME CAPITAL のスケジュールで ${params.startTime} に予定されています。`
      : lang === 'en'
        ? `Scheduled at ${params.startTime} in your TIME CAPITAL plan.`
        : `Заплановано на ${params.startTime} у твоєму розкладі TIME CAPITAL.`,
    'schedule'
  );
}

export function sendTestNotification(): 'native' | 'web' | 'unsupported' {
  requestNativeNotificationPermission();
  const lang = getNotifLang();
  const title =
    lang === 'ja'
      ? '⏳ TIME CAPITAL — 通知が有効です！'
      : lang === 'en'
        ? '⏳ TIME CAPITAL — Notifications Active!'
        : '⏳ TIME CAPITAL — Сповіщення працюють!';
  const body =
    lang === 'ja'
      ? '連続記録やスケジュールのリマインダーがここに届きます。'
      : lang === 'en'
        ? 'Your streak and schedule reminders will arrive right here.'
        : 'Нагадування про вогник та розклад приходитимуть саме сюди.';

  const bridge = getBridge();
  if (bridge?.scheduleLocalReminder) {
    bridge.scheduleLocalReminder(
      TEST_NOTIFICATION_ID,
      Date.now() + 3000,
      title,
      body,
      'home'
    );
    return 'native';
  }

  if (typeof Notification !== 'undefined') {
    if (Notification.permission === 'granted') {
      window.setTimeout(() => {
        try {
          new Notification(title, { body, icon: '/logo.png' });
        } catch {
          // ignore
        }
      }, 3000);
      return 'web';
    }
    Notification.requestPermission().then((perm) => {
      if (perm === 'granted') {
        window.setTimeout(() => {
          try {
            new Notification(title, { body, icon: '/logo.png' });
          } catch {
            // ignore
          }
        }, 3000);
      }
    }).catch(() => {});
    return 'web';
  }

  return 'unsupported';
}
