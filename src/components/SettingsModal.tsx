import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProfileEditModal } from './ProfileEditModal';
import { CloudSyncCard } from './CloudSyncCard';
import { LegalModal, type LegalTab } from './LegalModal';
import { LanguagePickerScreen } from './LanguagePickerScreen';
import { getAppLanguage, getLanguageMeta, type SupportedLangCode } from '../utils/appLanguage';
import {
  ALL_NAV_SLOT_OPTIONS,
  DEFAULT_NAV_SLOTS,
  getBottomNavSlots,
  setBottomNavSlots,
  type NavSlotId
} from '../utils/bottomNavConfig';
import { useAppTranslation } from '../i18n/translations';
import {
  exportAllTc3BackupJson,
  importAllTc3BackupJson
} from '../utils/mediaDb';
import {
  requestNativeNotificationPermission,
  sendTestNotification,
  syncNotificationSchedule,
} from '../utils/nativeNotifications';
import {
  CLICK_SOUND_OPTIONS,
  getUserPrefs,
  playAppSound,
  playClickSound,
  saveUserPrefs,
  triggerHaptic,
  type ClickSoundStyle,
  type UserPrefs
} from '../utils/userPrefs';
import {
  readAppLockConfig,
  saveAppLockConfig,
  verifyBiometricPrompt,
  type AppLockConfig
} from '../utils/appSecurity';
import {
  compressBackgroundImage,
  getPresetBackgroundStyle,
  getThemeMeta,
  readAppThemeSettings,
  saveAppThemeSettings,
  THEME_PALETTES,
  type AppBgPreset,
  type AppThemeSettings
} from '../utils/appTheme';

interface SettingsModalProps {
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  onChangeFirstName: (v: string) => void;
  onChangeLastName: (v: string) => void;
  onChangeUsername: (v: string) => void;
  onChangeEmail: (v: string) => void;
  onChangeAvatar?: (url: string) => void;
  onChangeBanner?: (url: string) => void;
  onClose: () => void;
}

const SHOW_SOCIAL_MVP = false;

const ACCOUNT_ITEMS = [
  'Параметри',
  'Профіль',
  'Синхронізація та бекап',
  'Мова / Language',
  'Нижня панель',
  'Сповіщення',
  "Зв'язані облікові записи",
  'Налаштування конфіденційності'
];

const SUPPORT_ITEMS = ['Довідковий центр', "Зворотний зв'язок"];

const PREF_ROWS: { key: Exclude<keyof UserPrefs, 'clickSound' | 'buttonVolume' | 'alertVolume'>; label: string }[] = [
  { key: 'soundEffects', label: 'Звукові ефекти' },
  { key: 'vibration', label: 'Вібрація' },
  { key: 'animations', label: 'Анімації' },
  { key: 'motivationalMessages', label: 'Мотиваційні повідомлення' },
  { key: 'teamStreaks', label: 'Командні відрізки' }
];

const NOTIF_STORAGE_KEY = 'tc3_notification_prefs_v2';
const LINKED_STORAGE_KEY = 'tc3_linked_contacts_v1';
const PRIVACY_STORAGE_KEY = 'tc3_privacy_prefs_v1';
const PLAN_STORAGE_KEY = 'tc3_active_plan_v1';

interface PrivacyPrefs {
  dataCollection: boolean;
  showActivityToAll: boolean;
}

const DEFAULT_PRIVACY_PREFS: PrivacyPrefs = {
  dataCollection: true,
  showActivityToAll: true
};

type PlanTierId = 'free' | 'plus' | 'ai_lite' | 'ai_pro';
type BillingCycle = 'monthly' | 'yearly';

interface SubscriptionPlan {
  id: PlanTierId;
  name: string;
  badge: string;
  recommended?: boolean;
  priceMonthly: number;
  priceYearly: number;
  tagline: string;
  features: { label: string; included: boolean }[];
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'ai_pro',
    name: 'Повна Pro AI',
    badge: '+$6 за повний безліміт',
    recommended: true,
    priceMonthly: 25.99,
    priceYearly: 209.99,
    tagline: 'Топова AI-модель, повний безліміт, глибока аналітика й усі 135 рецептів',
    features: [
      { label: 'Топова PRO AI-модель: глибокий аналіз дня, фінансів (Runway / Burn Rate) й голосу', included: true },
      { label: 'AI-генерація в модулі: квести, рецепти, автозбір багажу під країну', included: true },
      { label: 'Повний безліміт (∞): папки, теги, потоки, капсули, поїздки, шаблони й розрахунки', included: true },
      { label: 'Усі 135 офіційних рецептів відкрито миттєво + легендарні рамки PRO AI', included: true },
      { label: 'Подвійний множник 2× XP та $TIME за квести й збір багажу', included: true }
    ]
  },
  {
    id: 'ai_lite',
    name: 'Укорочена AI',
    badge: 'Щоденний AI',
    priceMonthly: 19.99,
    priceYearly: 159.99,
    tagline: 'Щоденний AI-асистент для продуктивності + високі ліміти',
    features: [
      { label: 'Усе з TIME CAPITAL Plus + швидкий AI-чат (до 100 запитів/день)', included: true },
      { label: 'AI-допомога: розклад, саммарі нотаток, квести й рецепти з наявного', included: true },
      { label: 'До 25 папок і тегів, 15 шаблонів/таймерів, 20 фін. потоків, 10 поїздок', included: true },
      { label: 'Книга Рецептів: 50% бази (68 страв) відкрито + знижка 50% на решту', included: true },
      { label: 'Стартап-калькулятори: до 50 збережених розрахунків', included: true }
    ]
  },
  {
    id: 'plus',
    name: 'TIME CAPITAL Plus',
    badge: 'Комфорт без реклами',
    priceMonthly: 4.99,
    priceYearly: 39.99,
    tagline: 'Комфорт без реклами та розширені ліміти у всіх модулях',
    features: [
      { label: 'Повністю без реклами + бонус +20% до щоденного $TIME', included: true },
      { label: 'До 10 папок нотаток, 10 тегів/модуль, 5 шаблонів і 5 таймерів', included: true },
      { label: '8 фін. потоків, усі 40 калькуляторів (15 збережень), 6 капсул, 3 поїздки', included: true },
      { label: '6 ексклюзивних міфічних рамок профілю та закриті теми', included: true },
      { label: 'Онлайн AI-чат: 10 швидких запитів щодня', included: true }
    ]
  },
  {
    id: 'free',
    name: 'Безкоштовна',
    badge: 'Базова',
    priceMonthly: 0,
    priceYearly: 0,
    tagline: 'Знайомство та гейміфікація з базовими лімітами',
    features: [
      { label: 'Баланс 24 год, вогник (2 заморозки), усі віджети й бекап .json', included: true },
      { label: '1200 квестів, Дерево навичок, рулетка + до 2 своїх викликів', included: true },
      { label: 'Ліміт: 2 потоки, 2 папки нотаток, 1 свій шаблон, до 3 тегів/модуль', included: true },
      { label: 'AI Чат: офлайн-підказки та шаблони порад', included: true },
      { label: 'Без реклами, хмарний AI та безліміт слотів', included: false }
    ]
  }
];

type NotifSubScreen = 'reminders' | 'friends' | 'announcements' | null;

interface ChannelToggle {
  push?: boolean;
  email?: boolean;
}

interface DetailedNotifPrefs {
  focusReminder: ChannelToggle;
  autoReminders: boolean;
  reminderTime: string;
  freezeActivated: ChannelToggle;
  streakSaver: ChannelToggle;
  morningRitual: ChannelToggle;
  streakRisk: ChannelToggle;
  eveningRitual: ChannelToggle;
  weeklyProgress: ChannelToggle;
  newFriend: ChannelToggle;
  friendActivity: ChannelToggle;
  teamStreakInvite: ChannelToggle;
  newsAndOffers: ChannelToggle;
  productUpdates: ChannelToggle;
  researchInvites: ChannelToggle;
}

const DEFAULT_NOTIF_PREFS: DetailedNotifPrefs = {
  focusReminder: { push: true, email: true },
  autoReminders: true,
  reminderTime: '17:00',
  freezeActivated: { push: true, email: true },
  streakSaver: { push: true },
  morningRitual: { push: true },
  streakRisk: { push: true },
  eveningRitual: { push: true },
  weeklyProgress: { email: true },
  newFriend: { push: true, email: true },
  friendActivity: { push: true, email: true },
  teamStreakInvite: { push: true },
  newsAndOffers: { push: true, email: true },
  productUpdates: { push: true, email: true },
  researchInvites: { email: true }
};

const NOTIF_MENU_ROWS: { id: Exclude<NotifSubScreen, null>; title: string; subtitle: string }[] = [
  {
    id: 'reminders',
    title: 'Нагадування',
    subtitle: 'Щоденні нагадування про фокус та збереження відрізка'
  },
  ...(SHOW_SOCIAL_MVP
    ? [
        {
          id: 'friends' as const,
          title: 'Друзі',
          subtitle: 'Сповіщення про нових підписників і досягнення друзів'
        }
      ]
    : []),
  {
    id: 'announcements',
    title: 'Оголошення',
    subtitle: 'Інформація про нові функції, пропозиції та події'
  }
];

function ChannelIconBtn({
  type,
  active,
  onClick
}: {
  type: 'push' | 'email';
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={type === 'push' ? 'Push-сповіщення' : 'Email-сповіщення'}
      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition-all active:scale-95 ${
        active
          ? 'border-purple-400/75 bg-purple-500/25 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.4)]'
          : 'border-white/12 bg-white/[0.03] text-white/35 hover:text-white/60'
      }`}
    >
      {type === 'push' ? (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="3" width="12" height="18" rx="2.5" />
          <line x1="11" y1="17.5" x2="13" y2="17.5" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <polyline points="4 7 12 13 20 7" />
        </svg>
      )}
    </button>
  );
}

function ChevronRight() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-white/40"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function BackChevronButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Назад"
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90 transition-colors hover:bg-white/[0.1] active:scale-95"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="15 18 9 12 15 6" />
      </svg>
    </button>
  );
}

export function SettingsModal({
  avatarUrl,
  bannerUrl,
  firstName,
  lastName,
  username,
  email,
  onChangeFirstName,
  onChangeLastName,
  onChangeUsername,
  onChangeEmail,
  onChangeAvatar,
  onChangeBanner,
  onClose
}: SettingsModalProps) {
  const { t } = useAppTranslation();
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [isParamsOpen, setIsParamsOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isLinkedOpen, setIsLinkedOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [appTheme, setAppTheme] = useState<AppThemeSettings>(() => readAppThemeSettings());
  const [isUploadingBg, setIsUploadingBg] = useState(false);

  const updateTheme = (next: AppThemeSettings) => {
    setAppTheme(next);
    saveAppThemeSettings(next);
  };
  const [appLockConfig, setAppLockConfig] = useState<AppLockConfig>(() => readAppLockConfig());
  const [pinModalMode, setPinModalMode] = useState<null | 'setup' | 'change'>(null);
  const [pinDraft1, setPinDraft1] = useState('');
  const [pinDraft2, setPinDraft2] = useState('');
  const [pinDraftError, setPinDraftError] = useState('');

  const updateAppLock = (next: AppLockConfig) => {
    setAppLockConfig(next);
    saveAppLockConfig(next);
  };
  const [isPlansOpen, setIsPlansOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [isBottomNavOpen, setIsBottomNavOpen] = useState(false);
  const [navSlots, setNavSlots] = useState<NavSlotId[]>(() => getBottomNavSlots());
  const [currentLang, setCurrentLang] = useState<SupportedLangCode>(() => getAppLanguage());
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [notifSubScreen, setNotifSubScreen] = useState<NotifSubScreen>(null);
  const [prefs, setPrefs] = useState<UserPrefs>(() => getUserPrefs());
  const [pendingEnablePref, setPendingEnablePref] = useState<
    Exclude<keyof UserPrefs, 'clickSound' | 'soundEffects' | 'buttonVolume' | 'alertVolume'> | null
  >(null);
  const [contactsLinked, setContactsLinked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LINKED_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [privacyPrefs, setPrivacyPrefs] = useState<PrivacyPrefs>(() => {
    try {
      const raw = localStorage.getItem(PRIVACY_STORAGE_KEY);
      return raw ? { ...DEFAULT_PRIVACY_PREFS, ...JSON.parse(raw) } : DEFAULT_PRIVACY_PREFS;
    } catch {
      return DEFAULT_PRIVACY_PREFS;
    }
  });
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [activePlan, setActivePlan] = useState<PlanTierId>(() => {
    try {
      return (localStorage.getItem(PLAN_STORAGE_KEY) as PlanTierId) || 'free';
    } catch {
      return 'free';
    }
  });

  const toggleContactsLinked = () => {
    setContactsLinked((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LINKED_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      playAppSound('tap');
      triggerHaptic('light');
      return next;
    });
  };

  const togglePrivacyPref = (key: keyof PrivacyPrefs) => {
    setPrivacyPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      playAppSound('tap');
      triggerHaptic('light');
      return next;
    });
  };

  const handleSelectPlan = (tierId: PlanTierId) => {
    setActivePlan(tierId);
    try {
      localStorage.setItem(PLAN_STORAGE_KEY, tierId);
    } catch {
      // ignore
    }
    playAppSound('success');
    triggerHaptic('success');
  };
  const [notifPrefs, setNotifPrefs] = useState<DetailedNotifPrefs>(() => {
    try {
      const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
      return raw ? { ...DEFAULT_NOTIF_PREFS, ...JSON.parse(raw) } : DEFAULT_NOTIF_PREFS;
    } catch {
      return DEFAULT_NOTIF_PREFS;
    }
  });

  const [testNotifSent, setTestNotifSent] = useState(false);

  const updateNotifPrefs = (updater: (prev: DetailedNotifPrefs) => DetailedNotifPrefs) => {
    setNotifPrefs((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      syncNotificationSchedule(next);
      playAppSound('tap');
      triggerHaptic('light');
      return next;
    });
  };

  const toggleNotifChannel = (
    key: Exclude<keyof DetailedNotifPrefs, 'autoReminders' | 'reminderTime'>,
    channel: 'push' | 'email'
  ) => {
    updateNotifPrefs((prev) => {
      const curr = prev[key];
      const nextVal = !curr[channel];
      if (channel === 'push' && nextVal) {
        requestNativeNotificationPermission();
      }
      return { ...prev, [key]: { ...curr, [channel]: nextVal } };
    });
  };

  const applyTogglePref = (
    key: Exclude<keyof UserPrefs, 'clickSound' | 'buttonVolume' | 'alertVolume'>
  ) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      saveUserPrefs(next);
      if (next.soundEffects) playAppSound('tap');
      if (next.vibration) triggerHaptic('light');
      return next;
    });
  };

  const togglePref = (
    key: Exclude<keyof UserPrefs, 'clickSound' | 'buttonVolume' | 'alertVolume'>
  ) => {
    if (key !== 'soundEffects' && !prefs[key]) {
      setPendingEnablePref(key);
      return;
    }
    applyTogglePref(key);
  };

  const selectClickSound = (style: ClickSoundStyle) => {
    setPrefs((prev) => {
      const next = { ...prev, clickSound: style, soundEffects: true };
      saveUserPrefs(next);
      playClickSound(style);
      triggerHaptic('light');
      return next;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[60] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
    >
      <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header */}
      <header
        className={`relative z-10 flex shrink-0 items-center justify-between border-b border-white/10 px-5 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)] transition-opacity duration-150 ${
          isParamsOpen ||
          isProfileEditOpen ||
          isBackupOpen ||
          isLanguageOpen ||
          isBottomNavOpen ||
          isNotificationsOpen ||
          isLinkedOpen ||
          isPrivacyOpen ||
          isPlansOpen
            ? 'pointer-events-none opacity-0'
            : 'opacity-100'
        }`}
      >
        <span className="w-14" />
        <h1 className="text-[1.02rem] font-extrabold tracking-tight text-white">
          {t.settingsTitle}
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="w-14 cursor-pointer text-right text-[0.78rem] font-black uppercase tracking-wider text-purple-300 transition-colors hover:text-white"
        >
          {t.doneBtn}
        </button>
      </header>

      {/* Sections */}
      <div
        className={`relative z-10 flex-1 space-y-5 overflow-y-auto px-4 pb-8 pt-4 transition-opacity duration-150 ${
          isParamsOpen ||
          isProfileEditOpen ||
          isBackupOpen ||
          isLanguageOpen ||
          isBottomNavOpen ||
          isNotificationsOpen ||
          isLinkedOpen ||
          isPrivacyOpen ||
          isPlansOpen
            ? 'pointer-events-none opacity-0'
            : 'opacity-100'
        }`}
      >
        {/* Обліковий запис */}
        <div className="space-y-2">
          <h2 className="px-1 text-[0.76rem] font-extrabold uppercase tracking-wider text-white/60">
            {t.secAccount}
          </h2>
          <div className="tc-card divide-y divide-white/8 overflow-hidden">
            {ACCOUNT_ITEMS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (label === 'Параметри') setIsParamsOpen(true);
                  if (label === 'Профіль') setIsProfileEditOpen(true);
                  if (label === 'Синхронізація та бекап') setIsBackupOpen(true);
                  if (label === 'Мова / Language') setIsLanguageOpen(true);
                  if (label === 'Нижня панель') setIsBottomNavOpen(true);
                  if (label === 'Тема та фон') setIsThemeOpen(true);
                  if (label === 'Сповіщення') setIsNotificationsOpen(true);
                  if (label === "Зв'язані облікові записи") setIsLinkedOpen(true);
                  if (label === 'Налаштування конфіденційності') setIsPrivacyOpen(true);
                }}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-[0.9rem] font-bold text-white/90 transition-colors hover:bg-white/[0.04]"
              >
                <span>
                  {label === 'Параметри'
                    ? t.setParams
                    : label === 'Профіль'
                      ? t.setProfile
                      : label === 'Синхронізація та бекап'
                        ? t.setBackup
                        : label === 'Мова / Language'
                          ? t.setLanguage
                          : label === 'Нижня панель'
                            ? currentLang === 'uk'
                              ? 'Нижня панель'
                              : 'Bottom Bar'
                          : label === 'Тема та фон'
                            ? currentLang === 'uk'
                              ? 'Тема та фон'
                              : 'Theme & Background'
                          : label === 'Сповіщення'
                            ? t.setNotifications
                            : label === "Зв'язані облікові записи"
                              ? t.setLinked
                              : label === 'Налаштування конфіденційності'
                                ? t.setPrivacy
                                : label}
                </span>
                <div className="flex items-center gap-2">
                  {label === 'Мова / Language' && (
                    <span className="text-[0.74rem] font-bold text-purple-200/80">
                      {getLanguageMeta(currentLang).flag} {getLanguageMeta(currentLang).nativeName}
                    </span>
                  )}
                  {label === 'Тема та фон' && (
                    <span className="flex items-center gap-1.5 text-[0.74rem] font-bold text-white/70">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: getThemeMeta(appTheme.themeId).accent }}
                      />
                      {currentLang === 'uk'
                        ? getThemeMeta(appTheme.themeId).nameUk
                        : getThemeMeta(appTheme.themeId).nameEn}
                    </span>
                  )}
                  <ChevronRight />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Підписка */}
        <div className="space-y-2">
          <h2 className="px-1 text-[0.76rem] font-extrabold uppercase tracking-wider text-white/60">
            {t.secSubscription}
          </h2>
          <div className="tc-card overflow-hidden">
            <button
              type="button"
              onClick={() => setIsPlansOpen(true)}
              className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-[0.9rem] font-bold text-white/90 transition-colors hover:bg-white/[0.04]"
            >
              <span>{t.setPlan}</span>
              <ChevronRight />
            </button>
          </div>
        </div>

        {/* Підтримка */}
        <div className="space-y-2">
          <h2 className="px-1 text-[0.76rem] font-extrabold uppercase tracking-wider text-white/60">
            Підтримка
          </h2>
          <div className="tc-card divide-y divide-white/8 overflow-hidden">
            {SUPPORT_ITEMS.map((label) => (
              <button
                key={label}
                type="button"
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-[0.9rem] font-bold text-white/90 transition-colors hover:bg-white/[0.04]"
              >
                <span>
                  {label === 'Параметри'
                    ? t.setParams
                    : label === 'Профіль'
                      ? t.setProfile
                      : label === 'Синхронізація та бекап'
                        ? t.setBackup
                        : label === 'Мова / Language'
                          ? t.setLanguage
                          : label === 'Нижня панель'
                            ? currentLang === 'uk'
                              ? 'Нижня панель'
                              : 'Bottom Bar'
                          : label === 'Тема та фон'
                            ? currentLang === 'uk'
                              ? 'Тема та фон'
                              : 'Theme & Background'
                          : label === 'Сповіщення'
                            ? t.setNotifications
                            : label === "Зв'язані облікові записи"
                              ? t.setLinked
                              : label === 'Налаштування конфіденційності'
                                ? t.setPrivacy
                                : label}
                </span>
                <div className="flex items-center gap-2">
                  {label === 'Мова / Language' && (
                    <span className="text-[0.74rem] font-bold text-purple-200/80">
                      {getLanguageMeta(currentLang).flag} {getLanguageMeta(currentLang).nativeName}
                    </span>
                  )}
                  {label === 'Тема та фон' && (
                    <span className="flex items-center gap-1.5 text-[0.74rem] font-bold text-white/70">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: getThemeMeta(appTheme.themeId).accent }}
                      />
                      {currentLang === 'uk'
                        ? getThemeMeta(appTheme.themeId).nameUk
                        : getThemeMeta(appTheme.themeId).nameEn}
                    </span>
                  )}
                  <ChevronRight />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Legal Footer: Terms & Privacy Policy */}
        <p className="px-4 pb-4 pt-2 text-center text-[0.7rem] leading-relaxed text-white/45">
          Продовжуючи в TIME CAPITAL, ти приймаєш наші{' '}
          <button
            type="button"
            onClick={() => setLegalTab('terms')}
            className="cursor-pointer font-bold text-white/85 underline decoration-purple-400/60 underline-offset-2 hover:text-white"
          >
            Умови
          </button>{' '}
          та{' '}
          <button
            type="button"
            onClick={() => setLegalTab('privacy')}
            className="cursor-pointer font-bold text-white/85 underline decoration-purple-400/60 underline-offset-2 hover:text-white"
          >
            Політику конфіденційності
          </button>
          .
        </p>
      </div>

      <AnimatePresence>
        {legalTab && (
          <LegalModal
            initialTab={legalTab}
            lang={currentLang === 'en' || currentLang === 'ja' ? currentLang : 'uk'}
            onClose={() => setLegalTab(null)}
          />
        )}
      </AnimatePresence>

      {/* Синхронізація та бекап */}
      <AnimatePresence>
        {isBackupOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

            <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <BackChevronButton onClick={() => setIsBackupOpen(false)} />
              <h1 className="truncate text-center text-[1rem] font-extrabold tracking-tight text-white">
                Синхронізація та бекап
              </h1>
              <span className="w-9 shrink-0" />
            </header>

            <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-4">
              <CloudSyncCard />
              {/* 6-9 months data retention notice */}
              <div className="tc-card space-y-1.5 border-amber-400/30 bg-amber-950/20 p-4">
                <p className="text-[0.76rem] font-extrabold text-amber-200">
                  ⏳ Політика зберігання даних (6–9 місяців)
                </p>
                <p className="text-[0.74rem] leading-relaxed text-white/70">
                  Усі твої дані надійно зберігаються на пристрої. У разі видалення додатку резервна
                  хмарна копія зберігатиметься протягом <strong>6–9 місяців</strong>, після чого
                  буде автоматично й безповоротно видалена. Рекомендуємо періодично зберігати
                  локальний файл бекапу.
                </p>
              </div>

              <div className="tc-card space-y-3 p-4">
                <button
                  type="button"
                  onClick={() => {
                    const json = exportAllTc3BackupJson();
                    const blob = new Blob([json], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `time-capital-backup-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    playAppSound('success');
                    triggerHaptic('success');
                    setBackupStatus('✓ Резервну копію збережено у файл .json');
                  }}
                  className="w-full cursor-pointer rounded-2xl border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 py-3 text-[0.82rem] font-black text-white shadow-[0_0_18px_rgba(139,92,246,0.45)] active:scale-[0.98]"
                >
                  ⬇️ Експортувати резервну копію (.json)
                </button>

                <label className="flex w-full cursor-pointer items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] py-3 text-[0.82rem] font-extrabold text-white/90 hover:bg-white/10">
                  <span>⬆️ Відновити з файлу (.json)</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          const res = importAllTc3BackupJson(reader.result);
                          if (res.ok) {
                            setBackupStatus(`✓ Відновлено ${res.count} розділів! Перезавантаження...`);
                            window.setTimeout(() => window.location.reload(), 900);
                          } else {
                            setBackupStatus('✕ Некоректний файл резервної копії');
                          }
                        }
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                  />
                </label>

                {backupStatus && (
                  <p className="rounded-xl border border-purple-400/35 bg-purple-500/15 px-3 py-2 text-center text-[0.74rem] font-bold text-purple-100">
                    {backupStatus}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Зв'язані облікові записи */}
      <AnimatePresence>
        {isLinkedOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

            <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <BackChevronButton onClick={() => setIsLinkedOpen(false)} />
              <h1 className="truncate text-center text-[1rem] font-extrabold tracking-tight text-white">
                Зв&apos;язані облікові записи
              </h1>
              <span className="w-9 shrink-0" />
            </header>

            <div className="relative z-10 flex-1 space-y-3 overflow-y-auto px-4 pb-8 pt-4">
              <div className="tc-card overflow-hidden">
                <button
                  type="button"
                  onClick={toggleContactsLinked}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-[1.1rem]">
                      📒
                    </span>
                    <span className="text-[0.92rem] font-extrabold text-white">Контакти</span>
                  </div>
                  <span
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all ${
                      contactsLinked
                        ? 'border-purple-400/70 bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                        : 'border-white/15 bg-white/10'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        contactsLinked ? 'translate-x-[22px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Тема та фон */}
      <AnimatePresence>
        {isThemeOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <BackChevronButton onClick={() => setIsThemeOpen(false)} />
              <h1 className="truncate text-center text-[1rem] font-extrabold tracking-tight text-white">
                {currentLang === 'uk' ? 'Тема та фон' : 'Theme & Background'}
              </h1>
              <span className="w-9 shrink-0" />
            </header>

            <div className="relative z-10 flex-1 space-y-5 overflow-y-auto px-4 pb-10 pt-4">
              {/* Live Preview Card */}
              <div className="relative h-36 w-full overflow-hidden rounded-3xl border border-white/15 shadow-lg">
                {appTheme.bgPreset === 'custom' && appTheme.customImage ? (
                  <>
                    <img
                      src={appTheme.customImage}
                      alt="Background preview"
                      className="h-full w-full object-cover"
                      style={{ filter: `blur(${appTheme.customBlur}px)` }}
                    />
                    <div
                      className="absolute inset-0 bg-black"
                      style={{ opacity: appTheme.customDim / 100 }}
                    />
                  </>
                ) : (
                  <div
                    className="h-full w-full"
                    style={getPresetBackgroundStyle(appTheme.bgPreset, appTheme.themeId)}
                  />
                )}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                  <span
                    className="rounded-full border px-3 py-1 text-[0.68rem] font-black uppercase tracking-widest text-white shadow-md"
                    style={{
                      borderColor: getThemeMeta(appTheme.themeId).accent,
                      backgroundColor: 'rgba(0,0,0,0.45)'
                    }}
                  >
                    {getThemeMeta(appTheme.themeId).emoji}{' '}
                    {currentLang === 'uk'
                      ? getThemeMeta(appTheme.themeId).nameUk
                      : getThemeMeta(appTheme.themeId).nameEn}
                  </span>
                  <p className="mt-2 text-[0.76rem] font-semibold text-white/80">
                    {currentLang === 'uk' ? 'Попередній перегляд теми' : 'Live Theme Preview'}
                  </p>
                </div>
              </div>

              {/* 5 Color Themes */}
              <div className="space-y-2">
                <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-white/60">
                  🎨 {currentLang === 'uk' ? 'Кольорова тема' : 'Color Theme'}
                </h2>
                <div className="space-y-2">
                  {THEME_PALETTES.map((palette) => {
                    const active = appTheme.themeId === palette.id;
                    return (
                      <button
                        key={palette.id}
                        type="button"
                        onClick={() => updateTheme({ ...appTheme, themeId: palette.id })}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all"
                        style={{
                          borderColor: active ? palette.accent : 'rgba(255,255,255,0.1)',
                          backgroundColor: active ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.025)',
                          boxShadow: active ? `0 0 22px ${palette.accent}40` : 'none'
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg"
                            style={{
                              borderColor: `${palette.accent}88`,
                              backgroundColor: `${palette.accent}25`
                            }}
                          >
                            {palette.emoji}
                          </span>
                          <div>
                            <p className="text-[0.88rem] font-extrabold text-white">
                              {currentLang === 'uk' ? palette.nameUk : palette.nameEn}
                            </p>
                            <p className="text-[0.72rem] text-white/55">
                              {currentLang === 'uk' ? palette.descUk : palette.descEn}
                            </p>
                          </div>
                        </div>
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[0.68rem] font-black"
                          style={{
                            borderColor: active ? palette.accent : 'rgba(255,255,255,0.2)',
                            backgroundColor: active ? palette.accent : 'transparent',
                            color: '#fff'
                          }}
                        >
                          {active ? '✓' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background Pattern Presets */}
              <div className="space-y-2">
                <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-white/60">
                  🌌 {currentLang === 'uk' ? 'Стиль фону' : 'Background Style'}
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'default', labelUk: 'Градієнт', labelEn: 'Gradient' },
                      { id: 'chrono-nebula', labelUk: 'Точки', labelEn: 'Dot Matrix' },
                      { id: 'neuro-matrix', labelUk: 'Ромби', labelEn: 'Diamonds' },
                      { id: 'cyber-grid', labelUk: 'Сітка', labelEn: 'Cyber Grid' }
                    ] as { id: AppBgPreset; labelUk: string; labelEn: string }[]
                  ).map((preset) => {
                    const active = appTheme.bgPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => updateTheme({ ...appTheme, bgPreset: preset.id })}
                        className="relative h-20 cursor-pointer overflow-hidden rounded-2xl border text-left transition-all"
                        style={{
                          ...getPresetBackgroundStyle(preset.id, appTheme.themeId),
                          borderColor: active
                            ? getThemeMeta(appTheme.themeId).accent
                            : 'rgba(255,255,255,0.12)'
                        }}
                      >
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/55 px-3 py-1.5 backdrop-blur-sm">
                          <span className="text-[0.74rem] font-extrabold text-white">
                            {currentLang === 'uk' ? preset.labelUk : preset.labelEn}
                          </span>
                          {active && (
                            <span className="text-[0.7rem] font-black text-emerald-300">✓</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Background Image Upload */}
              <div className="tc-card space-y-3 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[0.78rem] font-extrabold text-white">
                    🖼️ {currentLang === 'uk' ? 'Власне фото на фон' : 'Custom Background Photo'}
                  </p>
                  {appTheme.customImage && (
                    <button
                      type="button"
                      onClick={() =>
                        updateTheme({
                          ...appTheme,
                          customImage: null,
                          bgPreset: appTheme.bgPreset === 'custom' ? 'default' : appTheme.bgPreset
                        })
                      }
                      className="cursor-pointer text-[0.7rem] font-bold text-rose-400 hover:text-rose-300"
                    >
                      {currentLang === 'uk' ? 'Видалити' : 'Remove'}
                    </button>
                  )}
                </div>

                <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-purple-400/45 bg-purple-500/10 py-3 text-[0.78rem] font-extrabold text-purple-200 transition-colors hover:bg-purple-500/20">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setIsUploadingBg(true);
                      const dataUrl = await compressBackgroundImage(file);
                      setIsUploadingBg(false);
                      if (dataUrl) {
                        updateTheme({
                          ...appTheme,
                          customImage: dataUrl,
                          bgPreset: 'custom'
                        });
                      }
                      e.target.value = '';
                    }}
                  />
                  <span>
                    {isUploadingBg
                      ? currentLang === 'uk'
                        ? 'Обробка фото...'
                        : 'Processing photo...'
                      : appTheme.customImage
                        ? currentLang === 'uk'
                          ? '📷 Замінити фото фону'
                          : '📷 Replace Background Photo'
                        : currentLang === 'uk'
                          ? '📷 Завантажити фото з галереї'
                          : '📷 Upload Photo from Gallery'}
                  </span>
                </label>

                {appTheme.customImage && (
                  <div className="space-y-3 pt-1">
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[0.72rem] font-bold text-white/70">
                        <span>{currentLang === 'uk' ? 'Розмиття' : 'Blur'}</span>
                        <span>{appTheme.customBlur}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={appTheme.customBlur}
                        onChange={(e) =>
                          updateTheme({
                            ...appTheme,
                            bgPreset: 'custom',
                            customBlur: Number(e.target.value)
                          })
                        }
                        className="w-full accent-purple-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[0.72rem] font-bold text-white/70">
                        <span>{currentLang === 'uk' ? 'Затемнення' : 'Dimming'}</span>
                        <span>{appTheme.customDim}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={85}
                        value={appTheme.customDim}
                        onChange={(e) =>
                          updateTheme({
                            ...appTheme,
                            bgPreset: 'custom',
                            customDim: Number(e.target.value)
                          })
                        }
                        className="w-full accent-purple-500"
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Налаштування конфіденційності */}
      <AnimatePresence>
        {isPrivacyOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

            <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <BackChevronButton onClick={() => setIsPrivacyOpen(false)} />
              <h1 className="truncate text-center text-[1rem] font-extrabold tracking-tight text-white">
                Налаштування конфіденційності
              </h1>
              <span className="w-9 shrink-0" />
            </header>

            <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-4">
              {/* App Lock / Security Section */}
              <div className="space-y-2">
                <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-wider text-purple-300/80">
                  🛡️ {currentLang === 'uk' ? 'Блокування програми (App Lock)' : 'App Lock & Security'}
                </h2>
                <div className="tc-card divide-y divide-white/8 overflow-hidden">
                  {/* Main App Lock toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      if (appLockConfig.enabled) {
                        updateAppLock({ ...appLockConfig, enabled: false });
                      } else {
                        setPinDraft1('');
                        setPinDraft2('');
                        setPinDraftError('');
                        setPinModalMode('setup');
                      }
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.03]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.92rem] font-extrabold text-white">
                        {currentLang === 'uk' ? 'Блокування програми' : 'App Lock (PIN)'}
                      </p>
                      <p className="mt-0.5 text-[0.76rem] leading-snug text-white/55">
                        {currentLang === 'uk'
                          ? 'Запит 4-значного PIN-коду при відкритті додатку.'
                          : 'Require a 4-digit PIN when opening the app.'}
                      </p>
                    </div>
                    <span
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all ${
                        appLockConfig.enabled
                          ? 'border-purple-400/70 bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                          : 'border-white/15 bg-white/10'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          appLockConfig.enabled ? 'translate-x-[22px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </span>
                  </button>

                  {appLockConfig.enabled && (
                    <>
                      {/* Biometric / Passkey toggle */}
                      <button
                        type="button"
                        onClick={async () => {
                          if (appLockConfig.biometricEnabled) {
                            updateAppLock({ ...appLockConfig, biometricEnabled: false });
                          } else {
                            const ok = await verifyBiometricPrompt({
                              email,
                              displayName: firstName || 'Time Capital User'
                            });
                            if (ok) {
                              updateAppLock({ ...appLockConfig, biometricEnabled: true });
                            }
                          }
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.03]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-[0.92rem] font-extrabold text-white">
                            {currentLang === 'uk'
                              ? 'Відбиток / Face ID (біоключ)'
                              : 'Fingerprint / Face ID (Passkey)'}
                          </p>
                          <p className="mt-0.5 text-[0.76rem] leading-snug text-white/55">
                            {currentLang === 'uk'
                              ? 'Швидкий вхід у програму без введення PIN.'
                              : 'Unlock the app instantly with biometrics.'}
                          </p>
                        </div>
                        <span
                          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all ${
                            appLockConfig.biometricEnabled
                              ? 'border-purple-400/70 bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                              : 'border-white/15 bg-white/10'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                              appLockConfig.biometricEnabled
                                ? 'translate-x-[22px]'
                                : 'translate-x-[3px]'
                            }`}
                          />
                        </span>
                      </button>

                      {/* Auto-lock timeout */}
                      <div className="space-y-2.5 px-4 py-3.5">
                        <p className="text-[0.82rem] font-extrabold text-white">
                          {currentLang === 'uk' ? 'Коли блокувати' : 'Auto-Lock Delay'}
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { sec: 0, labelUk: 'Одразу', labelEn: 'Immediately' },
                              { sec: 60, labelUk: '1 хв', labelEn: '1 min' },
                              { sec: 300, labelUk: '5 хв', labelEn: '5 min' }
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.sec}
                              type="button"
                              onClick={() =>
                                updateAppLock({ ...appLockConfig, timeoutSec: opt.sec })
                              }
                              className={`cursor-pointer rounded-xl border py-2 text-[0.74rem] font-bold transition-colors ${
                                appLockConfig.timeoutSec === opt.sec
                                  ? 'border-purple-400/60 bg-purple-500/25 text-white'
                                  : 'border-white/10 bg-white/[0.04] text-white/60 hover:text-white'
                              }`}
                            >
                              {currentLang === 'uk' ? opt.labelUk : opt.labelEn}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Change PIN */}
                      <button
                        type="button"
                        onClick={() => {
                          setPinDraft1('');
                          setPinDraft2('');
                          setPinDraftError('');
                          setPinModalMode('change');
                        }}
                        className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-[0.88rem] font-bold text-purple-200 transition-colors hover:bg-white/[0.03]"
                      >
                        <span>
                          {currentLang === 'uk' ? 'Змінити PIN-код' : 'Change PIN'}
                        </span>
                        <ChevronRight />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* PIN Setup / Change Modal */}
              <AnimatePresence>
                {pinModalMode && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[130] mx-auto flex max-w-[430px] items-center justify-center bg-black/80 px-5 backdrop-blur-md"
                  >
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: 10 }}
                      className="tc-card w-full max-w-sm space-y-4 border border-white/12 bg-[#120824] p-5 text-center"
                    >
                      <h3 className="text-[1.05rem] font-extrabold text-white">
                        {pinModalMode === 'setup'
                          ? currentLang === 'uk'
                            ? 'Встановити PIN-код'
                            : 'Set 4-Digit PIN'
                          : currentLang === 'uk'
                            ? 'Новий PIN-код'
                            : 'New 4-Digit PIN'}
                      </h3>
                      <p className="text-[0.75rem] text-white/55">
                        {currentLang === 'uk'
                          ? 'Введіть 4 цифри для швидкого блокування додатку.'
                          : 'Enter 4 digits to protect your app.'}
                      </p>
                      <div className="space-y-2 text-left">
                        <div className="tc-field">
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={pinDraft1}
                            onChange={(e) => {
                              setPinDraft1(e.target.value.replace(/\D/g, '').slice(0, 4));
                              if (pinDraftError) setPinDraftError('');
                            }}
                            placeholder={
                              currentLang === 'uk' ? '4 цифри PIN' : '4-digit PIN'
                            }
                            className="w-full bg-transparent text-center font-mono text-[1.1rem] tracking-[0.4em] text-white placeholder:tracking-normal placeholder:text-white/35 focus:outline-none"
                          />
                        </div>
                        <div className="tc-field">
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={pinDraft2}
                            onChange={(e) => {
                              setPinDraft2(e.target.value.replace(/\D/g, '').slice(0, 4));
                              if (pinDraftError) setPinDraftError('');
                            }}
                            placeholder={
                              currentLang === 'uk' ? 'Повторіть PIN' : 'Confirm PIN'
                            }
                            className="w-full bg-transparent text-center font-mono text-[1.1rem] tracking-[0.4em] text-white placeholder:tracking-normal placeholder:text-white/35 focus:outline-none"
                          />
                        </div>
                        {pinDraftError && (
                          <p className="text-center text-[0.74rem] font-semibold text-rose-400">
                            {pinDraftError}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPinModalMode(null)}
                          className="flex-1 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/85"
                        >
                          {currentLang === 'uk' ? 'Скасувати' : 'Cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (pinDraft1.length !== 4) {
                              setPinDraftError(
                                currentLang === 'uk'
                                  ? 'PIN має складатися з 4 цифр'
                                  : 'PIN must be 4 digits'
                              );
                              return;
                            }
                            if (pinDraft1 !== pinDraft2) {
                              setPinDraftError(
                                currentLang === 'uk'
                                  ? 'PIN-коди не співпадають'
                                  : 'PINs do not match'
                              );
                              return;
                            }
                            updateAppLock({
                              ...appLockConfig,
                              enabled: true,
                              pin: pinDraft1
                            });
                            setPinModalMode(null);
                          }}
                          className="flex-1 cursor-pointer rounded-full bg-purple-600 py-2.5 text-[0.78rem] font-extrabold text-white hover:bg-purple-500"
                        >
                          {currentLang === 'uk' ? 'Зберегти' : 'Save'}
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="tc-card divide-y divide-white/8 overflow-hidden">
                <button
                  type="button"
                  onClick={() => togglePrivacyPref('dataCollection')}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.92rem] font-extrabold text-white">Збір інформації</p>
                    <p className="mt-0.5 text-[0.76rem] leading-snug text-white/55">
                      Відстеження та персоналізація з метою реклами.
                    </p>
                  </div>
                  <span
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all ${
                      privacyPrefs.dataCollection
                        ? 'border-purple-400/70 bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                        : 'border-white/15 bg-white/10'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        privacyPrefs.dataCollection ? 'translate-x-[22px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => togglePrivacyPref('showActivityToAll')}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.92rem] font-extrabold text-white">
                      Показувати активність усім
                    </p>
                    <p className="mt-0.5 text-[0.76rem] leading-snug text-white/55">
                      Дозволити всім користувачам (а не лише підписникам) бачити вашу активність у
                      їхній стрічці.
                    </p>
                  </div>
                  <span
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all ${
                      privacyPrefs.showActivityToAll
                        ? 'border-purple-400/70 bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                        : 'border-white/15 bg-white/10'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        privacyPrefs.showActivityToAll ? 'translate-x-[22px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Виберіть план */}
      <AnimatePresence>
        {isPlansOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <div className="pointer-events-none absolute left-1/2 top-10 h-60 w-60 -translate-x-1/2 rounded-full bg-purple-600/25 blur-3xl" />

            <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <BackChevronButton onClick={() => setIsPlansOpen(false)} />
              <h1 className="truncate text-center text-[1rem] font-extrabold tracking-tight text-white">
                Виберіть план
              </h1>
              <span className="w-9 shrink-0" />
            </header>

            <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-10 pt-4">
              {/* Monthly / Yearly Toggle */}
              <div className="grid grid-cols-2 gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`cursor-pointer rounded-full py-2 text-[0.76rem] font-extrabold transition ${
                    billingCycle === 'monthly'
                      ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg shadow-purple-900/40'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  Щомісячно
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('yearly')}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[0.76rem] font-extrabold transition ${
                    billingCycle === 'yearly'
                      ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg shadow-purple-900/40'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span>Річна</span>
                  <span className="rounded-full bg-emerald-500/25 px-1.5 py-0.5 text-[0.62rem] font-black text-emerald-200">
                    -37%
                  </span>
                </button>
              </div>

              {/* Plans List */}
              {SUBSCRIPTION_PLANS.map((plan) => {
                const isSelected = activePlan === plan.id;
                const price =
                  billingCycle === 'yearly' ? plan.priceYearly : plan.priceMonthly;
                const perMonth =
                  billingCycle === 'yearly' && plan.priceYearly > 0
                    ? (plan.priceYearly / 12).toFixed(2)
                    : null;

                return (
                  <div
                    key={plan.id}
                    className={`overflow-hidden rounded-[24px] border bg-white/[0.04] transition-all ${
                      isSelected
                        ? 'border-purple-400/75 shadow-[0_0_24px_rgba(168,85,247,0.3)]'
                        : plan.recommended
                          ? 'border-purple-400/45'
                          : 'border-white/10'
                    }`}
                  >
                    {plan.recommended && (
                      <div className="bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-400 px-4 py-1.5 text-[0.68rem] font-black uppercase tracking-wider text-white">
                        РЕКОМЕНДОВАНО
                      </div>
                    )}

                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-[1.02rem] font-black text-white">{plan.name}</h2>
                            <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2 py-0.5 text-[0.62rem] font-bold text-purple-200">
                              {plan.badge}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[0.72rem] text-white/55">{plan.tagline}</p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="font-mono text-[1.05rem] font-black text-white">
                            {price === 0 ? 'Безкоштовно' : `$${price.toFixed(2)}`}
                          </p>
                          {price > 0 && (
                            <p className="text-[0.64rem] text-white/45">
                              {billingCycle === 'yearly' ? `$${perMonth}/міс` : 'на місяць'}
                            </p>
                          )}
                        </div>
                      </div>

                      <ul className="space-y-1.5">
                        {plan.features.map((feat) => (
                          <li
                            key={feat.label}
                            className={`flex items-start gap-2 text-[0.76rem] ${
                              feat.included ? 'text-white/85' : 'text-white/35 line-through'
                            }`}
                          >
                            <span
                              className={`mt-0.5 text-[0.75rem] font-black ${
                                feat.included ? 'text-purple-300' : 'text-white/25'
                              }`}
                            >
                              {feat.included ? '✓' : '✕'}
                            </span>
                            <span>{feat.label}</span>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        disabled={plan.id !== 'free'}
                        onClick={() => {
                          if (plan.id === 'free') handleSelectPlan(plan.id);
                        }}
                        className={`w-full rounded-2xl border py-2.5 text-[0.78rem] font-black uppercase tracking-wider transition ${
                          plan.id !== 'free'
                            ? 'cursor-not-allowed border-white/10 bg-white/[0.04] text-white/45'
                            : isSelected
                              ? 'cursor-pointer border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                              : 'cursor-pointer border-white/15 bg-white/[0.06] text-purple-200 hover:bg-white/10 active:scale-[0.98]'
                        }`}
                      >
                        {plan.id !== 'free'
                          ? currentLang === 'uk'
                            ? '🔒 Скоро буде доступно'
                            : '🔒 Coming Soon'
                          : isSelected
                            ? currentLang === 'uk'
                              ? '✓ Активний план'
                              : '✓ Active Plan'
                            : currentLang === 'uk'
                              ? 'Обрати базовий'
                              : 'Choose Free'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isNotificationsOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

            <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <BackChevronButton
                onClick={() => {
                  if (notifSubScreen) {
                    setNotifSubScreen(null);
                  } else {
                    setIsNotificationsOpen(false);
                  }
                }}
              />
              <h1 className="truncate text-center text-[1rem] font-extrabold tracking-tight text-white">
                {notifSubScreen === 'reminders'
                  ? 'Нагадування'
                  : notifSubScreen === 'friends'
                    ? 'Друзі'
                    : notifSubScreen === 'announcements'
                      ? 'Оголошення'
                      : 'Сповіщення'}
              </h1>
              <span className="w-9 shrink-0" />
            </header>

            <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-8 pt-4">
              {!notifSubScreen ? (
                <div className="tc-card divide-y divide-white/8 overflow-hidden">
                  {NOTIF_MENU_ROWS.map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => {
                        playAppSound('tap');
                        triggerHaptic('light');
                        setNotifSubScreen(row.id);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[0.92rem] font-extrabold text-white">{row.title}</p>
                        <p className="mt-0.5 text-[0.76rem] leading-snug text-white/55">
                          {row.subtitle}
                        </p>
                      </div>
                      <ChevronRight />
                    </button>
                  ))}
                </div>
              ) : notifSubScreen === 'reminders' ? (
                <>
                  <div className="tc-card divide-y divide-white/8 overflow-hidden">
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <span className="text-[0.88rem] font-bold text-white/90">
                        Нагадування про фокус
                      </span>
                      <div className="flex items-center gap-2">
                        <ChannelIconBtn
                          type="push"
                          active={Boolean(notifPrefs.focusReminder.push)}
                          onClick={() => toggleNotifChannel('focusReminder', 'push')}
                        />
                        <ChannelIconBtn
                          type="email"
                          active={Boolean(notifPrefs.focusReminder.email)}
                          onClick={() => toggleNotifChannel('focusReminder', 'email')}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateNotifPrefs((prev) => ({ ...prev, autoReminders: !prev.autoReminders }))
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <span className="text-[0.88rem] font-bold text-white/90">
                        Автоматичні нагадування
                      </span>
                      <span
                        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all ${
                          notifPrefs.autoReminders
                            ? 'border-purple-400/70 bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                            : 'border-white/15 bg-white/10'
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            notifPrefs.autoReminders ? 'translate-x-[22px]' : 'translate-x-[3px]'
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      className={`flex items-center justify-between gap-3 px-4 py-3.5 transition-opacity ${
                        notifPrefs.autoReminders ? 'opacity-45' : 'opacity-100'
                      }`}
                    >
                      <span className="text-[0.88rem] font-bold text-white/90">
                        Час нагадування
                      </span>
                      <button
                        type="button"
                        disabled={notifPrefs.autoReminders}
                        onClick={() => {
                          if (!notifPrefs.autoReminders) setIsTimePickerOpen(true);
                        }}
                        className="cursor-pointer rounded-xl border border-purple-400/35 bg-purple-500/15 px-3 py-1.5 font-mono text-[0.86rem] font-black text-purple-100 transition hover:bg-purple-500/25 disabled:cursor-not-allowed"
                      >
                        {notifPrefs.reminderTime || '17:00'}
                      </button>
                    </div>

                    {isTimePickerOpen && !notifPrefs.autoReminders && (() => {
                      const [hStr, mStr] = (notifPrefs.reminderTime || '17:00').split(':');
                      const curH = Number.isFinite(Number(hStr)) ? Number(hStr) : 17;
                      const curM = Number.isFinite(Number(mStr)) ? Number(mStr) : 0;
                      const setHM = (nh: number, nm: number) => {
                        const hh = String(((nh % 24) + 24) % 24).padStart(2, '0');
                        const mm = String(((nm % 60) + 60) % 60).padStart(2, '0');
                        updateNotifPrefs((prev) => ({ ...prev, reminderTime: `${hh}:${mm}` }));
                      };
                      return (
                        <div
                          className="fixed inset-0 z-[150] mx-auto flex max-w-[430px] items-center justify-center bg-[#080412]/75 p-5 backdrop-blur-md"
                          onClick={() => setIsTimePickerOpen(false)}
                        >
                          <div
                            className="tc-card w-full space-y-4 border border-purple-400/35 bg-gradient-to-b from-[#231042]/95 via-[#150929]/95 to-[#0e061d]/98 p-5 shadow-[0_20px_60px_rgba(124,58,237,0.38)]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-[0.76rem] font-extrabold uppercase tracking-widest text-white">
                                Час нагадування
                              </p>
                              <button
                                type="button"
                                onClick={() => setIsTimePickerOpen(false)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-xs text-white/70"
                              >
                                ✕
                              </button>
                            </div>

                            <div className="flex items-center justify-center gap-4 py-2">
                              <div className="flex flex-col items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setHM(curH + 1, curM)}
                                  className="flex h-9 w-14 cursor-pointer items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-lg font-black text-white active:scale-95"
                                >
                                  +
                                </button>
                                <span className="font-mono text-4xl font-black text-white">
                                  {String(curH).padStart(2, '0')}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setHM(curH - 1, curM)}
                                  className="flex h-9 w-14 cursor-pointer items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-lg font-black text-white active:scale-95"
                                >
                                  −
                                </button>
                              </div>

                              <span className="font-mono text-3xl font-black text-purple-300">:</span>

                              <div className="flex flex-col items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setHM(curH, curM + 5)}
                                  className="flex h-9 w-14 cursor-pointer items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-lg font-black text-white active:scale-95"
                                >
                                  +
                                </button>
                                <span className="font-mono text-4xl font-black text-white">
                                  {String(curM).padStart(2, '0')}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setHM(curH, curM - 5)}
                                  className="flex h-9 w-14 cursor-pointer items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-lg font-black text-white active:scale-95"
                                >
                                  −
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-4 gap-1.5">
                              {['09:00', '13:00', '17:00', '20:00'].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() =>
                                    updateNotifPrefs((prev) => ({ ...prev, reminderTime: preset }))
                                  }
                                  className={`cursor-pointer rounded-xl border py-1.5 font-mono text-[0.74rem] font-extrabold transition ${
                                    notifPrefs.reminderTime === preset
                                      ? 'border-purple-400 bg-purple-600/40 text-white'
                                      : 'border-white/12 bg-white/[0.04] text-white/65'
                                  }`}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => setIsTimePickerOpen(false)}
                              className="tc-btn-primary py-3 text-[0.82rem]"
                            >
                              Готово
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="tc-card divide-y divide-white/8 overflow-hidden">
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <span className="text-[0.88rem] font-bold text-white/90">
                        Активовано замороження відрізка
                      </span>
                      <div className="flex items-center gap-2">
                        <ChannelIconBtn
                          type="push"
                          active={Boolean(notifPrefs.freezeActivated.push)}
                          onClick={() => toggleNotifChannel('freezeActivated', 'push')}
                        />
                        <ChannelIconBtn
                          type="email"
                          active={Boolean(notifPrefs.freezeActivated.email)}
                          onClick={() => toggleNotifChannel('freezeActivated', 'email')}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <span className="text-[0.88rem] font-bold text-white/90">
                        Збереження відрізка
                      </span>
                      <ChannelIconBtn
                        type="push"
                        active={Boolean(notifPrefs.streakSaver.push)}
                        onClick={() => toggleNotifChannel('streakSaver', 'push')}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <span className="text-[0.88rem] font-bold text-white/90">
                        Прогрес за тиждень
                      </span>
                      <ChannelIconBtn
                        type="email"
                        active={Boolean(notifPrefs.weeklyProgress.email)}
                        onClick={() => toggleNotifChannel('weeklyProgress', 'email')}
                      />
                    </div>
                  </div>

                  {/* Smart Ritual Reminders (3 toggles) */}
                  <div className="mt-4">
                    <p className="mb-2 px-1 text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-300">
                      Розумні нагадування ритуалів
                    </p>
                    <div className="tc-card divide-y divide-white/8 overflow-hidden">
                      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                        <div>
                          <p className="text-[0.86rem] font-bold text-white/90">
                            ☀️ Ранковий ритуал
                          </p>
                          <p className="text-[0.7rem] text-white/50">Щодня о 08:30 • сон, енергія, ціль</p>
                        </div>
                        <ChannelIconBtn
                          type="push"
                          active={Boolean(notifPrefs.morningRitual?.push)}
                          onClick={() => toggleNotifChannel('morningRitual', 'push')}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                        <div>
                          <p className="text-[0.86rem] font-bold text-white/90">
                            🔥 Ризик втрати стріку
                          </p>
                          <p className="text-[0.7rem] text-white/50">Щодня о 20:00 • захист серії</p>
                        </div>
                        <ChannelIconBtn
                          type="push"
                          active={Boolean(notifPrefs.streakRisk?.push)}
                          onClick={() => toggleNotifChannel('streakRisk', 'push')}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                        <div>
                          <p className="text-[0.86rem] font-bold text-white/90">
                            🌙 Вечірній підсумок
                          </p>
                          <p className="text-[0.7rem] text-white/50">Щодня о 21:30 • перемога та урок</p>
                        </div>
                        <ChannelIconBtn
                          type="push"
                          active={Boolean(notifPrefs.eveningRitual?.push)}
                          onClick={() => toggleNotifChannel('eveningRitual', 'push')}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sendTestNotification();
                      playAppSound('success');
                      triggerHaptic('medium');
                      setTestNotifSent(true);
                      window.setTimeout(() => setTestNotifSent(false), 4000);
                    }}
                    className="mt-4 w-full rounded-2xl border border-[#a78bfa]/40 bg-gradient-to-r from-[#7c3aed]/30 to-[#6d28d9]/30 px-4 py-3.5 text-[0.86rem] font-extrabold text-white transition active:scale-[0.98]"
                  >
                    {testNotifSent
                      ? '✅ Сповіщення заплановано — прийде за 3 сек!'
                      : '🔔 Тестове Android-сповіщення (3 сек)'}
                  </button>
                </>
              ) : notifSubScreen === 'friends' ? (
                <div className="tc-card divide-y divide-white/8 overflow-hidden">
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="text-[0.88rem] font-bold text-white/90">Новий друг</span>
                    <div className="flex items-center gap-2">
                      <ChannelIconBtn
                        type="push"
                        active={Boolean(notifPrefs.newFriend.push)}
                        onClick={() => toggleNotifChannel('newFriend', 'push')}
                      />
                      <ChannelIconBtn
                        type="email"
                        active={Boolean(notifPrefs.newFriend.email)}
                        onClick={() => toggleNotifChannel('newFriend', 'email')}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="text-[0.88rem] font-bold text-white/90">Активність друзів</span>
                    <div className="flex items-center gap-2">
                      <ChannelIconBtn
                        type="push"
                        active={Boolean(notifPrefs.friendActivity.push)}
                        onClick={() => toggleNotifChannel('friendActivity', 'push')}
                      />
                      <ChannelIconBtn
                        type="email"
                        active={Boolean(notifPrefs.friendActivity.email)}
                        onClick={() => toggleNotifChannel('friendActivity', 'email')}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="text-[0.88rem] font-bold text-white/90">
                      Запрошення взяти участь у командному відрізку
                    </span>
                    <ChannelIconBtn
                      type="push"
                      active={Boolean(notifPrefs.teamStreakInvite.push)}
                      onClick={() => toggleNotifChannel('teamStreakInvite', 'push')}
                    />
                  </div>
                </div>
              ) : (
                <div className="tc-card divide-y divide-white/8 overflow-hidden">
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="text-[0.88rem] font-bold text-white/90">
                      Новини + спеціальні пропозиції
                    </span>
                    <div className="flex items-center gap-2">
                      <ChannelIconBtn
                        type="push"
                        active={Boolean(notifPrefs.newsAndOffers.push)}
                        onClick={() => toggleNotifChannel('newsAndOffers', 'push')}
                      />
                      <ChannelIconBtn
                        type="email"
                        active={Boolean(notifPrefs.newsAndOffers.email)}
                        onClick={() => toggleNotifChannel('newsAndOffers', 'email')}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="text-[0.88rem] font-bold text-white/90">
                      Оновлення продукту та поради
                    </span>
                    <div className="flex items-center gap-2">
                      <ChannelIconBtn
                        type="push"
                        active={Boolean(notifPrefs.productUpdates.push)}
                        onClick={() => toggleNotifChannel('productUpdates', 'push')}
                      />
                      <ChannelIconBtn
                        type="email"
                        active={Boolean(notifPrefs.productUpdates.email)}
                        onClick={() => toggleNotifChannel('productUpdates', 'email')}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="text-[0.88rem] font-bold text-white/90">
                      Запрошення для участі в дослідженні
                    </span>
                    <ChannelIconBtn
                      type="email"
                      active={Boolean(notifPrefs.researchInvites.email)}
                      onClick={() => toggleNotifChannel('researchInvites', 'email')}
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isParamsOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <div className="pointer-events-none absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl" />

            <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3.5 pt-[max(env(safe-area-inset-top,0px),42px)]">
              <BackChevronButton onClick={() => setIsParamsOpen(false)} />
              <h1 className="truncate text-center text-[1rem] font-extrabold tracking-tight text-white">
                Параметри
              </h1>
              <span className="w-9 shrink-0" />
            </header>

            <div className="relative z-10 flex-1 space-y-3 overflow-y-auto px-4 pb-8 pt-4">
              <h2 className="px-1 text-[0.76rem] font-extrabold uppercase tracking-wider text-white/60">
                Основні
              </h2>
              <div className="tc-card divide-y divide-white/8 overflow-hidden">
                {PREF_ROWS.map((row) => {
                  const enabled = prefs[row.key];
                  return (
                    <button
                      key={row.key}
                      type="button"
                      onClick={() => togglePref(row.key)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <span className="text-[0.9rem] font-bold text-white/90">{row.label}</span>
                      <span
                        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all ${
                          enabled
                            ? 'border-purple-400/70 bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                            : 'border-white/15 bg-white/10'
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            enabled ? 'translate-x-[22px]' : 'translate-x-[3px]'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
              <h2 className="px-1 pt-3 text-[0.76rem] font-extrabold uppercase tracking-wider text-white/60">
                🔊 Звук кліку кнопок
              </h2>
              <div className="tc-card divide-y divide-white/8 overflow-hidden">
                {CLICK_SOUND_OPTIONS.map((opt) => {
                  const active = prefs.clickSound === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => selectClickSound(opt.id)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                        active ? 'bg-purple-500/15' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-base">
                          {opt.icon}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[0.88rem] font-extrabold text-white">
                            {opt.title}
                          </p>
                          <p className="truncate text-[0.72rem] text-white/55">{opt.desc}</p>
                        </div>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[0.72rem] font-black ${
                          active
                            ? 'border-purple-400 bg-purple-500 text-white'
                            : 'border-white/20 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Independent Volume Sliders: Buttons & Alerts */}
              <div className="tc-card mt-4 space-y-4 p-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[0.82rem]">
                    <span className="font-extrabold text-white">🔊 Гучність кнопок</span>
                    <span className="font-mono text-[0.76rem] font-black text-purple-300">
                      {prefs.buttonVolume ?? 85}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={prefs.buttonVolume ?? 85}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPrefs((prev) => {
                        const next = { ...prev, buttonVolume: val, soundEffects: true };
                        saveUserPrefs(next);
                        return next;
                      });
                    }}
                    onPointerUp={() => playClickSound()}
                    className="w-full accent-purple-500"
                  />
                </div>

                <div className="border-t border-white/8 pt-3.5">
                  <div className="mb-1.5 flex items-center justify-between text-[0.82rem]">
                    <span className="font-extrabold text-white">🔔 Гучність повідомлень і нагород</span>
                    <span className="font-mono text-[0.76rem] font-black text-purple-300">
                      {prefs.alertVolume ?? 85}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={prefs.alertVolume ?? 85}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPrefs((prev) => {
                        const next = { ...prev, alertVolume: val, soundEffects: true };
                        saveUserPrefs(next);
                        return next;
                      });
                    }}
                    onPointerUp={() => playAppSound('success')}
                    className="w-full accent-purple-500"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isBottomNavOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            className="fixed inset-0 z-[130] mx-auto flex max-w-[430px] flex-col bg-gradient-to-b from-[#2a0e57] via-[#13062b] to-[#080312] text-white"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#090414]/85 px-4 pb-3 pt-[max(14px,env(safe-area-inset-top))] backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setIsBottomNavOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 active:scale-95"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <h2 className="text-[1rem] font-black text-white">
                {currentLang === 'uk' ? 'Нижня панель' : 'Bottom Bar'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setNavSlots(DEFAULT_NAV_SLOTS);
                  setBottomNavSlots(DEFAULT_NAV_SLOTS);
                }}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[0.7rem] font-bold text-white/75 active:scale-95"
              >
                {currentLang === 'uk' ? 'Скинути' : 'Reset'}
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-10 pt-4">
              {/* Live Preview */}
              <div className="tc-card p-3.5">
                <p className="mb-2.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-300/80">
                  {currentLang === 'uk'
                    ? `Попередній перегляд (${navSlots.length}/4)`
                    : `Live Preview (${navSlots.length}/4)`}
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex flex-1 items-center justify-around rounded-full border border-white/15 bg-[#120b24]/90 px-2 py-2">
                    {navSlots.map((id, idx) => {
                      const opt = ALL_NAV_SLOT_OPTIONS.find((o) => o.id === id);
                      if (!opt) return null;
                      return (
                        <div key={id} className="flex flex-col items-center gap-0.5">
                          <span className="text-base">{opt.icon}</span>
                          <span className="text-[0.6rem] font-bold text-white/85">
                            {currentLang === 'uk' ? opt.labelUk : opt.labelEn}
                          </span>
                          <div className="mt-1 flex gap-1">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...navSlots];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  setNavSlots(next);
                                  setBottomNavSlots(next);
                                }}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 hover:border-purple-400/50 hover:text-white active:scale-90"
                              >
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="15 18 9 12 15 6" />
                                </svg>
                              </button>
                            )}
                            {idx < navSlots.length - 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...navSlots];
                                  [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                                  setNavSlots(next);
                                  setBottomNavSlots(next);
                                }}
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 hover:border-purple-400/50 hover:text-white active:scale-90"
                              >
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="9 18 15 12 9 6" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border border-purple-400/40 bg-purple-600/35 text-[0.6rem] font-bold text-white">
                    <span>❖</span>
                    <span>{currentLang === 'uk' ? 'Ще' : 'More'}</span>
                  </div>
                </div>
              </div>

              {/* All Available Items */}
              <div className="tc-card p-3.5">
                <p className="mb-2.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-white/55">
                  {currentLang === 'uk'
                    ? 'Обери до 4 швидких кнопок'
                    : 'Choose up to 4 quick buttons'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_NAV_SLOT_OPTIONS.map((opt) => {
                    const active = navSlots.includes(opt.id);
                    const disabled = !active && navSlots.length >= 4;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          let next: NavSlotId[];
                          if (active) {
                            if (navSlots.length <= 2) return;
                            next = navSlots.filter((s) => s !== opt.id);
                          } else {
                            if (navSlots.length >= 4) return;
                            next = [...navSlots, opt.id];
                          }
                          setNavSlots(next);
                          setBottomNavSlots(next);
                        }}
                        className={`flex cursor-pointer items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition active:scale-95 ${
                          active
                            ? 'border-purple-400 bg-purple-600/30 text-white shadow-[0_0_14px_rgba(168,85,247,0.3)]'
                            : disabled
                              ? 'cursor-not-allowed border-white/5 bg-white/[0.015] text-white/30'
                              : 'border-white/10 bg-white/[0.03] text-white/75 hover:border-white/25'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-[0.8rem] font-bold">
                          <span>{opt.icon}</span>
                          <span>{currentLang === 'uk' ? opt.labelUk : opt.labelEn}</span>
                        </span>
                        <span className="text-xs font-black">
                          {active ? '✓' : '+'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
        {isLanguageOpen && (
          <LanguagePickerScreen
            mode="settings"
            onComplete={(code) => {
              setCurrentLang(code);
              setIsLanguageOpen(false);
            }}
            onBack={() => setIsLanguageOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isProfileEditOpen && (
          <ProfileEditModal
            avatarUrl={avatarUrl}
            bannerUrl={bannerUrl}
            firstName={firstName}
            lastName={lastName}
            username={username}
            email={email}
            onChangeFirstName={onChangeFirstName}
            onChangeLastName={onChangeLastName}
            onChangeUsername={onChangeUsername}
            onChangeEmail={onChangeEmail}
            onChangeAvatar={onChangeAvatar}
            onChangeBanner={onChangeBanner}
            onBack={() => setIsProfileEditOpen(false)}
          />
        )}
      </AnimatePresence>
      {/* Permission / Opt-in Prompt for Vibration, Animations, Motivational Messages, Team Streaks */}
      <AnimatePresence>
        {pendingEnablePref && (
          <div
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
            onClick={() => setPendingEnablePref(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="tc-card w-full max-w-[330px] space-y-4 border-purple-400/40 bg-[#120724] p-5 text-center"
            >
              <p className="text-[0.95rem] font-extrabold text-white">Дозволити функцію?</p>
              <p className="text-[0.78rem] text-white/70">
                {pendingEnablePref === 'vibration'
                  ? 'Увімкнути тактильну вібрацію при натисканні кнопок та завершенні дій?'
                  : pendingEnablePref === 'animations'
                    ? 'Увімкнути розширені анімації інтерфейсу?'
                    : pendingEnablePref === 'motivationalMessages'
                      ? 'Показувати щоденні мотиваційні повідомлення на Головній?'
                      : 'Увімкнути командні відрізки серії?'}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingEnablePref(null)}
                  className="cursor-pointer rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-[0.78rem] font-bold text-white/80 hover:text-white"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={() => {
                    applyTogglePref(pendingEnablePref);
                    setPendingEnablePref(null);
                  }}
                  className="cursor-pointer rounded-full border border-purple-300/50 bg-gradient-to-r from-[#7c3aed]/75 to-[#5b21b6]/85 py-2.5 text-[0.78rem] font-extrabold text-white"
                >
                  Дозволити
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
