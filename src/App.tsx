import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  applyMotionPreference,
  getDailyMotivation,
  getUserPrefs,
  playAppSound,
  PREFS_CHANGED_EVENT,
  triggerHaptic,
  type UserPrefs
} from './utils/userPrefs';
import { TopBar } from './components/TopBar';
import { Mark1GlassFilter } from './components/Mark1GlassFilter';
import { BottomNav, MainTabId } from './components/BottomNav';
import {
  BOTTOM_NAV_CHANGED_EVENT,
  getBottomNavSlots,
  type NavSlotId
} from './utils/bottomNavConfig';
import { DayBalanceCard } from './components/DayBalanceCard';
import { ScheduleView } from './components/ScheduleView';
import { MoreView } from './components/MoreView';
const ChallengesView = lazy(() => import('./components/ChallengesView').then((m) => ({ default: m.ChallengesView })));
const ProfileModal = lazy(() => import('./components/ProfileModal').then((m) => ({ default: m.ProfileModal })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })));
import { CompleteProfileModal } from './components/CompleteProfileModal';
import { StreakDetailsModal } from './components/StreakDetailsModal';
import { StreakScreen } from '../onboarding/src/screens/StreakScreen';
import { NoteTagItem, QuickNoteItem, QuickNoteModal } from './components/QuickNoteModal';
import { NotesListModal, QuickTodoTask } from './components/NotesListModal';
import {
  FinancialFlowModal,
  FinancialStream,
  HomeTimeValueWidgetConfig,
  TimeValuePeriod
} from './components/FinancialFlowModal';
import type { RecipeCookVsBuyPayload } from './components/RecipeVaultModal';
const LifeCalendarModal = lazy(() => import('./components/LifeCalendarModal').then((m) => ({ default: m.LifeCalendarModal })));
const TimeCapsuleModal = lazy(() => import('./components/TimeCapsuleModal').then((m) => ({ default: m.TimeCapsuleModal })));
const HistoryAlbumModal = lazy(() => import('./components/HistoryAlbumModal').then((m) => ({ default: m.HistoryAlbumModal })));
const StartupCalculatorsModal = lazy(() => import('./components/StartupCalculatorsModal').then((m) => ({ default: m.StartupCalculatorsModal })));
const TimeStoreModal = lazy(() => import('./components/TimeStoreModal').then((m) => ({ default: m.TimeStoreModal })));
const CookVsBuyModal = lazy(() => import('./components/CookVsBuyModal').then((m) => ({ default: m.CookVsBuyModal })));
const RecipeVaultModal = lazy(() => import('./components/RecipeVaultModal').then((m) => ({ default: m.RecipeVaultModal })));
const TravelGearModal = lazy(() => import('./components/TravelGearModal').then((m) => ({ default: m.TravelGearModal })));
import { LanguagePickerScreen } from './components/LanguagePickerScreen';
import { isAppLanguageChosen } from './utils/appLanguage';
import { useAppTranslation } from './i18n/translations';
import { useAutoEnglishTranslator } from './i18n/enAutoTranslate';
import { useAutoJapaneseTranslator } from './i18n/jaAutoTranslate';
import { ChestRewardModal } from './components/ChestRewardModal';
import {
  getStreakWidgetVisual,
  syncNativeStreakWidget
} from './utils/streakWidgetState';
import {
  incrementTieredBadge,
  syncCollectibleProgress
} from './data/tieredAchievements';
import { AchievementToast } from './components/AchievementToast';
import { ModuleGuideOverlay, type GuideModuleId } from './components/ModuleGuideOverlay';
const WeeklyAnalyticsModal = lazy(() => import('./components/WeeklyAnalyticsModal').then((m) => ({ default: m.WeeklyAnalyticsModal })));
import { ModalLoadingFallback } from './components/LoadingSkeleton';
import { AppIcon } from './components/AppIcon';
const SocialHubModal = lazy(() => import('./components/SocialHubModal').then((m) => ({ default: m.SocialHubModal })));
const DailyRitualModal = lazy(() => import('./components/DailyRitualModal').then((m) => ({ default: m.DailyRitualModal })));
const WeeklyReviewModal = lazy(() => import('./components/WeeklyReviewModal').then((m) => ({ default: m.WeeklyReviewModal })));
const SprintGoalsModal = lazy(() => import('./components/SprintGoalsModal').then((m) => ({ default: m.SprintGoalsModal })));
import { getCurrentWeekReview, isSundayToday } from './utils/weeklyReview';
import { getLiveMascotState } from './utils/mascotMood';
import { getMascotSrc } from './utils/mascot';
import { syncAndroidHomeWidget } from './utils/androidWidgetBridge';
import {
  getDaysLeft,
  getGoalProgress,
  loadSprintGoals,
  SPRINT_GOALS_CHANGED_EVENT,
  type SprintGoal
} from './utils/sprintGoals';
import {
  getTodayRitual,
  RITUAL_CHANGED_EVENT,
  type DailyRitualDay
} from './utils/dailyRitual';
import {
  acceptIncomingInvite,
  getUnreadSocialCount,
  loadSocialState,
  parseIncomingInviteFromUrl,
  recordSocialActivity,
  SOCIAL_CHANGED_EVENT,
  type SocialInvite
} from './utils/socialEngine';
import {
  getTodayInsight,
  isTodayInsightDone,
  markTodayInsightDone
} from './utils/dailyInsight';
const Strategy5x5Modal = lazy(() => import('./components/Strategy5x5Modal').then((m) => ({ default: m.Strategy5x5Modal })));
const HabitTrackerModal = lazy(() => import('./components/HabitTrackerModal').then((m) => ({ default: m.HabitTrackerModal })));
import type { HabitItem } from './components/HabitTrackerModal';
import {
  scheduleTaskNotification,
  syncNotificationScheduleFromStorage,
} from './utils/nativeNotifications';
import { TimersModal } from './components/TimersModal';
import { AdminQuickRoute, SecretAdminModal } from './components/SecretAdminModal';
import { AppLockScreen } from './components/AppLockScreen';
import { readAppLockConfig, type AppLockConfig } from './utils/appSecurity';
import {
  APP_THEME_CHANGED_EVENT,
  applyAppTheme,
  getPresetBackgroundStyle,
  readAppThemeSettings,
  type AppThemeSettings
} from './utils/appTheme';
import type { OnboardingResult } from '../onboarding/src/App';
const OnboardingApp = lazy(() => import('../onboarding/src/App'));

const TAB_TITLES: Record<MainTabId, string> = {
  home: 'Головна',
  schedule: 'Розклад',
  ai: 'AI Чат',
  missions: 'Виклики',
  more: 'Ще'
};

export default function App() {
  const { t } = useAppTranslation();
  useAutoEnglishTranslator();
  useAutoJapaneseTranslator();
  useEffect(() => {
    syncNotificationScheduleFromStorage();
  }, []);
  const [isLangChosen, setIsLangChosen] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('open')) return true;
    return isAppLanguageChosen();
  });
  const [isOnboardingDone, setIsOnboardingDone] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('open')) return true;
    return localStorage.getItem('tc3_onboarding_done') === '1';
  });
  const [activeTab, setActiveTab] = useState<MainTabId>('home');
  const [tabHistory, setTabHistory] = useState<MainTabId[]>(['home']);

  const [userPrefs, setUserPrefs] = useState<UserPrefs>(() => getUserPrefs());
  const [appTheme, setAppTheme] = useState<AppThemeSettings>(() => {
    const initial = readAppThemeSettings();
    applyAppTheme(initial);
    return initial;
  });

  useEffect(() => {
    applyAppTheme(appTheme);
    const onThemeChanged = (e: Event) => {
      const detail = (e as CustomEvent<AppThemeSettings>).detail;
      const next = detail ?? readAppThemeSettings();
      setAppTheme(next);
      applyAppTheme(next);
    };
    window.addEventListener(APP_THEME_CHANGED_EVENT, onThemeChanged);
    return () => window.removeEventListener(APP_THEME_CHANGED_EVENT, onThemeChanged);
  }, [appTheme]);
  const [appLockConfig, setAppLockConfig] = useState<AppLockConfig>(() => readAppLockConfig());
  const [isAppLocked, setIsAppLocked] = useState<boolean>(() => {
    const cfg = readAppLockConfig();
    return cfg.enabled && localStorage.getItem('tc3_onboarding_done') === '1';
  });
  const hiddenAtRef = useRef<number | null>(null);

  useEffect(() => {
    const onLockChanged = (e: Event) => {
      const detail = (e as CustomEvent<AppLockConfig>).detail;
      const next = detail ?? readAppLockConfig();
      setAppLockConfig(next);
      if (!next.enabled) setIsAppLocked(false);
    };
    window.addEventListener('tc3_app_lock_changed', onLockChanged);
    return () => window.removeEventListener('tc3_app_lock_changed', onLockChanged);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAtRef.current = Date.now();
      } else if (document.visibilityState === 'visible') {
        const cfg = readAppLockConfig();
        if (cfg.enabled && isOnboardingDone && hiddenAtRef.current !== null) {
          const elapsedSec = (Date.now() - hiddenAtRef.current) / 1000;
          if (elapsedSec >= cfg.timeoutSec) {
            setIsAppLocked(true);
          }
        }
        hiddenAtRef.current = null;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isOnboardingDone]);

  useEffect(() => {
    applyMotionPreference(userPrefs.animations);
    const onPrefsChanged = (e: Event) => {
      const detail = (e as CustomEvent<UserPrefs>).detail;
      const next = detail ?? getUserPrefs();
      setUserPrefs(next);
      applyMotionPreference(next.animations);
    };
    window.addEventListener(PREFS_CHANGED_EVENT, onPrefsChanged);

    // Global button click sound across the entire app
    let lastSoundTs = 0;
    const onGlobalPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('button, [role="button"], label');
      if (!interactive) return;
      const now = Date.now();
      if (now - lastSoundTs < 180) return;
      lastSoundTs = now;
      playAppSound('tap');
      triggerHaptic('light');
    };
    document.addEventListener('pointerdown', onGlobalPointerDown, true);

    return () => {
      window.removeEventListener(PREFS_CHANGED_EVENT, onPrefsChanged);
      document.removeEventListener('pointerdown', onGlobalPointerDown, true);
    };
  }, []);

  const navigateTab = (next: MainTabId) => {
    if (next === activeTab) return;
    playAppSound('tap');
    triggerHaptic('light');
    setTabHistory((prev) => [...prev.slice(-15), next]);
    setActiveTab(next);
    window.history.pushState({ tcNav: true }, '');
  };
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isStreakOpen, setIsStreakOpen] = useState(false);
  const [isWeeklyAnalyticsOpen, setIsWeeklyAnalyticsOpen] = useState(false);
  const [isSocialOpen, setIsSocialOpen] = useState(false);
  const [isRitualOpen, setIsRitualOpen] = useState(false);
  const [isWeeklyReviewOpen, setIsWeeklyReviewOpen] = useState(false);
  const [weeklyReviewFromAnalytics, setWeeklyReviewFromAnalytics] = useState(false);
  const [isSprintGoalsOpen, setIsSprintGoalsOpen] = useState(false);
  const [isQuickAddMenuOpen, setIsQuickAddMenuOpen] = useState(false);
  const [sprintGoals, setSprintGoals] = useState<SprintGoal[]>(() => loadSprintGoals());
  const [weeklyReviewStats, setWeeklyReviewStats] = useState({ tasksDone: 0, focusMin: 0 });
  const [showSundayBanner, setShowSundayBanner] = useState<boolean>(
    () => isSundayToday() && !getCurrentWeekReview()
  );
  const [todayRitual, setTodayRitual] = useState<DailyRitualDay>(() => getTodayRitual());
  const [todayInsight] = useState(() => getTodayInsight());
  const [insightDone, setInsightDone] = useState<boolean>(() => isTodayInsightDone());
  const [insightExpanded, setInsightExpanded] = useState<boolean>(false);

  useEffect(() => {
    const syncRitual = () => setTodayRitual(getTodayRitual());
    window.addEventListener(RITUAL_CHANGED_EVENT, syncRitual);
    return () => window.removeEventListener(RITUAL_CHANGED_EVENT, syncRitual);
  }, []);

  useEffect(() => {
    const syncGoals = () => setSprintGoals(loadSprintGoals());
    window.addEventListener(SPRINT_GOALS_CHANGED_EVENT, syncGoals);
    return () => window.removeEventListener(SPRINT_GOALS_CHANGED_EVENT, syncGoals);
  }, []);

  // Smart background prefetch of popular lazy modals for 0ms instant open
  useEffect(() => {
    const timer = window.setTimeout(() => {
      import('./components/SocialHubModal').catch(() => {});
      import('./components/HabitTrackerModal').catch(() => {});
      import('./components/NotesListModal').catch(() => {});
      import('./components/TimersModal').catch(() => {});
      import('./components/WeeklyAnalyticsModal').catch(() => {});
    }, 2500);
    return () => window.clearTimeout(timer);
  }, []);
  const [incomingInvite, setIncomingInvite] = useState<SocialInvite | null>(() =>
    parseIncomingInviteFromUrl()
  );
  const [socialUnreadCount, setSocialUnreadCount] = useState<number>(() =>
    getUnreadSocialCount(loadSocialState())
  );

  useEffect(() => {
    const syncSocial = () => {
      setSocialUnreadCount(getUnreadSocialCount(loadSocialState()));
    };
    window.addEventListener(SOCIAL_CHANGED_EVENT, syncSocial);
    return () => window.removeEventListener(SOCIAL_CHANGED_EVENT, syncSocial);
  }, []);
  const [isStrategy5x5Open, setIsStrategy5x5Open] = useState(false);
  const [bottomNavSlots, setBottomNavSlots] = useState<NavSlotId[]>(() => getBottomNavSlots());
  useEffect(() => {
    const syncNav = () => setBottomNavSlots(getBottomNavSlots());
    window.addEventListener(BOTTOM_NAV_CHANGED_EVENT, syncNav);
    window.addEventListener('storage', syncNav);
    return () => {
      window.removeEventListener(BOTTOM_NAV_CHANGED_EVENT, syncNav);
      window.removeEventListener('storage', syncNav);
    };
  }, []);

  // Native Android Share Target ("Поділитись у TIME CAPITAL") → auto-import into Notes
  useEffect(() => {
    const ingestSharedNote = (detail: { title?: string; text?: string } | null) => {
      const rawText = (detail?.text || '').trim();
      if (!rawText) return;
      const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);
      const title =
        (detail?.title || '').trim() ||
        (lines[0] ? lines[0].slice(0, 64) : 'Імпортована нотатка');
      const newNote: QuickNoteItem = {
        id: `shared-${Date.now()}`,
        title,
        text: rawText,
        tag: 'Нотатка',
        isPinned: false,
        createdAt: new Date().toLocaleTimeString('uk-UA', {
          hour: '2-digit',
          minute: '2-digit'
        })
      };
      setNotes((prev) => [newNote, ...prev]);
      setIsNotesListOpen(true);
    };

    const onSharedEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ title?: string; text?: string }>).detail;
      ingestSharedNote(detail);
    };
    window.addEventListener('tc-shared-note', onSharedEvent);

    try {
      const bridge = (
        window as unknown as {
          TimeCapitalBridge?: { consumePendingSharedNote?: () => string };
        }
      ).TimeCapitalBridge;
      const pendingRaw = bridge?.consumePendingSharedNote?.();
      if (pendingRaw) {
        ingestSharedNote(JSON.parse(pendingRaw) as { title?: string; text?: string });
      }
    } catch {
      // ignore
    }

    return () => window.removeEventListener('tc-shared-note', onSharedEvent);
  }, []);
  const [recipeVaultLaunchOpts, setRecipeVaultLaunchOpts] = useState<{
    tab?: 'official' | 'unlocked' | 'user';
    openCreate?: boolean;
  } | null>(null);
  const [isHabitsOpen, setIsHabitsOpen] = useState(false);
  const [isHabitsPinnedHome, setIsHabitsPinnedHome] = useState<boolean>(
    () => localStorage.getItem('tc3_habits_home_pin') === '1'
  );
  const [habitsTick, setHabitsTick] = useState(0);
  useEffect(() => {
    const syncHabits = () => {
      setIsHabitsPinnedHome(localStorage.getItem('tc3_habits_home_pin') === '1');
      setHabitsTick((v) => v + 1);
    };
    window.addEventListener('tc3-habits-changed', syncHabits);
    window.addEventListener('storage', syncHabits);
    return () => {
      window.removeEventListener('tc3-habits-changed', syncHabits);
      window.removeEventListener('storage', syncHabits);
    };
  }, []);
  const DEFAULT_HOME_WIDGETS = [
    'countdown',
    'mascot',
    'sundayReview',
    'dailyRitual',
    'microInsight',
    'sprintGoals',
    'timeValue',
    'strategy5x5',
    'habits',
    'streak',
    'quests',
    'motivation',
    'quickTasks',
    'pinnedNotes'
  ] as const;
  const [homeWidgetOrder, setHomeWidgetOrder] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tc3_home_widget_order_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = [...parsed];
          for (const defId of DEFAULT_HOME_WIDGETS) {
            if (!merged.includes(defId)) merged.push(defId);
          }
          return merged;
        }
      }
    } catch {
      // ignore
    }
    return [...DEFAULT_HOME_WIDGETS];
  });
  const DEFAULT_HIDDEN_HOME_WIDGETS: string[] = [
    'sundayReview',
    'microInsight',
    'sprintGoals',
    'strategy5x5',
    'habits',
    'quests',
    'motivation',
    'quickTasks',
    'pinnedNotes'
  ];
  const [hiddenHomeWidgets, setHiddenHomeWidgets] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tc3_home_widget_hidden_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [...DEFAULT_HIDDEN_HOME_WIDGETS];
  });
  const [isHomeEditMode, setIsHomeEditMode] = useState(false);
  const homeLongPressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('tc3_home_widget_order_v1', JSON.stringify(homeWidgetOrder));
      localStorage.setItem('tc3_home_widget_hidden_v2', JSON.stringify(hiddenHomeWidgets));
    } catch {
      // ignore
    }
  }, [homeWidgetOrder, hiddenHomeWidgets]);

  const startHomeLongPress = () => {
    if (isHomeEditMode) return;
    if (homeLongPressTimerRef.current) window.clearTimeout(homeLongPressTimerRef.current);
    homeLongPressTimerRef.current = window.setTimeout(() => {
      setIsHomeEditMode(true);
      triggerHaptic('medium');
    }, 450);
  };

  const cancelHomeLongPress = () => {
    if (homeLongPressTimerRef.current) {
      window.clearTimeout(homeLongPressTimerRef.current);
      homeLongPressTimerRef.current = null;
    }
  };

  const moveHomeWidget = (id: string, dir: -1 | 1) => {
    setHomeWidgetOrder((prev) => {
      const list = prev.includes(id) ? [...prev] : [...prev, id];
      const idx = list.indexOf(id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return list;
      [list[idx], list[nextIdx]] = [list[nextIdx], list[idx]];
      return list;
    });
    triggerHaptic('light');
  };

  const hideHomeWidget = (id: string) => {
    setHiddenHomeWidgets((prev) => (prev.includes(id) ? prev : [...prev, id]));
    triggerHaptic('light');
  };

  const wrapHomeWidget = (id: string, content: React.ReactNode) => {
    if (!content || hiddenHomeWidgets.includes(id)) return null;
    const orderIdx = homeWidgetOrder.indexOf(id);
    return (
      <div
        key={id}
        style={{
          order: orderIdx >= 0 ? orderIdx : 99
        }}
        onPointerDown={startHomeLongPress}
        onPointerUp={cancelHomeLongPress}
        onPointerLeave={cancelHomeLongPress}
        onPointerCancel={cancelHomeLongPress}
        className={`relative ${isHomeEditMode ? 'tc-jiggle-active pt-4' : ''}`}
      >
        {isHomeEditMode && (
          <div className="absolute -top-1 right-2 z-30 flex items-center gap-1.5 rounded-full border border-purple-300/45 bg-gradient-to-r from-[#2c1159]/92 to-[#190934]/95 px-2 py-1 shadow-[0_8px_24px_rgba(124,58,237,0.45)] backdrop-blur-xl">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                moveHomeWidget(id, -1);
              }}
              aria-label="Вгору"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-purple-300/35 bg-purple-500/25 text-xs font-black text-purple-100 transition hover:bg-purple-500/50 active:scale-90"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                moveHomeWidget(id, 1);
              }}
              aria-label="Вниз"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-purple-300/35 bg-purple-500/25 text-xs font-black text-purple-100 transition hover:bg-purple-500/50 active:scale-90"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                hideHomeWidget(id);
              }}
              aria-label="Прибрати"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-fuchsia-300/35 bg-fuchsia-600/30 text-xs font-black text-white transition hover:bg-rose-500/60 active:scale-90"
            >
              ✕
            </button>
          </div>
        )}
        <div className={isHomeEditMode ? 'pointer-events-none' : ''}>{content}</div>
      </div>
    );
  };
  const [isStrategyPinnedHome, setIsStrategyPinnedHome] = useState<boolean>(
    () => localStorage.getItem('tc3_strategy_5x5_home_pin') === '1'
  );
  useEffect(() => {
    const syncPin = () =>
      setIsStrategyPinnedHome(localStorage.getItem('tc3_strategy_5x5_home_pin') === '1');
    window.addEventListener('tc3-strategy-pin-changed', syncPin);
    window.addEventListener('storage', syncPin);
    return () => {
      window.removeEventListener('tc3-strategy-pin-changed', syncPin);
      window.removeEventListener('storage', syncPin);
    };
  }, []);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCompleteProfileOpen, setIsCompleteProfileOpen] = useState(false);
  const [isProfileCompleted, setIsProfileCompleted] = useState(false);
  const [isQuickNoteOpen, setIsQuickNoteOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<QuickNoteItem | null>(null);
  const [isNotesListOpen, setIsNotesListOpen] = useState(
    () => new URLSearchParams(window.location.search).get('open') === 'notes'
  );
  const [quickTasks, setQuickTasks] = useState<QuickTodoTask[]>([
    {
      id: 'qt-1',
      text: 'Визначити 3 головні пріоритети на завтра',
      done: false,
      createdAt: 'Сьогодні'
    },
    {
      id: 'qt-2',
      text: 'Провести 45 хв глибокого фокусу без телефону',
      done: true,
      createdAt: 'Сьогодні'
    }
  ]);
  const [isQuickTasksOnHome, setIsQuickTasksOnHome] = useState(false);
  const [isTasksPhoneWidgetEnabled, setIsTasksPhoneWidgetEnabled] = useState(false);
  const [homeQuickTaskDraft, setHomeQuickTaskDraft] = useState('');
  const [isLifeCalendarOpen, setIsLifeCalendarOpen] = useState(
    () => new URLSearchParams(window.location.search).get('open') === 'life-calendar'
  );
  const [isFinanceOpen, setIsFinanceOpen] = useState(
    () => new URLSearchParams(window.location.search).get('open') === 'finance'
  );
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isStartupCalcOpen, setIsStartupCalcOpen] = useState(false);
  const [isTimeStoreOpen, setIsTimeStoreOpen] = useState(false);
  const [isCookVsBuyOpen, setIsCookVsBuyOpen] = useState(false);
  const [cookVsBuyInitialRecipe, setCookVsBuyInitialRecipe] =
    useState<RecipeCookVsBuyPayload | null>(null);
  const [isRecipeVaultOpen, setIsRecipeVaultOpen] = useState(false);
  const [isTravelGearOpen, setIsTravelGearOpen] = useState(false);
  const [isTimeCapsuleOpen, setIsTimeCapsuleOpen] = useState(
    () => new URLSearchParams(window.location.search).get('open') === 'time-capsule'
  );
  const [isTimersOpen, setIsTimersOpen] = useState(
    () => new URLSearchParams(window.location.search).get('open') === 'timers'
  );
  const [timerInitialPreset, setTimerInitialPreset] = useState<{
    seconds: number;
    label: string;
  } | null>(null);
  const [isSecretAdminOpen, setIsSecretAdminOpen] = useState(false);
  const [streakDays, setStreakDays] = useState(1);
  const [isStreakWidgetOnHome, setIsStreakWidgetOnHome] = useState<boolean>(
    () => localStorage.getItem('tc3_streak_widget') === '1'
  );
  const [moreItemBadges, setMoreItemBadges] = useState<Record<string, number>>({});
  const [missionsBadge, setMissionsBadge] = useState(0);

  const totalMoreBadges = Object.values(moreItemBadges).reduce((sum, n) => sum + n, 0);
  const [financeStreams, setFinanceStreams] = useState<FinancialStream[]>([]);
  const [homeTimeWidget, setHomeTimeWidget] = useState<HomeTimeValueWidgetConfig>({
    enabled: false,
    period: 'hour',
    currencySymbol: '$',
    currencyCode: 'USD',
    perHour: 0,
    perDay: 0,
    perHalfYear: 0,
    perYear: 0
  });
  const [noteTags, setNoteTags] = useState<NoteTagItem[]>([
    { name: 'На головний екран', color: '#a855f7', icon: '📌' },
    { name: 'Бізнес ідеї', color: '#3b82f6', icon: '💼' },
    { name: 'Виписки', color: '#8b5cf6', icon: '📝' },
    { name: 'Терміново', color: '#ef4444', icon: '🔥' },
    { name: 'Навчання', color: '#10b981', icon: '📚' },
    { name: 'Здоровʼя', color: '#f59e0b', icon: '💪' }
  ]);
  const [notes, setNotes] = useState<QuickNoteItem[]>([]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nickname, setNickname] = useState('timecapital');
  const [email, setEmail] = useState('user@timecapital.app');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const fullName = `${firstName} ${lastName}`.trim() || 'Користувач';
  const [xp, setXp] = useState(100);
  const [level, setLevel] = useState(1);
  const [levelUpReward, setLevelUpReward] = useState<{
    newLevel: number;
    bonusTime: number;
    extraPerk?: 'freeze' | 'xp2x';
  } | null>(null);
  // Sync live Notes & Finance data to native Android home widgets
  useEffect(() => {
    try {
      const bridge = (
        window as unknown as {
          TimeCapitalBridge?: {
            syncQuickNoteWidget?: (preview: string, totalCount: number) => void;
            syncFinanceWidget?: (hourly: string, monthly: string, activeCount: number) => void;
          };
        }
      ).TimeCapitalBridge;
      if (!bridge) return;
      const latestNote = notes[0];
      const preview = latestNote
        ? (latestNote.title || latestNote.text || '').replace(/\s+/g, ' ').slice(0, 60)
        : 'Немає нотаток';
      bridge.syncQuickNoteWidget?.(preview, notes.length);

      const activeStreams = financeStreams.filter((s) => s.status === 'active');
      const netMonth = activeStreams.reduce(
        (acc, s) => acc + (s.type === 'income' ? s.amount : -s.amount),
        0
      );
      const perHour = Math.round(netMonth / 160);
      const sym = homeTimeWidget.currencySymbol || '$';
      const sign = netMonth >= 0 ? '+' : '-';
      bridge.syncFinanceWidget?.(
        `${sign}${sym}${Math.abs(perHour)} / год`,
        `${sign}${sym}${Math.abs(Math.round(netMonth))} / місяць`,
        activeStreams.length
      );
    } catch {
      // ignore in web browser
    }
  }, [notes, financeStreams, homeTimeWidget.currencySymbol]);

  const [timeBalance, setTimeBalance] = useState(50);

  useEffect(() => {
    syncAndroidHomeWidget({
      streakDays,
      mainGoal: todayRitual.morning?.mainGoal || '',
      energy: todayRitual.morning?.energy ?? 0,
      timeBalance
    });
  }, [streakDays, todayRitual, timeBalance]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        if (!localStorage.getItem('tc3_test_grant_111222_v2')) {
          localStorage.setItem('tc3_test_grant_111222_v2', '1');
          setTimeBalance((prev) => prev + 111222);
        }
      } catch {
        // ignore
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, []);
  const [freezes, setFreezes] = useState(2);
  const [frozenDates, setFrozenDates] = useState<number[]>([]);
  const [isTodayCompleted, setIsTodayCompleted] = useState(true);
  const [dayOffset, setDayOffset] = useState(0);
  const [todayScheduleDoneCount, setTodayScheduleDoneCount] = useState(0);
  const [todayQuickTasksDoneCount, setTodayQuickTasksDoneCount] = useState(0);
  const [todayXpEarned, setTodayXpEarned] = useState(0);
  const [claimedDailyCases, setClaimedDailyCases] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(`tc3_daily_cases_${new Date().toISOString().slice(0, 10)}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [activeCaseRewardId, setActiveCaseRewardId] = useState<string | null>(null);
  const [earlyBirdUnlocked, setEarlyBirdUnlocked] = useState(false);
  const [nightOwlUnlocked, setNightOwlUnlocked] = useState(false);
  const [scheduledQuestTasks, setScheduledQuestTasks] = useState<
    {
      id: string;
      dateKey: string;
      title: string;
      startTime: string;
      durationMin: number;
      done: boolean;
      questNodeId?: string;
    }[]
  >([]);
  const [pendingQuestNodeId, setPendingQuestNodeId] = useState<string | null>(null);
  const [targetScheduleWeekOffset, setTargetScheduleWeekOffset] = useState<number | null>(null);
  const [streakCelebrationDay, setStreakCelebrationDay] = useState<number | null>(null);
  const [previousStreak, setPreviousStreak] = useState<number>(0);
  const [repairAvailableUntil, setRepairAvailableUntil] = useState<number | null>(null);
  const [wagerStartStreak, setWagerStartStreak] = useState<number | null>(null);
  const [isStorageHydrated, setIsStorageHydrated] = useState(false);

  // Hydrate all core app state from device localStorage on startup
  useEffect(() => {
    try {
      const raw = localStorage.getItem('tc3_core_state_v1');
      if (raw) {
        const s = JSON.parse(raw);
        if (typeof s.firstName === 'string') setFirstName(s.firstName);
        if (typeof s.lastName === 'string') setLastName(s.lastName);
        if (typeof s.nickname === 'string') setNickname(s.nickname);
        if (typeof s.email === 'string') setEmail(s.email);
        if (typeof s.avatarUrl === 'string' || s.avatarUrl === null) setAvatarUrl(s.avatarUrl);
        if (typeof s.bannerUrl === 'string' || s.bannerUrl === null) setBannerUrl(s.bannerUrl);
        if (typeof s.isProfileCompleted === 'boolean') setIsProfileCompleted(s.isProfileCompleted);
        if (typeof s.xp === 'number') setXp(s.xp);
        if (typeof s.level === 'number') setLevel(s.level);
        if (typeof s.timeBalance === 'number') setTimeBalance(s.timeBalance);
        if (typeof s.streakDays === 'number') setStreakDays(s.streakDays);
        if (typeof s.freezes === 'number') setFreezes(s.freezes);
        if (Array.isArray(s.frozenDates)) setFrozenDates(s.frozenDates);
        if (typeof s.isTodayCompleted === 'boolean') setIsTodayCompleted(s.isTodayCompleted);
        if (Array.isArray(s.notes)) setNotes(s.notes);
        if (Array.isArray(s.noteTags)) setNoteTags(s.noteTags);
        if (Array.isArray(s.quickTasks)) setQuickTasks(s.quickTasks);
        if (Array.isArray(s.financeStreams)) setFinanceStreams(s.financeStreams);
        if (s.homeTimeWidget) setHomeTimeWidget(s.homeTimeWidget);
        if (Array.isArray(s.scheduledQuestTasks)) setScheduledQuestTasks(s.scheduledQuestTasks);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setIsStorageHydrated(true);
    }
  }, []);

  // Auto-save all core app state to device localStorage on every change
  useEffect(() => {
    if (!isStorageHydrated) return;
    try {
      localStorage.setItem(
        'tc3_core_state_v1',
        JSON.stringify({
          firstName,
          lastName,
          nickname,
          email,
          avatarUrl,
          bannerUrl,
          isProfileCompleted,
          xp,
          level,
          timeBalance,
          streakDays,
          freezes,
          frozenDates,
          isTodayCompleted,
          notes,
          noteTags,
          quickTasks,
          financeStreams,
          homeTimeWidget,
          scheduledQuestTasks
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [
    isStorageHydrated,
    firstName,
    lastName,
    nickname,
    email,
    avatarUrl,
    bannerUrl,
    isProfileCompleted,
    xp,
    level,
    timeBalance,
    streakDays,
    freezes,
    frozenDates,
    isTodayCompleted,
    notes,
    noteTags,
    quickTasks,
    financeStreams,
    homeTimeWidget,
    scheduledQuestTasks
  ]);

  // Sync live streak state to native Android 2x2 Home Screen Widget
  useEffect(() => {
    const todayNum = new Date().getDate();
    syncNativeStreakWidget(streakDays, isTodayCompleted, frozenDates.includes(todayNum));
  }, [streakDays, isTodayCompleted, frozenDates]);

  const igniteTodayStreak = () => {
    if (isTodayCompleted) return;
    playAppSound('celebrate');
    triggerHaptic('success');
    setIsTodayCompleted(true);
    setStreakDays((prev) => {
      const next = prev + 1;
      setStreakCelebrationDay(next);
      // Check 7-day Streak Wager completion
      if (wagerStartStreak !== null && next - wagerStartStreak >= 7) {
        setTimeBalance((bal) => bal + 100);
        setWagerStartStreak(null);
      }
      return next;
    });
  };

  const grantXp = (baseXp: number) => {
    const mult = xp2xRemainingSec > 0 ? 2 : 1;
    const total = baseXp * mult;
    setXp((prev) => prev + total);
    setTodayXpEarned((prev) => prev + total);
    const hr = new Date().getHours();
    if (hr < 12) setEarlyBirdUnlocked(true);
    if (hr >= 18) setNightOwlUnlocked(true);
  };

  const recordTaskAchievement = (count = 1) => {
    let bonus = incrementTieredBadge('productivity_machine', count);
    const now = new Date();
    if (now.getHours() < 9) {
      bonus += incrementTieredBadge('early_start', 1);
    }
    const day = now.getDay();
    if (day === 0 || day === 6) {
      bonus += incrementTieredBadge('weekend_hero', 1);
    }
    if (bonus > 0) {
      setTimeBalance((p) => p + bonus);
      playAppSound('celebrate');
    }
  };

  const handleScheduleTaskCompleted = () => {
    playAppSound('success');
    triggerHaptic('medium');
    setTodayScheduleDoneCount((prev) => prev + 1);
    grantXp(15);
    recordTaskAchievement(1);
    igniteTodayStreak();
  };

  const handleQuickTasksChange = (
    updater: QuickTodoTask[] | ((prev: QuickTodoTask[]) => QuickTodoTask[])
  ) => {
    setQuickTasks((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const prevDone = prev.filter((t) => t.done).length;
      const nextDone = next.filter((t) => t.done).length;
      if (nextDone > prevDone) {
        const added = nextDone - prevDone;
        setTodayQuickTasksDoneCount((count) => count + added);
        grantXp(10 * added);
        recordTaskAchievement(added);
        igniteTodayStreak();
      }
      return next;
    });
  };
  const [xp2xEndsAt, setXp2xEndsAt] = useState<number | null>(null);
  const [xp2xRemainingSec, setXp2xRemainingSec] = useState(0);

  useEffect(() => {
    if (!xp2xEndsAt) {
      setXp2xRemainingSec(0);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((xp2xEndsAt - Date.now()) / 1000));
      setXp2xRemainingSec(left);
      if (left <= 0) setXp2xEndsAt(null);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [xp2xEndsAt]);

  useEffect(() => {
    const threshold = level * 500;
    if (xp >= threshold) {
      const nextLevel = level + 1;
      setLevel(nextLevel);
      const roll = Math.random();
      if (roll < 0.45 && freezes < 2) {
        setLevelUpReward({
          newLevel: nextLevel,
          bonusTime: 30,
          extraPerk: 'freeze'
        });
      } else if (roll < 0.75) {
        setLevelUpReward({
          newLevel: nextLevel,
          bonusTime: 30,
          extraPerk: 'xp2x'
        });
      } else {
        setLevelUpReward({ newLevel: nextLevel, bonusTime: 50 });
      }
    }
  }, [xp, level, freezes]);

  const hasMountedAchievementsRef = useRef(false);
  useEffect(() => {
    const audioNotes = notes.filter((n) => {
      const rec = n as unknown as Record<string, unknown>;
      return Boolean(rec.audioDataUrl || rec.audioUrl || (Array.isArray(rec.audioClips) && rec.audioClips.length > 0));
    }).length;
    const mediaNotes = notes.filter((n) => {
      const rec = n as unknown as Record<string, unknown>;
      return (
        (Array.isArray(rec.photos) && rec.photos.length > 0) ||
        (Array.isArray(rec.videos) && rec.videos.length > 0) ||
        (Array.isArray(rec.attachments) && rec.attachments.length > 0)
      );
    }).length;
    const completedTasksCount = scheduledQuestTasks.filter((t) => t.done).length;
    const isSilent = !hasMountedAchievementsRef.current;
    hasMountedAchievementsRef.current = true;
    syncCollectibleProgress(
      {
        ideas: notes.length,
        days: streakDays,
        streams: financeStreams.length,
        missions: completedTasksCount,
        audio: audioNotes,
        media: mediaNotes
      },
      isSilent
    );
  }, [notes, streakDays, financeStreams, scheduledQuestTasks]);

  // Push a history entry whenever any full-screen modal opens so Android/Browser Back returns to previous screen
  const hasAnyModalOpen =
    isSecretAdminOpen ||
    isQuickNoteOpen ||
    isSettingsOpen ||
    isCompleteProfileOpen ||
    isProfileOpen ||
    isStreakOpen ||
    streakCelebrationDay !== null ||
    isWeeklyAnalyticsOpen ||
    isSocialOpen ||
    isRitualOpen ||
    isWeeklyReviewOpen ||
    isSprintGoalsOpen ||
    isRitualOpen ||
    isStrategy5x5Open ||
    isHabitsOpen ||
    isNotesListOpen ||
    isLifeCalendarOpen ||
    isFinanceOpen ||
    isHistoryOpen ||
    isStartupCalcOpen ||
    isTimeStoreOpen ||
    isCookVsBuyOpen ||
    isRecipeVaultOpen ||
    isTravelGearOpen ||
    isTimeCapsuleOpen ||
    isTimersOpen ||
    Boolean(activeCaseRewardId);

  useEffect(() => {
    if (hasAnyModalOpen) {
      window.history.pushState({ tcModal: true }, '');
    }
  }, [hasAnyModalOpen]);

  useEffect(() => {
    const handlePopState = () => {
      if (isSecretAdminOpen) return setIsSecretAdminOpen(false);
      if (isQuickNoteOpen) {
        setEditingNote(null);
        return setIsQuickNoteOpen(false);
      }
      if (isSettingsOpen) return setIsSettingsOpen(false);
      if (isCompleteProfileOpen) return setIsCompleteProfileOpen(false);
      if (isProfileOpen) return setIsProfileOpen(false);
      if (isStreakOpen) return setIsStreakOpen(false);
      if (isWeeklyAnalyticsOpen) return setIsWeeklyAnalyticsOpen(false);
      if (isSocialOpen) return setIsSocialOpen(false);
      if (isRitualOpen) return setIsRitualOpen(false);
      if (isWeeklyReviewOpen) return setIsWeeklyReviewOpen(false);
      if (isSprintGoalsOpen) return setIsSprintGoalsOpen(false);
      if (isRitualOpen) return setIsRitualOpen(false);
      if (isStrategy5x5Open) return setIsStrategy5x5Open(false);
      if (isHabitsOpen) return setIsHabitsOpen(false);
      if (isNotesListOpen) return setIsNotesListOpen(false);
      if (isLifeCalendarOpen) return setIsLifeCalendarOpen(false);
      if (isFinanceOpen) return setIsFinanceOpen(false);
      if (isHistoryOpen) return setIsHistoryOpen(false);
      if (isStartupCalcOpen) return setIsStartupCalcOpen(false);
      if (isTimeStoreOpen) return setIsTimeStoreOpen(false);
      if (isCookVsBuyOpen) return setIsCookVsBuyOpen(false);
      if (isRecipeVaultOpen) return setIsRecipeVaultOpen(false);
      if (isTravelGearOpen) return setIsTravelGearOpen(false);
      if (isTimeCapsuleOpen) return setIsTimeCapsuleOpen(false);
      if (isTimersOpen) return setIsTimersOpen(false);

      setTabHistory((prev) => {
        if (prev.length > 1) {
          const nextHist = prev.slice(0, -1);
          setActiveTab(nextHist[nextHist.length - 1]);
          return nextHist;
        }
        if (activeTab !== 'home') {
          setActiveTab('home');
        }
        return ['home'];
      });
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('tc-hardware-back', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('tc-hardware-back', handlePopState);
    };
  }, [
    isSecretAdminOpen,
    isQuickNoteOpen,
    isSettingsOpen,
    isCompleteProfileOpen,
    isProfileOpen,
    isStreakOpen,
    isWeeklyAnalyticsOpen,
    isStrategy5x5Open,
    isHabitsOpen,
    isNotesListOpen,
    isLifeCalendarOpen,
    isFinanceOpen,
    isHistoryOpen,
    isStartupCalcOpen,
    isTimeStoreOpen,
    isCookVsBuyOpen,
    isRecipeVaultOpen,
    isTravelGearOpen,
    isTimeCapsuleOpen,
    isTimersOpen,
    activeTab
  ]);

  if (!isLangChosen && !isOnboardingDone) {
    return (
      <LanguagePickerScreen
        mode="startup"
        onComplete={() => setIsLangChosen(true)}
      />
    );
  }

  if (!isOnboardingDone) {
    return (
      <Suspense fallback={null}>
        <OnboardingApp
          onFinishOnboarding={(res: OnboardingResult) => {
          if (res.firstName.trim()) setFirstName(res.firstName.trim());
          if (res.lastName.trim()) setLastName(res.lastName.trim());
          if (res.nickname.trim()) setNickname(res.nickname.trim().replace(/^@+/, ''));
          if (res.email.trim()) setEmail(res.email.trim());
          if (res.password) {
            try {
              localStorage.setItem('tc3_user_password', res.password);
            } catch {
              // ignore
            }
          }
          if (res.xp > 0) setXp(res.xp);
          if (res.timeBalance > 0) setTimeBalance(res.timeBalance);
          if (res.wantStreakWidget) {
            localStorage.setItem('tc3_streak_widget', '1');
            setIsStreakWidgetOnHome(true);
          }
          localStorage.setItem('tc3_onboarding_done', '1');
          setIsOnboardingDone(true);
        }}
      />
      </Suspense>
    );
  }

  if (isAppLocked && appLockConfig.enabled) {
    return (
      <AppLockScreen
        config={appLockConfig}
        email={email}
        displayName={fullName}
        onUnlock={() => setIsAppLocked(false)}
      />
    );
  }

  return (
    <MotionConfig reducedMotion={userPrefs.animations ? 'never' : 'always'}>
    <Mark1GlassFilter />
    <main
      className="tc-screen !pt-0"
      style={
        appTheme.bgPreset !== 'custom' && appTheme.bgPreset !== 'default'
          ? getPresetBackgroundStyle(appTheme.bgPreset, appTheme.themeId)
          : undefined
      }
    >
      {appTheme.bgPreset === 'custom' && appTheme.customImage && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={appTheme.customImage}
            alt=""
            className="h-full w-full scale-105 object-cover"
            style={{ filter: `blur(${appTheme.customBlur}px)` }}
          />
          <div
            className="absolute inset-0 bg-black"
            style={{ opacity: appTheme.customDim / 100 }}
          />
        </div>
      )}
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-3xl" />
      <Suspense fallback={<ModalLoadingFallback />}>

      {activeTab === 'home' && !hasAnyModalOpen && (
        <TopBar
          streakDays={streakDays}
          avatarUrl={avatarUrl}
          profileTitle={fullName}
          profileSubtitle={isProfileCompleted || avatarUrl ? '' : 'Заповніть профіль →'}
          onProfileClick={() => setIsProfileOpen(true)}
          onStreakClick={() => setIsStreakOpen(true)}
          onStatsClick={() => setIsWeeklyAnalyticsOpen(true)}
          onSocialClick={() => setIsSocialOpen(true)}
          socialUnreadCount={socialUnreadCount}
          onQuickNoteClick={() => {
            playAppSound('tap');
            setIsQuickAddMenuOpen((v) => !v);
          }}
        />
      )}

      {isQuickAddMenuOpen && (
        <div
          className="fixed inset-0 z-[140] mx-auto flex max-w-[430px] items-center justify-center bg-[#080412]/70 p-5 backdrop-blur-md"
          onClick={() => setIsQuickAddMenuOpen(false)}
        >
          <div
            className="tc-card w-full space-y-3 border border-purple-400/35 bg-gradient-to-b from-[#231042]/90 via-[#150929]/92 to-[#0e061d]/95 p-4 shadow-[0_20px_60px_rgba(124,58,237,0.35)] backdrop-blur-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-1">
              <p className="text-[0.76rem] font-extrabold uppercase tracking-widest text-white">
                Швидке додавання
              </p>
              <button
                type="button"
                onClick={() => setIsQuickAddMenuOpen(false)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[0.78rem] text-white/70 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              {[
                {
                  iconId: 'schedule',
                  title: 'Записати задачу',
                  subtitle: 'Додати подію у Розклад',
                  action: () => setActiveTab('schedule')
                },
                {
                  iconId: 'finance',
                  title: 'Додати витрату або дохід',
                  subtitle: 'Фінансовий потік',
                  action: () => setIsFinanceOpen(true)
                },
                {
                  iconId: 'notes',
                  title: 'Швидка нотатка',
                  subtitle: 'Зберегти ідею чи думку',
                  action: () => setIsQuickNoteOpen(true)
                },
                {
                  iconId: 'timers',
                  title: 'Запустити таймер',
                  subtitle: 'Фокус-сесія або секундомір',
                  action: () => setIsTimersOpen(true)
                }
              ].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    playAppSound('tap');
                    setIsQuickAddMenuOpen(false);
                    item.action();
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-purple-400/25 bg-white/[0.05] px-3.5 py-3 text-left transition-all hover:border-purple-400/50 hover:bg-purple-500/15 active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/35 bg-purple-600/20 shadow-[0_0_14px_rgba(139,92,246,0.22)]">
                      <AppIcon id={item.iconId} size="md" className="!h-full !w-full !rounded-full" />
                    </div>
                    <div>
                      <p className="text-[0.86rem] font-extrabold text-white">{item.title}</p>
                      <p className="text-[0.68rem] text-white/55">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-base font-bold text-purple-300/70">›</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <section
        className={`relative flex flex-1 min-h-0 flex-col overflow-y-auto px-4 pb-28 transition-opacity duration-150 ${
          hasAnyModalOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
        } ${
          activeTab === 'home'
            ? 'pt-[116px]'
            : 'pt-[max(env(safe-area-inset-top,0px),42px)]'
        }`}
      >
        {activeTab === 'home' ? (
          <div className="flex flex-col gap-3.5">
            {isHomeEditMode && (
              <div
                style={{ order: -1 }}
                className="tc-card fixed bottom-[88px] left-1/2 z-[65] flex w-[calc(100%-2rem)] max-w-[398px] -translate-x-1/2 items-center justify-between gap-2 !rounded-full !border-purple-400/65 !bg-[#1a0b33]/92 px-3.5 py-2.5 shadow-[0_10px_32px_rgba(124,58,237,0.45)] backdrop-blur-xl"
              >
                <span className="text-[0.72rem] font-extrabold text-purple-200">
                  ✨ Редагування Головної
                </span>
                <div className="flex items-center gap-1.5">
                  {hiddenHomeWidgets.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setHiddenHomeWidgets([]);
                        setHomeWidgetOrder([...DEFAULT_HOME_WIDGETS]);
                      }}
                      className="cursor-pointer rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[0.68rem] font-bold text-white/80"
                    >
                      ↺ Скинути
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsHomeEditMode(false)}
                    className="cursor-pointer rounded-full bg-purple-600 px-3 py-1 text-[0.7rem] font-black text-white"
                  >
                    Готово ✓
                  </button>
                </div>
              </div>
            )}

            {wrapHomeWidget('countdown', <DayBalanceCard />)}

            {/* Daily Ritual (Morning -> Evening, 60 sec/day) */}
            {/* Live Reactive Mascot Companion */}
            {wrapHomeWidget('mascot', (() => {
              const liveMascot = getLiveMascotState(streakDays);
              return (
                <button
                  type="button"
                  onClick={() => {
                    playAppSound('tap');
                    setIsRitualOpen(true);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-[22px] border bg-gradient-to-r p-3 text-left transition-transform active:scale-[0.99] ${liveMascot.glowClass} ${liveMascot.borderClass}`}
                >
                  <div className="relative h-12 w-12 shrink-0">
                    <img
                      src={getMascotSrc(liveMascot.mascotKey)}
                      alt="Mascot"
                      className="h-12 w-12 rounded-2xl border border-white/20 object-cover shadow-md"
                    />
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-white/25 bg-[#160b29] text-[0.72rem]">
                      {liveMascot.emoji}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[0.6rem] font-extrabold uppercase tracking-wider text-purple-200">
                        Твій супутник • {liveMascot.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[0.76rem] font-semibold leading-snug text-white/90">
                      {liveMascot.message}
                    </p>
                  </div>
                </button>
              );
            })())}

            {showSundayBanner && wrapHomeWidget('sundayReview', (
              <button
                type="button"
                onClick={() => {
                  playAppSound('tap');
                  const doneTasks = scheduledQuestTasks.filter((t) => t.done);
                  setWeeklyReviewStats({
                    tasksDone: doneTasks.length,
                    focusMin: doneTasks.reduce((s, t) => s + (t.durationMin || 30), 0)
                  });
                  setIsWeeklyReviewOpen(true);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[22px] border border-amber-400/40 bg-gradient-to-r from-purple-600/35 via-fuchsia-600/25 to-amber-500/25 p-3.5 text-left transition-transform active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/20 text-xl">
                    🏆
                  </div>
                  <div className="min-w-0">
                    <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-amber-300">
                      Недільний підсумок тижня • 60 сек
                    </p>
                    <p className="truncate text-[0.86rem] font-extrabold text-white">
                      Закрий тиждень і створи Share Card
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-[0.66rem] font-extrabold text-amber-200">
                  +50 XP
                </span>
              </button>
            ))}

            {wrapHomeWidget('dailyRitual', (
            <button
              type="button"
              onClick={() => {
                playAppSound('tap');
                setIsRitualOpen(true);
              }}
              className="tc-card flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-colors hover:border-purple-400/50 active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-600/20 text-xl">
                  {todayRitual.morning && todayRitual.evening
                    ? '✨'
                    : todayRitual.morning
                      ? '🌙'
                      : '☀️'}
                </div>
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-purple-300">
                    {todayRitual.morning && todayRitual.evening
                      ? 'Ритуал дня завершено ✓'
                      : todayRitual.morning
                        ? 'Головна перемога дня'
                        : 'Ранковий ритуал • 30 сек'}
                  </p>
                  <p className="truncate text-[0.88rem] font-extrabold text-white">
                    {todayRitual.morning
                      ? todayRitual.morning.mainGoal
                      : 'Задай 1 головну ціль і рівень енергії'}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-1 text-[0.68rem] font-extrabold text-purple-100">
                {todayRitual.morning && todayRitual.evening
                  ? 'Підсумок'
                  : todayRitual.morning
                    ? 'Вечір →'
                    : 'Старт →'}
              </span>
            </button>
            ))}

            {/* Micro-Insight of the Day */}
            {wrapHomeWidget('microInsight', (
            <div className="tc-card overflow-hidden p-3.5 transition-colors">
              <button
                type="button"
                onClick={() => {
                  playAppSound('tap');
                  setInsightExpanded((prev) => !prev);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-lg">
                    {todayInsight.emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-amber-300">
                      Мікро-інсайт дня • {todayInsight.category}
                    </p>
                    <p className="truncate text-[0.86rem] font-extrabold text-white">
                      {todayInsight.title}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[0.66rem] font-extrabold ${
                    insightDone
                      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                      : 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  {insightDone ? '✓ +15 XP' : insightExpanded ? 'Згорнути' : '+15 XP'}
                </span>
              </button>

              {insightExpanded && (
                <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3">
                  <p className="text-[0.78rem] leading-relaxed text-white/85">
                    {todayInsight.body}
                  </p>
                  <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2">
                    <p className="text-[0.64rem] font-extrabold uppercase tracking-wider text-amber-300">
                      ⚡ Міні-дія на сьогодні
                    </p>
                    <p className="mt-0.5 text-[0.76rem] font-semibold text-amber-50">
                      {todayInsight.action}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playAppSound('tap');
                          setIsTimersOpen(true);
                        }}
                        className="cursor-pointer rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-[0.66rem] font-extrabold text-sky-200 hover:bg-sky-500/25"
                      >
                        ⏱️ Таймер
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                          setScheduledQuestTasks((prev) => [
                            {
                              id: `insight_${Date.now()}`,
                              dateKey,
                              title: `💡 ${todayInsight.title}: ${todayInsight.action}`,
                              startTime: '12:00',
                              durationMin: 15,
                              done: false
                            },
                            ...prev
                          ]);
                          playAppSound('success');
                          setActiveTab('schedule');
                        }}
                        className="cursor-pointer rounded-lg border border-purple-400/35 bg-purple-500/15 px-2.5 py-1 text-[0.66rem] font-extrabold text-purple-200 hover:bg-purple-500/25"
                      >
                        📅 У Розклад
                      </button>
                    </div>
                  </div>
                  {!insightDone ? (
                    <button
                      type="button"
                      onClick={() => {
                        markTodayInsightDone();
                        setInsightDone(true);
                        setXp((prev) => prev + 15);
                        recordSocialActivity(15);
                        playAppSound('success');
                        triggerHaptic('medium');
                      }}
                      className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-amber-500 to-purple-600 py-2.5 text-[0.78rem] font-extrabold text-white shadow-lg transition-transform active:scale-[0.98]"
                    >
                      Виконав дію · Забрати +15 XP
                    </button>
                  ) : (
                    <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 py-2 text-center text-[0.74rem] font-extrabold text-emerald-200">
                      ✓ Інсайт дня зараховано (+15 XP)
                    </div>
                  )}
                </div>
              )}
            </div>
            ))}

            {/* 30/90-Day Sprint Goal Card */}
            {wrapHomeWidget('sprintGoals', (() => {
              const topGoal = sprintGoals[0];
              const prog = topGoal ? getGoalProgress(topGoal) : null;
              const nextMilestone = topGoal?.milestones.find((m) => !m.done);
              return (
                <button
                  type="button"
                  onClick={() => {
                    playAppSound('tap');
                    setIsSprintGoalsOpen(true);
                  }}
                  className="tc-card w-full cursor-pointer space-y-2.5 p-3.5 text-left transition-colors hover:border-purple-400/50 active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-lg">
                        🎯
                      </div>
                      <div className="min-w-0">
                        <p className="text-[0.62rem] font-extrabold uppercase tracking-wider text-emerald-300">
                          {topGoal
                            ? `Ціль на ${topGoal.horizonDays} днів • ${getDaysLeft(topGoal.targetDate)} дн. залиш.`
                            : 'Цілі на 30 / 90 днів'}
                        </p>
                        <p className="truncate text-[0.86rem] font-extrabold text-white">
                          {topGoal ? topGoal.title : 'Задай головну ціль на 1–3 місяці'}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-[0.66rem] font-extrabold text-emerald-200">
                      {prog ? `${prog.pct}%` : 'Створити →'}
                    </span>
                  </div>
                  {topGoal && prog && (
                    <div className="space-y-1.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          style={{ width: `${Math.max(4, prog.pct)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-emerald-400"
                        />
                      </div>
                      {nextMilestone && (
                        <p className="truncate text-[0.7rem] text-white/65">
                          Наступний крок: <span className="font-semibold text-white/90">{nextMilestone.title}</span>
                        </p>
                      )}
                    </div>
                  )}
                </button>
              );
            })())}

            {homeTimeWidget.enabled && wrapHomeWidget('timeValue', (
              <div className="tc-card space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFinanceOpen(true)}
                    className="cursor-pointer text-left"
                  >
                    <p className="text-[0.65rem] font-extrabold uppercase tracking-widest text-purple-300">
                      Вартість твого часу
                    </p>
                    <p className="mt-0.5 font-mono text-[1.4rem] font-black text-emerald-400">
                      {(() => {
                        const raw =
                          homeTimeWidget.period === 'hour'
                            ? homeTimeWidget.perHour
                            : homeTimeWidget.period === 'day'
                              ? homeTimeWidget.perDay
                              : homeTimeWidget.period === 'halfYear'
                                ? homeTimeWidget.perHalfYear
                                : homeTimeWidget.perYear;
                        const dec =
                          homeTimeWidget.period === 'hour' || homeTimeWidget.period === 'day'
                            ? 2
                            : 0;
                        const sign = raw < 0 ? '-' : '+';
                        return `${sign}${homeTimeWidget.currencySymbol}${Math.abs(raw).toLocaleString(
                          'en-US',
                          { minimumFractionDigits: raw === 0 ? 0 : dec, maximumFractionDigits: dec }
                        )}`;
                      })()}
                    </p>
                  </button>

                  <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-1 text-[0.66rem] font-bold text-purple-200">
                    {homeTimeWidget.addedToPhoneHome ? '📲 Віджет активний' : '💎 Фінпотік'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'hour', label: 'За годину' },
                      { id: 'day', label: 'За день' },
                      { id: 'halfYear', label: 'Півроку' },
                      { id: 'year', label: 'Рік' }
                    ] as { id: TimeValuePeriod; label: string }[]
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setHomeTimeWidget((prev) => ({ ...prev, period: p.id }))
                      }
                      className={`cursor-pointer rounded-xl border py-1.5 text-[0.66rem] font-bold transition-all ${
                        homeTimeWidget.period === p.id
                          ? 'border-purple-300/70 bg-purple-500/30 text-white'
                          : 'border-white/10 bg-white/[0.03] text-white/55 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Pinned Strategy 5x5 U-Map Widget on Home */}
            {isStrategyPinnedHome && wrapHomeWidget('strategy5x5', (() => {
              let parsed: {
                baseYear?: number;
                past?: Record<string, { where?: string; what?: string }>;
                today?: { where?: string; what?: string };
                future?: Record<string, { where?: string; what?: string }>;
                backcasting?: { oneYearGoals?: Array<{ completed?: boolean }> };
              } | null = null;
              try {
                const raw = localStorage.getItem('tc3_strategy_5x5_v1');
                if (raw) parsed = JSON.parse(raw);
              } catch {
                // ignore
              }
              const baseYear = parsed?.baseYear ?? new Date().getFullYear();
              const goals = Array.isArray(parsed?.backcasting?.oneYearGoals)
                ? parsed!.backcasting!.oneYearGoals!
                : [];
              const doneGoals = goals.filter((g) => g.completed).length;
              const rows = [
                { p: '-5', f: '5' },
                { p: '-4', f: '4' },
                { p: '-3', f: '3' },
                { p: '-2', f: '2' },
                { p: '-1', f: '1' }
              ];
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsStrategy5x5Open(true)}
                  onKeyDown={(e) => e.key === 'Enter' && setIsStrategy5x5Open(true)}
                  className="tc-card w-full cursor-pointer space-y-2 p-3.5 text-left transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[0.76rem] font-black uppercase tracking-wider text-purple-200">
                      🗺️ U-Карта 10 років
                    </span>
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[0.64rem] font-extrabold text-emerald-300">
                      {doneGoals}/{goals.length} цілей
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {rows.map((row) => {
                      const pSnap = parsed?.past?.[row.p];
                      const fSnap = parsed?.future?.[row.f];
                      return (
                        <div key={row.p} className="grid grid-cols-2 gap-1.5">
                          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
                            <p className="font-mono text-[0.62rem] font-extrabold text-purple-300">
                              {baseYear + Number(row.p)} ({row.p}р)
                            </p>
                            <p className="truncate text-[0.7rem] font-semibold text-white/80">
                              {pSnap?.what || pSnap?.where || '—'}
                            </p>
                          </div>
                          <div
                            className={`rounded-xl border px-2.5 py-1.5 ${
                              row.f === '5'
                                ? 'border-amber-400/50 bg-amber-500/10'
                                : 'border-emerald-400/25 bg-emerald-500/[0.06]'
                            }`}
                          >
                            <p
                              className={`font-mono text-[0.62rem] font-extrabold ${
                                row.f === '5' ? 'text-amber-300' : 'text-emerald-300'
                              }`}
                            >
                              {baseYear + Number(row.f)} (+{row.f}р) {row.f === '5' ? '✨' : ''}
                            </p>
                            <p className="truncate text-[0.7rem] font-semibold text-white">
                              {fSnap?.what || fSnap?.where || '—'}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    <div className="rounded-xl border border-purple-400/50 bg-gradient-to-b from-[#9d6bff]/25 to-[#6d28d9]/30 px-3 py-2 text-center shadow-[0_0_18px_rgba(139,92,246,0.22),inset_0_1px_0_rgba(255,255,255,0.22)]">
                      <p className="font-mono text-[0.68rem] font-black uppercase tracking-wider text-purple-200">
                        СЬОГОДНІ · {baseYear}
                      </p>
                      <p className="truncate text-[0.74rem] font-bold text-white">
                        {parsed?.today?.what || parsed?.today?.where || 'Точка відліку'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })())}

            {/* Pinned Habits Widget on Home */}
            {isHabitsPinnedHome && wrapHomeWidget('habits', (() => {
              void habitsTick;
              let list: HabitItem[] = [];
              try {
                const raw = localStorage.getItem('tc3_habits_v1');
                if (raw) list = JSON.parse(raw);
              } catch {
                // ignore
              }
              const buildList = list.filter((h) => h.kind === 'build');
              const now = new Date();
              const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
              const doneToday = buildList.filter((h) => h.completedDates?.includes(todayKey)).length;
              return (
                <button
                  type="button"
                  onClick={() => setIsHabitsOpen(true)}
                  className="tc-card w-full cursor-pointer space-y-2 p-4 text-left transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[0.74rem] font-black uppercase tracking-wider text-purple-200">
                      🔥 Звички на сьогодні
                    </span>
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[0.66rem] font-extrabold text-emerald-300">
                      {doneToday}/{buildList.length}
                    </span>
                  </div>
                  {buildList.length === 0 ? (
                    <p className="text-[0.76rem] text-white/60">
                      Натисни, щоб додати перші щоденні звички →
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {buildList.slice(0, 4).map((h) => {
                        const done = h.completedDates?.includes(todayKey);
                        return (
                          <span
                            key={h.id}
                            className={`rounded-full border px-2.5 py-1 text-[0.7rem] font-bold ${
                              done
                                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                                : 'border-white/12 bg-white/[0.04] text-white/75'
                            }`}
                          >
                            {h.icon} {h.title} {done ? '✓' : ''}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })())}

            {/* Live 5-State Streak Widget Card (adapts to time of day & flame status) */}
            {wrapHomeWidget('streak', (() => {
              const todayNum = new Date().getDate();
              const visual = getStreakWidgetVisual(
                streakDays,
                isTodayCompleted,
                frozenDates.includes(todayNum)
              );
              return (
                <button
                  type="button"
                  onClick={() => setIsStreakOpen(true)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-3xl border p-3.5 text-left transition active:scale-[0.99] ${visual.cardCls}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-black/35 text-2xl">
                      {visual.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[0.88rem] font-extrabold text-white">
                        {visual.headline}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[0.72rem] text-white/65">
                        {visual.subtext}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[0.72rem] font-black ${visual.badgeCls}`}
                  >
                    {streakDays} дн.
                  </span>
                </button>
              );
            })())}

            {/* Daily Quests & Cases + Early Bird / Night Owl */}
            {wrapHomeWidget('quests', (
            <div className="tc-card space-y-3 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-widest text-white">
                  {t.dailyQuestsTitle.replace(/^[^\p{L}\p{N}]+/u, '')}
                </p>
                <span className="font-mono text-[0.68rem] font-bold text-amber-300">
                  +{todayXpEarned} {t.xpTodaySuffix}
                </span>
              </div>

              <div className="space-y-2">
                {[
                  {
                    id: 'bronze',
                    label: 'Бронзовий кейс',
                    task: t.questSchedule,
                    cur: Math.min(1, todayScheduleDoneCount),
                    max: 1,
                    accent: 'text-amber-300'
                  },
                  {
                    id: 'silver',
                    label: 'Срібний кейс',
                    task: t.questXp50,
                    cur: Math.min(50, todayXpEarned),
                    max: 50,
                    accent: 'text-slate-200'
                  },
                  {
                    id: 'gold',
                    label: 'Золотий кейс',
                    task: t.questQuick3,
                    cur: Math.min(3, todayQuickTasksDoneCount),
                    max: 3,
                    accent: 'text-yellow-300'
                  }
                ].map((q) => {
                  const done = q.cur >= q.max;
                  const claimed = claimedDailyCases.includes(q.id);
                  const pct = Math.round((q.cur / q.max) * 100);
                  return (
                    <div
                      key={q.id}
                      className="flex items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-black/30 p-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[0.76rem] font-bold text-white">{q.task}</p>
                          <span className="font-mono text-[0.66rem] font-bold text-white/55">
                            {q.cur}/{q.max}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-amber-400 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!done || claimed}
                        onClick={() => setActiveCaseRewardId(q.id)}
                        className={`shrink-0 cursor-pointer rounded-xl border px-2.5 py-1.5 text-[0.68rem] font-extrabold transition ${
                          claimed
                            ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                            : done
                              ? 'border-amber-400/70 bg-gradient-to-r from-amber-500 to-orange-500 text-black shadow-lg shadow-amber-500/30 animate-pulse'
                              : 'border-white/10 bg-white/[0.04] text-white/40'
                        }`}
                      >
                        {claimed ? '✓' : t.caseBtn}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Early Bird / Night Owl Cases */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  disabled={!earlyBirdUnlocked || claimedDailyCases.includes('early_bird')}
                  onClick={() => setActiveCaseRewardId('early_bird')}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                    claimedDailyCases.includes('early_bird')
                      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                      : earlyBirdUnlocked
                        ? 'border-amber-400/50 bg-amber-500/15 text-amber-100'
                        : 'border-white/10 bg-white/[0.03] text-white/45'
                  }`}
                >
                  <div>
                    <p className="text-[0.68rem] font-extrabold">
                      {t.earlyBird.replace(/^[^\p{L}\p{N}]+/u, '')}
                    </p>
                    <p className="text-[0.6rem] opacity-75">{t.earlyBirdSub}</p>
                  </div>
                </button>
                <button
                  type="button"
                  disabled={!nightOwlUnlocked || claimedDailyCases.includes('night_owl')}
                  onClick={() => setActiveCaseRewardId('night_owl')}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                    claimedDailyCases.includes('night_owl')
                      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                      : nightOwlUnlocked
                        ? 'border-purple-400/50 bg-purple-500/20 text-purple-100'
                        : 'border-white/10 bg-white/[0.03] text-white/45'
                  }`}
                >
                  <div>
                    <p className="text-[0.68rem] font-extrabold">
                      {t.nightOwl.replace(/^[^\p{L}\p{N}]+/u, '')}
                    </p>
                    <p className="text-[0.6rem] opacity-75">{t.nightOwlSub}</p>
                  </div>
                </button>
              </div>
            </div>
            ))}

            {/* Daily Motivation Card (controlled by Параметри -> Мотиваційні повідомлення) */}
            {userPrefs.motivationalMessages && wrapHomeWidget('motivation', (
              <div className="tc-card flex items-start gap-3 border-purple-400/25 bg-gradient-to-r from-purple-950/45 via-white/[0.03] to-fuchsia-950/35 p-3.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-500/20 text-[1rem]">
                  ✨
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.65rem] font-extrabold uppercase tracking-widest text-purple-300">
                    {t.dailyMotivation}
                  </p>
                  <p className="mt-0.5 text-[0.78rem] font-semibold leading-snug text-white/85">
                    {getDailyMotivation()}
                  </p>
                </div>
              </div>
            ))}

            {/* Interactive Quick Tasks Widget on Home Screen (add tasks right inside widget!) */}
            {isQuickTasksOnHome && wrapHomeWidget('quickTasks', (
              <div className="tc-card space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[0.65rem] font-extrabold uppercase tracking-widest text-purple-300">
                      ☑️ Швидкі задачі
                    </p>
                    <p className="text-[0.7rem] text-white/50">
                      {isTasksPhoneWidgetEnabled
                        ? '📲 Віджет на телефоні активний'
                        : 'Додавай задачі прямо у віджеті'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsNotesListOpen(true)}
                    className="cursor-pointer text-[0.72rem] font-bold text-purple-300 hover:text-white"
                  >
                    Відкрити →
                  </button>
                </div>

                {/* Inline Add Task right inside the widget */}
                <div className="flex items-center gap-2">
                  <div className="tc-field h-10 flex-1">
                    <input
                      type="text"
                      value={homeQuickTaskDraft}
                      onChange={(e) => setHomeQuickTaskDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && homeQuickTaskDraft.trim()) {
                          setQuickTasks((prev) => [
                            {
                              id: `qt-${Date.now()}`,
                              text: homeQuickTaskDraft.trim(),
                              done: false,
                              createdAt: 'Щойно'
                            },
                            ...prev
                          ]);
                          setHomeQuickTaskDraft('');
                        }
                      }}
                      placeholder="+ Додати швидку задачу..."
                      className="w-full bg-transparent text-[0.82rem] text-white placeholder:text-white/35 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!homeQuickTaskDraft.trim()) return;
                      setQuickTasks((prev) => [
                        {
                          id: `qt-${Date.now()}`,
                          text: homeQuickTaskDraft.trim(),
                          done: false,
                          createdAt: 'Щойно'
                        },
                        ...prev
                      ]);
                      setHomeQuickTaskDraft('');
                    }}
                    aria-label="Додати задачу"
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-purple-300/55 bg-gradient-to-b from-[#a855f7] to-[#6d28d9] text-white shadow-[0_4px_14px_rgba(139,92,246,0.45)]"
                  >
                    +
                  </button>
                </div>

                <div className="space-y-1.5">
                  {quickTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() =>
                        handleQuickTasksChange((prev) =>
                          prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
                        )
                      }
                      className="flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border border-white/8 bg-black/35 px-3 py-2.5 transition-colors hover:border-purple-400/40"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[0.65rem] ${
                            task.done
                              ? 'border-purple-400 bg-purple-500 text-white'
                              : 'border-white/30 bg-white/[0.04]'
                          }`}
                        >
                          {task.done && '✓'}
                        </span>
                        <span
                          className={`text-[0.82rem] font-semibold ${
                            task.done ? 'text-white/40 line-through' : 'text-white/90'
                          }`}
                        >
                          {task.text}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickTasks((prev) => prev.filter((t) => t.id !== task.id));
                        }}
                        className="cursor-pointer text-xs text-white/35 hover:text-rose-400"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Notes duplicated from the "На головний екран" folder */}
            {wrapHomeWidget('pinnedNotes', (() => {
              const homeNotes = notes.filter(
                (n) =>
                  !n.isHidden &&
                  (n.tag === 'На головний екран' ||
                    Boolean(n.tags && n.tags.includes('На головний екран')))
              );
              if (homeNotes.length === 0) return null;
              return (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[0.72rem] font-extrabold uppercase tracking-widest text-purple-200/80">
                      📌 Нотатки на головному
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsNotesListOpen(true)}
                      className="cursor-pointer text-[0.72rem] font-bold text-purple-300 hover:text-white"
                    >
                      Усі нотатки →
                    </button>
                  </div>

                  <div className="space-y-2">
                    {homeNotes.map((note) => {
                      const firstLine = (note.text || '').split('\n')[0]?.replace(/^##\s+/, '');
                      const displayTitle = note.title?.trim() || firstLine || 'Нотатка';
                      const preview = note.title?.trim()
                        ? note.text
                        : (note.text || '').split('\n').slice(1).join('\n') || note.text;
                      return (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() => {
                            setEditingNote(note);
                            setIsQuickNoteOpen(true);
                          }}
                          className="tc-card w-full cursor-pointer space-y-1 p-3.5 text-left transition-colors hover:border-purple-400/50"
                        >
                          <p className="line-clamp-1 text-[0.9rem] font-extrabold text-white">
                            {displayTitle}
                          </p>
                          {preview && (
                            <p className="line-clamp-2 whitespace-pre-line text-[0.76rem] text-white/60">
                              {preview}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })())}
          </div>
        ) : activeTab === 'schedule' ? (
          <ScheduleView
            onQuickNoteClick={() => setIsQuickNoteOpen(true)}
            onTaskCompleted={handleScheduleTaskCompleted}
            extraTasks={scheduledQuestTasks}
            initialWeekOffset={targetScheduleWeekOffset}
            onClearInitialWeekOffset={() => setTargetScheduleWeekOffset(null)}
            onOpenLifeCalendar={() => setIsLifeCalendarOpen(true)}
            onOpenQuest={(questNodeId) => {
              setPendingQuestNodeId(questNodeId);
              setActiveTab('missions');
            }}
          />
        ) : activeTab === 'missions' ? (
          <ChallengesView
            initialOpenQuestId={pendingQuestNodeId}
            onClearInitialQuest={() => setPendingQuestNodeId(null)}
            onClaimReward={(addXp, addTime) => {
              const mult = xp2xRemainingSec > 0 ? 2 : 1;
              setXp((p) => p + addXp * mult);
              setTimeBalance((p) => p + addTime);
            }}
            onQuestCompleted={(questNodeId) => {
              setScheduledQuestTasks((prev) =>
                prev.map((t) => (t.questNodeId === questNodeId ? { ...t, done: true } : t))
              );
              handleScheduleTaskCompleted();
            }}
            onAddToSchedule={(task) => {
              setScheduledQuestTasks((prev) => [
                ...prev,
                { ...task, id: `quest-${Date.now()}`, done: false }
              ]);
            }}
          />
        ) : activeTab === 'more' ? (
          <MoreView
            xp={xp}
            itemBadges={moreItemBadges}
            onOpenItem={(id) => {
              if (moreItemBadges[id]) {
                setMoreItemBadges((prev) => ({ ...prev, [id]: 0 }));
              }
              if (id === 'social') {
                setIsSocialOpen(true);
                return;
              }
              if (id === 'home' || id === 'schedule' || id === 'ai' || id === 'missions') {
                navigateTab(id);
                return;
              }
              if (id === 'notes') setIsNotesListOpen(true);
              if (id === 'shop') setIsTimeStoreOpen(true);
              if (id === 'awards') setIsProfileOpen(true);
              if (id === 'life-calendar') setIsLifeCalendarOpen(true);
              if (id === 'finance') setIsFinanceOpen(true);
              if (id === 'time-capsule') setIsTimeCapsuleOpen(true);
              if (id === 'history') setIsHistoryOpen(true);
              if (id === 'startup-calc') setIsStartupCalcOpen(true);
              if (id === 'cook-vs-buy') {
                setCookVsBuyInitialRecipe(null);
                setIsCookVsBuyOpen(true);
              }
              if (id === 'recipe-vault') setIsRecipeVaultOpen(true);
              if (id === 'travel-gear') setIsTravelGearOpen(true);
              if (id === 'strategy-5x5') setIsStrategy5x5Open(true);
              if (id === 'habits') setIsHabitsOpen(true);
              if (id === 'timers') setIsTimersOpen(true);
            }}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="tc-card w-full max-w-sm space-y-2 p-6">
              <p className="text-[0.72rem] font-extrabold uppercase tracking-widest text-purple-300">
                TIME CAPITAL 3.0
              </p>
              <h1 className="text-[1.25rem] font-extrabold text-white">
                {TAB_TITLES[activeTab]}
              </h1>
              <p className="text-[0.8rem] text-white/60">
                Розділ у розробці.
              </p>
            </div>
          </div>
        )}
      </section>

      {(() => {
        const activeToolModalId: NavSlotId | null = isTravelGearOpen
          ? 'travel-gear'
          : isNotesListOpen
            ? 'notes'
            : isFinanceOpen
              ? 'finance'
              : isTimersOpen
                ? 'timers'
                : isRecipeVaultOpen
                  ? 'recipe-vault'
                  : isCookVsBuyOpen
                    ? 'cook-vs-buy'
                    : isTimeCapsuleOpen
                      ? 'time-capsule'
                      : isTimeStoreOpen
                        ? 'shop'
                        : isHabitsOpen
                          ? 'habits'
                          : isStrategy5x5Open
                            ? 'strategy-5x5'
                            : null;

        const hasBlockingOverlay =
          isProfileOpen ||
          isSettingsOpen ||
          isStreakOpen ||
          streakCelebrationDay !== null ||
          isWeeklyAnalyticsOpen ||
          isSocialOpen ||
          isRitualOpen ||
          isWeeklyReviewOpen ||
          isSprintGoalsOpen ||
          isHistoryOpen ||
          isStartupCalcOpen ||
          isLifeCalendarOpen ||
          isQuickNoteOpen ||
          isCompleteProfileOpen ||
          isSecretAdminOpen ||
          Boolean(activeCaseRewardId);

        const shouldShowBottomNav =
          !hasBlockingOverlay &&
          (activeToolModalId === null || bottomNavSlots.includes(activeToolModalId));

        if (!shouldShowBottomNav) return null;

        return (
      <BottomNav
        activeTab={activeTab}
        activeToolId={activeToolModalId}
        onChangeTab={(tab) => {
          setIsTravelGearOpen(false);
          setIsNotesListOpen(false);
          setIsFinanceOpen(false);
          setIsTimersOpen(false);
          setIsRecipeVaultOpen(false);
          setIsCookVsBuyOpen(false);
          setIsTimeCapsuleOpen(false);
          setIsTimeStoreOpen(false);
          setIsHabitsOpen(false);
          setIsStrategy5x5Open(false);
          navigateTab(tab);
          if (tab === 'missions' && missionsBadge > 0) setMissionsBadge(0);
        }}
        onOpenTool={(toolId) => {
          setIsTravelGearOpen(toolId === 'travel-gear');
          setIsNotesListOpen(toolId === 'notes');
          setIsFinanceOpen(toolId === 'finance');
          setIsTimersOpen(toolId === 'timers');
          setIsRecipeVaultOpen(toolId === 'recipe-vault');
          if (toolId === 'cook-vs-buy') setCookVsBuyInitialRecipe(null);
          setIsCookVsBuyOpen(toolId === 'cook-vs-buy');
          setIsTimeCapsuleOpen(toolId === 'time-capsule');
          setIsTimeStoreOpen(toolId === 'shop');
          setIsHabitsOpen(toolId === 'habits');
          setIsStrategy5x5Open(toolId === 'strategy-5x5');
        }}
        tabBadges={{
          more: totalMoreBadges,
          missions: missionsBadge
        }}
      />
        );
      })()}

      <AnimatePresence>
        {isProfileOpen && !isSettingsOpen && !isCompleteProfileOpen && (
          <ProfileModal
            name={fullName}
            nickname={nickname}
            avatarUrl={avatarUrl}
            bannerUrl={bannerUrl}
            streakDays={streakDays}
            xp={xp}
            xp2xRemainingSec={xp2xRemainingSec}
            timeBalance={timeBalance}
            level={level}
            isProfileCompleted={isProfileCompleted}
            onChangeAvatar={setAvatarUrl}
            onChangeBanner={setBannerUrl}
            onClose={() => setIsProfileOpen(false)}
            onEarnTime={(amount) => setTimeBalance((prev) => prev + amount)}
            onSettingsClick={() => setIsSettingsOpen(true)}
            onCompleteProfileClick={() => setIsCompleteProfileOpen(true)}
            onOpenSecretAdmin={() => setIsSecretAdminOpen(true)}
            onClaimChestReward={(reward) => {
              const mult = xp2xRemainingSec > 0 ? 2 : 1;
              if (reward.type === 'time') setTimeBalance((prev) => prev + reward.amount);
              if (reward.type === 'xp') setXp((prev) => prev + reward.amount * mult);
              if (reward.type === 'xp2x') {
                setXp2xEndsAt(Date.now() + reward.minutes * 60 * 1000);
              }
              if (reward.type === 'freeze') setFreezes((prev) => Math.min(2, prev + reward.amount));
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isTimersOpen && (
          <TimersModal
            initialSeconds={timerInitialPreset?.seconds}
            initialLabel={timerInitialPreset?.label}
            onClose={() => {
              setIsTimersOpen(false);
              setTimerInitialPreset(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isTimeCapsuleOpen && <TimeCapsuleModal onClose={() => setIsTimeCapsuleOpen(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {isHistoryOpen && (
          <HistoryAlbumModal
            onClose={() => setIsHistoryOpen(false)}
            onOpenSource={(source) => {
              setIsHistoryOpen(false);
              if (source === 'challenge') {
                setActiveTab('missions');
              } else if (source === 'note') {
                setIsNotesListOpen(true);
              } else if (source === 'capsule') {
                setIsTimeCapsuleOpen(true);
              }
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isFinanceOpen && (
          <FinancialFlowModal
            streams={financeStreams}
            onChangeStreams={setFinanceStreams}
            homeWidget={homeTimeWidget}
            onUpdateHomeWidget={setHomeTimeWidget}
            onClose={() => setIsFinanceOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isLifeCalendarOpen && (
          <LifeCalendarModal
            scheduledDateKeys={scheduledQuestTasks.map((t) => t.dateKey)}
            onOpenWeekSchedule={(weekOffset) => {
              setTargetScheduleWeekOffset(weekOffset);
              setIsLifeCalendarOpen(false);
              setActiveTab('schedule');
            }}
            onClose={() => setIsLifeCalendarOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isNotesListOpen && (
          <NotesListModal
            notes={notes}
            tags={noteTags}
            quickTasks={quickTasks}
            onChangeQuickTasks={handleQuickTasksChange}
            isQuickTasksOnHome={isQuickTasksOnHome}
            onToggleQuickTasksOnHome={setIsQuickTasksOnHome}
            isTasksPhoneWidgetEnabled={isTasksPhoneWidgetEnabled}
            onEnableTasksPhoneWidget={() => setIsTasksPhoneWidgetEnabled(true)}
            onAddNoteClick={() => {
              setEditingNote(null);
              setIsQuickNoteOpen(true);
            }}
            onOpenNote={(note) => {
              setEditingNote(note);
              setIsQuickNoteOpen(true);
            }}
            onAddTag={(tag) =>
              setNoteTags((prev) =>
                prev.some((t) => t.name === tag.name) ? prev : [...prev, tag]
              )
            }
            onUpdateTag={(oldName, updated) => {
              setNoteTags((prev) => prev.map((t) => (t.name === oldName ? updated : t)));
              if (oldName !== updated.name) {
                setNotes((prev) =>
                  prev.map((n) => {
                    const nextTag = n.tag === oldName ? updated.name : n.tag;
                    const nextTags = n.tags
                      ? n.tags.map((t) => (t === oldName ? updated.name : t))
                      : undefined;
                    return { ...n, tag: nextTag, ...(nextTags ? { tags: nextTags } : {}) };
                  })
                );
              }
            }}
            onDeleteTag={(name) =>
              setNoteTags((prev) => (prev.length > 1 ? prev.filter((t) => t.name !== name) : prev))
            }
            onDeleteNotes={(ids) =>
              setNotes((prev) => prev.filter((n) => !ids.includes(n.id)))
            }
            onSetPinnedNotes={(ids, pinned) =>
              setNotes((prev) =>
                prev.map((n) => (ids.includes(n.id) ? { ...n, isPinned: pinned } : n))
              )
            }
            onSetHiddenNotes={(ids, hidden) =>
              setNotes((prev) =>
                prev.map((n) => (ids.includes(n.id) ? { ...n, isHidden: hidden } : n))
              )
            }
            onMoveNotesToTag={(ids, targetTag) =>
              setNotes((prev) =>
                prev.map((n) => (ids.includes(n.id) ? { ...n, tag: targetTag } : n))
              )
            }
            onClose={() => setIsNotesListOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isTimeStoreOpen && (
          <TimeStoreModal
            timeBalance={timeBalance}
            freezes={freezes}
            userName={fullName}
            userNickname={nickname}
            avatarUrl={avatarUrl}
            bannerUrl={bannerUrl}
            level={level}
            onSpendTime={(amt) => setTimeBalance((p) => Math.max(0, p - amt))}
            onEarnTime={(amt) => setTimeBalance((p) => p + amt)}
            onAddFreeze={(cnt) => setFreezes((p) => Math.min(2, p + cnt))}
            onActivateXp2x={() => setXp2xEndsAt(Date.now() + 10 * 60 * 1000)}
            onClose={() => setIsTimeStoreOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCookVsBuyOpen && (
          <CookVsBuyModal
            initialRecipe={cookVsBuyInitialRecipe}
            onDishSaved={() => {
              grantXp(20);
              igniteTodayStreak();
            }}
            onOpenCreateRecipe={() => {
              setIsCookVsBuyOpen(false);
              setCookVsBuyInitialRecipe(null);
              setRecipeVaultLaunchOpts({ tab: 'user', openCreate: true });
              setIsRecipeVaultOpen(true);
            }}
            onClose={() => {
              setIsCookVsBuyOpen(false);
              setCookVsBuyInitialRecipe(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isTravelGearOpen && (
          <TravelGearModal
            onClose={() => setIsTravelGearOpen(false)}
            onClaimReward={(addTime) => {
              setTimeBalance((prev) => prev + addTime);
              grantXp(25);
              igniteTodayStreak();
            }}
            onAddToSchedule={({ dateKey, title, startTime, durationMin }) => {
              setScheduledQuestTasks((prev) => [
                ...prev,
                {
                  id: `gear_${Date.now()}`,
                  dateKey,
                  title,
                  startTime,
                  durationMin,
                  done: false
                }
              ]);
            }}
            onOpenTimers={() => {
              setTimerInitialPreset({
                seconds: 30 * 60,
                label: 'Збір у поїздку · 30 хв'
              });
              setIsTimersOpen(true);
            }}
            onOpenCookVsBuy={() => {
              setCookVsBuyInitialRecipe(null);
              setIsCookVsBuyOpen(true);
            }}
          />
        )}
        {isRecipeVaultOpen && (
          <RecipeVaultModal
            timeBalance={timeBalance}
            initialTab={recipeVaultLaunchOpts?.tab}
            initialOpenCreate={recipeVaultLaunchOpts?.openCreate}
            onSpendTime={(amount) => setTimeBalance((prev) => Math.max(0, prev - amount))}
            onOpenCookVsBuy={(payload) => {
              setCookVsBuyInitialRecipe(payload);
              setIsRecipeVaultOpen(false);
              setRecipeVaultLaunchOpts(null);
              setIsCookVsBuyOpen(true);
            }}
            onAddToSchedule={({ dateKey, title, startTime, durationMin }) => {
              const taskId = `recipe_${Date.now()}`;
              setScheduledQuestTasks((prev) => [
                ...prev,
                {
                  id: taskId,
                  dateKey,
                  title,
                  startTime,
                  durationMin,
                  done: false
                }
              ]);
              scheduleTaskNotification({ id: taskId, title, dateKey, startTime });
            }}
            onJumpToEarn={() => {
              setIsRecipeVaultOpen(false);
              setRecipeVaultLaunchOpts(null);
              setActiveTab('missions');
            }}
            onClose={() => {
              setIsRecipeVaultOpen(false);
              setRecipeVaultLaunchOpts(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Daily Quest / Early Bird / Night Owl Case Opening Modal */}
      <AnimatePresence>
        {activeCaseRewardId && (
          <ChestRewardModal
            initialBalance={timeBalance}
            onClaim={(reward) => {
              if (reward.type === 'time') {
                setTimeBalance((p) => p + reward.amount);
              } else if (reward.type === 'freeze') {
                setFreezes((p) => Math.min(2, p + 1));
              } else if (reward.type === 'xp2x') {
                setXp2xEndsAt(Date.now() + reward.minutes * 60 * 1000);
              }
              if (activeCaseRewardId === 'early_bird' || activeCaseRewardId === 'night_owl') {
                setXp2xEndsAt(Date.now() + 15 * 60 * 1000);
              }
              const nextClaimed = [...claimedDailyCases, activeCaseRewardId];
              setClaimedDailyCases(nextClaimed);
              try {
                localStorage.setItem(
                  `tc3_daily_cases_${new Date().toISOString().slice(0, 10)}`,
                  JSON.stringify(nextClaimed)
                );
              } catch {
                // ignore
              }
              setActiveCaseRewardId(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isStartupCalcOpen && (
          <StartupCalculatorsModal onClose={() => setIsStartupCalcOpen(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isQuickNoteOpen && (
          <QuickNoteModal
            tags={noteTags}
            initialNote={editingNote}
            onAddTag={(tag) =>
              setNoteTags((prev) =>
                prev.some((t) => t.name === tag.name) ? prev : [...prev, tag]
              )
            }
            onDeleteTag={(name) =>
              setNoteTags((prev) => (prev.length > 1 ? prev.filter((t) => t.name !== name) : prev))
            }
            onSaveNote={(saved) => {
              setNotes((prev) => {
                const exists = prev.some((n) => n.id === saved.id);
                return exists
                  ? prev.map((n) => (n.id === saved.id ? saved : n))
                  : [saved, ...prev];
              });
              setEditingNote(null);
            }}
            onClose={() => {
              setEditingNote(null);
              setIsQuickNoteOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isHabitsOpen && (
          <HabitTrackerModal
            onClose={() => setIsHabitsOpen(false)}
            onHabitCompleted={() => {
              setXp((prev) => prev + 10);
              setTimeBalance((prev) => prev + 5);
              igniteTodayStreak();
            }}
          />
        )}
        {isStrategy5x5Open && (
          <Strategy5x5Modal
            timeBalance={timeBalance}
            onSpendTime={(amount) => setTimeBalance((prev) => Math.max(0, prev - amount))}
            onGrantReward={(time, bonusXp) => {
              setTimeBalance((prev) => prev + time);
              setXp((prev) => prev + bonusXp);
              igniteTodayStreak();
            }}
            onClose={() => setIsStrategy5x5Open(false)}
            onAddGoalToSchedule={({ title, dateKey, startTime }) => {
              const taskId = `s5x5_${Date.now()}`;
              setScheduledQuestTasks((prev) => [
                ...prev,
                {
                  id: taskId,
                  dateKey,
                  title: `🧭 ${title}`,
                  startTime,
                  durationMin: 60,
                  done: false
                }
              ]);
              scheduleTaskNotification({
                id: taskId,
                title: `🧭 ${title}`,
                dateKey,
                startTime
              });
            }}
          />
        )}
        {isWeeklyAnalyticsOpen && (
          <WeeklyAnalyticsModal
            streakDays={streakDays}
            timeBalance={timeBalance}
            scheduledTasks={scheduledQuestTasks}
            notesCount={notes.length}
            onOpenWeeklyReview={(tasksDone, focusMin) => {
              setWeeklyReviewStats({ tasksDone, focusMin });
              setWeeklyReviewFromAnalytics(true);
              setIsWeeklyAnalyticsOpen(false);
              setIsWeeklyReviewOpen(true);
            }}
            onClose={() => setIsWeeklyAnalyticsOpen(false)}
          />
        )}
        {isWeeklyReviewOpen && (
          <WeeklyReviewModal
            streakDays={streakDays}
            tasksDoneWeek={weeklyReviewStats.tasksDone}
            focusMinWeek={weeklyReviewStats.focusMin}
            onReward={(xpDelta, timeDelta) => {
              setXp((prev) => prev + xpDelta);
              setTimeBalance((prev) => prev + timeDelta);
              setShowSundayBanner(false);
            }}
            onScheduleNextWeekFocus={(title, dateKey) => {
              setScheduledQuestTasks((prev) => [
                {
                  id: `week_focus_${Date.now()}`,
                  dateKey,
                  title,
                  startTime: '09:30',
                  durationMin: 60,
                  done: false
                },
                ...prev
              ]);
            }}
            onClose={() => {
              setIsWeeklyReviewOpen(false);
              if (weeklyReviewFromAnalytics) {
                setWeeklyReviewFromAnalytics(false);
                setIsWeeklyAnalyticsOpen(true);
              }
            }}
          />
        )}
        {isSprintGoalsOpen && (
          <SprintGoalsModal
            onReward={(xpDelta, timeDelta) => {
              setXp((prev) => prev + xpDelta);
              setTimeBalance((prev) => prev + timeDelta);
            }}
            onOpenTimers={() => {
              setIsSprintGoalsOpen(false);
              setIsTimersOpen(true);
            }}
            onAddMilestoneToSchedule={(title, dateKey) => {
              setScheduledQuestTasks((prev) => [
                {
                  id: `sprint_ms_${Date.now()}`,
                  dateKey,
                  title,
                  startTime: '11:00',
                  durationMin: 45,
                  done: false
                },
                ...prev
              ]);
            }}
            onClose={() => setIsSprintGoalsOpen(false)}
          />
        )}
        {isSocialOpen && (
          <SocialHubModal
            userName={fullName}
            userStreak={streakDays}
            userXp={xp}
            timeBalance={timeBalance}
            onSpendTime={(amt) => setTimeBalance((b) => Math.max(0, b - amt))}
            onEarnTime={(amt) => setTimeBalance((b) => b + amt)}
            onStartFocusSession={() => {
              setIsSocialOpen(false);
              setIsTimersOpen(true);
            }}
            onClose={() => setIsSocialOpen(false)}
          />
        )}
        {isRitualOpen && (
          <DailyRitualModal
            onReward={(xpDelta, timeDelta) => {
              setXp((prev) => prev + xpDelta);
              setTimeBalance((prev) => prev + timeDelta);
            }}
            onAddTaskToSchedule={(title, dateKey) => {
              setScheduledQuestTasks((prev) => [
                {
                  id: `ritual_mit_${Date.now()}`,
                  dateKey,
                  title,
                  startTime: '10:00',
                  durationMin: 60,
                  done: false,
                  category: 'Фокус',
                  emoji: '🎯'
                },
                ...prev
              ]);
            }}
            onClose={() => setIsRitualOpen(false)}
          />
        )}
        {incomingInvite && (
          <div className="fixed inset-0 z-[180] mx-auto flex max-w-[430px] items-center justify-center bg-black/75 p-5 backdrop-blur-sm">
            <div className="tc-card w-full space-y-4 border border-purple-400/45 p-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/40 bg-purple-600/25 text-3xl">
                🔥
              </div>
              <div className="space-y-1">
                <h2 className="text-[1.05rem] font-black text-white">
                  {incomingInvite.senderName} пропонує запустити спільний стрик!
                </h2>
                <p className="text-[0.76rem] text-white/65">
                  Серія друга: {incomingInvite.senderStreak} дн. • Запрошення діє 48 год.
                </p>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    acceptIncomingInvite(incomingInvite);
                    import('./utils/supabaseClient')
                      .then((m) => m.acceptCloudInvite(incomingInvite.inviteId))
                      .catch(() => {});
                    setIncomingInvite(null);
                    setIsSocialOpen(true);
                    if (typeof window !== 'undefined') {
                      window.history.replaceState({}, '', window.location.pathname);
                    }
                  }}
                  className="tc-btn-primary py-3 text-[0.86rem]"
                >
                  Прийняти виклик 🔥
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIncomingInvite(null);
                    if (typeof window !== 'undefined') {
                      window.history.replaceState({}, '', window.location.pathname);
                    }
                  }}
                  className="w-full cursor-pointer py-2 text-[0.76rem] font-bold text-white/50 hover:text-white/80"
                >
                  Пізніше
                </button>
              </div>
            </div>
          </div>
        )}
        {isStreakOpen && (
          <StreakDetailsModal
            streakDays={streakDays}
            freezes={freezes}
            frozenDates={frozenDates}
            isTodayCompleted={isTodayCompleted}
            dayOffset={dayOffset}
            todayScheduleDoneCount={todayScheduleDoneCount}
            todayQuickTasksDoneCount={todayQuickTasksDoneCount}
            previousStreak={previousStreak}
            repairAvailableUntil={repairAvailableUntil}
            timeBalance={timeBalance}
            wagerStartStreak={wagerStartStreak}
            onRepairStreak={() => {
              if (timeBalance < 400 || previousStreak <= 0) return;
              setTimeBalance((b) => b - 400);
              setStreakDays(previousStreak);
              setPreviousStreak(0);
              setRepairAvailableUntil(null);
              playAppSound('celebrate');
              triggerHaptic('success');
            }}
            onStartWager={() => {
              if (timeBalance < 50 || wagerStartStreak !== null) return;
              setTimeBalance((b) => b - 50);
              setWagerStartStreak(streakDays);
              playAppSound('success');
              triggerHaptic('medium');
            }}
            onStartAction={() => setActiveTab('schedule')}
            onClose={() => setIsStreakOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Streak Ignition Celebration Overlay (Onboarding Flame Animation) */}
      <AnimatePresence>
        {streakCelebrationDay !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] mx-auto flex max-w-[430px] flex-col bg-[#080412] pb-5 pt-[max(env(safe-area-inset-top,0px),42px)] text-white"
          >
            <StreakScreen
              lang="uk"
              streakCount={streakCelebrationDay}
              frozenDates={frozenDates}
              dayOffset={dayOffset}
              onContinue={() => setStreakCelebrationDay(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSecretAdminOpen && (
          <SecretAdminModal
            level={level}
            streakDays={streakDays}
            xp={xp}
            timeBalance={timeBalance}
            freezes={freezes}
            frozenDates={frozenDates}
            onSetLevelAndXp={(nextLvl, nextXp) => {
              setLevel(nextLvl);
              setXp(nextXp);
            }}
            onAdjustStreak={(delta) => setStreakDays((prev) => Math.max(0, prev + delta))}
            onAddXp={(delta) => setXp((prev) => prev + delta)}
            onAddTime={(delta) => setTimeBalance((prev) => prev + delta)}
            onAddFreeze={() => setFreezes((prev) => Math.min(2, prev + 1))}
            onSimulateMissedDay={() => {
              if (freezes > 0) {
                const todayNum = new Date().getDate();
                let targetDay = todayNum;
                while (frozenDates.includes(targetDay) && targetDay > 1) {
                  targetDay -= 1;
                }
                const remaining = freezes - 1;
                setFreezes(remaining);
                setFrozenDates((prev) => (prev.includes(targetDay) ? prev : [...prev, targetDay]));
                return `❄️ День ${targetDay}-го числа заморожено! Серія збережена (${streakDays} дн.). Залишилось заморозок: ${remaining}/2.`;
              }
              if (streakDays > 0) {
                setPreviousStreak(streakDays);
                setRepairAvailableUntil(Date.now() + 48 * 60 * 60 * 1000);
              }
              setStreakDays(0);
              setFrozenDates([]);
              return '💔 Заморозок не залишилось (0/2) — серія обнулена до 0 дн. Доступне відновлення (48 год)!';
            }}
            onSkipDayWithoutFreeze={() => {
              setStreakDays(0);
              setFrozenDates([]);
              return '⏭️ День пропущено без заморозки — серія обнулена до 0 дн.';
            }}
            onSimulateNewDayUnlit={() => {
              const nextOffset = dayOffset + 1;
              setDayOffset(nextOffset);
              setIsTodayCompleted(false);
              setTodayScheduleDoneCount(0);
              setTodayQuickTasksDoneCount(0);
              const simDate = new Date();
              simDate.setDate(simDate.getDate() + nextOffset);
              return `📅 Наступний день (${simDate.getDate()}-те число): вогник не горить! Виконай 1 будь-яку дію (задача, розклад, виклик, фінанси, капсула чи Готувати vs Купити), щоб запалити.`;
            }}
            onActivateXp2x={() => setXp2xEndsAt(Date.now() + 10 * 60 * 1000)}
            onUnlockAll={() => {
              setXp((prev) => Math.max(prev, 2000));
              setLevel((prev) => Math.max(prev, 5));
              setTimeBalance((prev) => Math.max(prev, 5000));
            }}
            onOpenRoute={(route: AdminQuickRoute) => {
              setIsSecretAdminOpen(false);
              setIsProfileOpen(false);
              if (route === 'home' || route === 'schedule' || route === 'ai' || route === 'missions' || route === 'more') {
                setActiveTab(route);
              } else if (route === 'notes') setIsNotesListOpen(true);
              else if (route === 'streak') setIsStreakOpen(true);
              else if (route === 'finance') setIsFinanceOpen(true);
              else if (route === 'life-calendar') setIsLifeCalendarOpen(true);
              else if (route === 'timers') setIsTimersOpen(true);
              else if (route === 'time-capsule') setIsTimeCapsuleOpen(true);
              else if (route === 'profile') setIsProfileOpen(true);
              else if (route === 'complete-profile') setIsCompleteProfileOpen(true);
              else if (route === 'settings') setIsSettingsOpen(true);
            }}
            onResetAll={() => {
              try {
                localStorage.clear();
                sessionStorage.clear();
                if (typeof indexedDB !== 'undefined') {
                  indexedDB.deleteDatabase('time_capital_media_db_v1');
                }
              } catch {
                // ignore
              }
              window.location.reload();
            }}
            onClose={() => setIsSecretAdminOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCompleteProfileOpen && (
          <CompleteProfileModal
            initialNickname={nickname}
            onSave={(next) => {
              setNickname(next);
            }}
            onClose={() => {
              setIsProfileCompleted(true);
              setIsCompleteProfileOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsModal
            avatarUrl={avatarUrl}
            bannerUrl={bannerUrl}
            firstName={firstName}
            lastName={lastName}
            username={nickname}
            email={email}
            onChangeFirstName={setFirstName}
            onChangeLastName={setLastName}
            onChangeUsername={setNickname}
            onChangeEmail={setEmail}
            onChangeAvatar={setAvatarUrl}
            onChangeBanner={setBannerUrl}
            onClose={() => setIsSettingsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Level Up Celebration Modal */}
      <AnimatePresence>
        {levelUpReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] mx-auto flex max-w-[430px] flex-col justify-between bg-[#080412]/95 px-5 pb-6 pt-10 text-white backdrop-blur-md"
          >
            <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/30 blur-3xl" />

            <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
              <motion.div
                initial={{ scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, y: [0, -6, 0] }}
                transition={{
                  scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                }}
                className="mb-6 flex h-28 w-28 items-center justify-center rounded-3xl border border-amber-300/50 bg-gradient-to-b from-purple-500/45 to-amber-500/35 text-5xl shadow-[0_14px_44px_rgba(168,85,247,0.55)]"
              >
                🛡️
              </motion.div>

              <p className="text-[0.76rem] font-extrabold uppercase tracking-widest text-purple-300">
                Новий рівень
              </p>
              <h2 className="mt-1 text-[1.75rem] font-black tracking-tight text-amber-300">
                Lvl {levelUpReward.newLevel}!
              </h2>
              <p className="mt-1.5 max-w-xs text-[0.84rem] text-white/70">
                Ти досяг нового рівня капіталу часу та отримуєш бонус!
              </p>

              <div className="mt-6 space-y-2.5">
                <div className="rounded-2xl border border-amber-400/50 bg-black/50 px-6 py-4">
                  <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-amber-300/80">
                    Нагорода за рівень
                  </p>
                  <p className="mt-1 font-mono text-[1.45rem] font-black text-amber-300">
                    +{levelUpReward.bonusTime} $TIME
                  </p>
                </div>
                {levelUpReward.extraPerk && (
                  <div className="rounded-2xl border border-purple-400/45 bg-purple-600/20 px-5 py-3">
                    <p className="text-[0.82rem] font-extrabold text-purple-100">
                      {levelUpReward.extraPerk === 'freeze'
                        ? '❄️ +1 Заморозка вогника (макс. 2)'
                        : '⚡ Помножувач XP 2x на 10 хв'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setTimeBalance((p) => p + levelUpReward.bonusTime);
                if (levelUpReward.extraPerk === 'freeze') {
                  setFreezes((p) => Math.min(2, p + 1));
                }
                if (levelUpReward.extraPerk === 'xp2x') {
                  setXp2xEndsAt(Date.now() + 10 * 60 * 1000);
                }
                setLevelUpReward(null);
              }}
              className="tc-btn-primary relative z-10"
            >
              Отримати нагороду
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {/* First-Visit Mascot Module Guide Overlay */}
      <ModuleGuideOverlay
        activeModule={
          (isFinanceOpen
            ? 'finance'
            : isTimersOpen
              ? 'timers'
                : isRecipeVaultOpen
                  ? 'recipes'
                  : isCookVsBuyOpen
                    ? 'cook-vs-buy'
                    : isTravelGearOpen
                      ? 'travel-gear'
                      : isTimeCapsuleOpen
                        ? 'time-capsule'
                        : isStartupCalcOpen
                          ? 'calculators'
                          : activeTab === 'schedule'
                            ? 'schedule'
                            : activeTab === 'missions'
                              ? 'missions'
                              : null) as GuideModuleId | null
        }
        onClaimReward={(amount) => setTimeBalance((prev) => prev + amount)}
      />

      {/* Global Achievement Unlocked Liquid Glass Toast */}
      <AchievementToast
        onRewardTime={(amount) => setTimeBalance((prev) => prev + amount)}
      />
      </Suspense>
    </main>
    </MotionConfig>
  );
}
