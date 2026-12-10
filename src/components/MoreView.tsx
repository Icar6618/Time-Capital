import { useEffect, useState } from 'react';
import { useAppTranslation } from '../i18n/translations';
import { BOTTOM_NAV_CHANGED_EVENT, getBottomNavSlots, type NavSlotId } from '../utils/bottomNavConfig';
import { APP_ICON_MAP, AppIcon } from './AppIcon';
import {
  getFeaturedModuleIds,
  getShowAllModules,
  getUserPrimaryGoal,
  setShowAllModules
} from '../utils/progressiveDisclosure';

interface MoreItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  requiredXp?: number;
}

interface MoreSection {
  title: string;
  items: MoreItem[];
}

const MORE_SECTIONS: MoreSection[] = [
  {
    title: 'ЩОДЕННЕ ТА $TIME',
    items: [
      {
        id: 'notes',
        title: 'Нотатки',
        subtitle: 'Думки, фото, відео, голосові записи та теги',
        icon: '📝'
      },
      {
        id: 'shop',
        title: 'Магазин $TIME',
        subtitle: 'Реклама за винагороду та розблокування слотів',
        icon: '🪙'
      },
      {
        id: 'social',
        title: 'Арена',
        subtitle: 'Спільні стрики, кооп-квест, ліга та стрічка',
        icon: '⚔️'
      }
    ]
  },
  {
    title: 'СТРАТЕГІЯ, ФОКУС І ФІНАНСИ',
    items: [
      {
        id: 'finance',
        title: 'Фінансовий потік',
        subtitle: 'Доходи, витрати та баланс у 7 валютах',
        icon: '💎'
      },
      {
        id: 'timers',
        title: 'Таймери',
        subtitle: 'Фокус-таймер, секундомір і швидкі пресети',
        icon: '⏱️'
      }
    ]
  },
  {
    title: 'ПРОСУНУТІ ІНСТРУМЕНТИ',
    items: [
      {
        id: 'time-capsule',
        title: 'Капсула часу',
        subtitle: 'Запечатаний лист собі у майбутнє (3 міс - 5 років)',
        icon: '⏳'
      },
      {
        id: 'history',
        title: 'Історія',
        subtitle: 'Альбом твоїх спогадів, фото, відео та голосів',
        icon: '📖'
      },
      {
        id: 'startup-calc',
        title: 'Калькулятори для стартапів',
        subtitle: '40 фінтех-інструментів: unit-економіка, runway, беззбитковість',
        icon: '🧮'
      },
      {
        id: 'cook-vs-buy',
        title: 'Готувати vs Купити',
        subtitle: 'Оцінка фінансової та часової вигоди домашніх страв',
        icon: '🍳'
      },
      {
        id: 'recipe-vault',
        title: 'Книга Рецептів',
        subtitle: 'Магазин рецептів за $TIME та особиста кулінарна книга',
        icon: '📖'
      }
    ]
  }
];

interface MoreViewProps {
  xp: number;
  itemBadges?: Record<string, number>;
  onOpenItem?: (id: string) => void;
}

export function MoreView({ xp, itemBadges, onOpenItem }: MoreViewProps) {
  const { t, lang } = useAppTranslation();
  const isUk = lang === 'uk';
  const [navSlots, setNavSlots] = useState<NavSlotId[]>(() => getBottomNavSlots());
  const [showAll, setShowAll] = useState<boolean>(() => getShowAllModules() || xp >= 1000);
  const featuredIds = getFeaturedModuleIds(getUserPrimaryGoal());

  useEffect(() => {
    const onSlots = () => setNavSlots(getBottomNavSlots());
    window.addEventListener(BOTTOM_NAV_CHANGED_EVENT, onSlots);
    return () => window.removeEventListener(BOTTOM_NAV_CHANGED_EVENT, onSlots);
  }, []);

  const unpinnedMainItems: MoreItem[] = [
    {
      id: 'home',
      title: t.navHome,
      subtitle: isUk ? 'Баланс 24 годин, вогник серії та віджети' : '24h balance, streak & home widgets',
      icon: '🏠'
    },
    {
      id: 'schedule',
      title: t.navSchedule,
      subtitle: isUk ? 'День, тиждень, місяць, рік та Календар життя' : 'Day, week, month, year & Life Calendar',
      icon: '📅'
    },
    {
      id: 'ai',
      title: t.navAi,
      subtitle: isUk ? 'AI-помічник для планування та ідей' : 'AI assistant for planning & ideas',
      icon: '✨'
    },
    {
      id: 'missions',
      title: t.navMissions,
      subtitle: isUk ? '1200 квестів, Дерево навичок та рулетка' : '1,200 quests, Skill Tree & roulette',
      icon: '📋'
    }
  ].filter((item) => !navSlots.includes(item.id as NavSlotId));

  const sections: MoreSection[] = [
    ...(unpinnedMainItems.length > 0
      ? [
          {
            title: isUk ? 'ОСНОВНІ РОЗДІЛИ' : 'MAIN SECTIONS',
            items: unpinnedMainItems
          }
        ]
      : []),
    {
      title: isUk ? 'ЩОДЕННА ПРОДУКТИВНІСТЬ' : 'DAILY PRODUCTIVITY',
      items: [
        {
          id: 'habits',
          title: isUk ? 'Трекер звичок' : 'Habit Tracker',
          subtitle: isUk
            ? 'Хороші звички, відмова від шкідливих, Heatmap та CSV'
            : 'Build habits, quit bad habits, Heatmap & CSV export',
          icon: '🔥'
        },
        { id: 'notes', title: t.moreNotes, subtitle: t.moreNotesSub, icon: '📝' },
        { id: 'timers', title: t.moreTimers, subtitle: t.moreTimersSub, icon: '⏱️' }
      ]
    },
    {
      title: isUk ? 'ФІНАНСИ ТА БІЗНЕС' : 'FINANCE & BUSINESS',
      items: [
        { id: 'finance', title: t.moreFinance, subtitle: t.moreFinanceSub, icon: '💎' },
        { id: 'startup-calc', title: t.moreCalcs, subtitle: t.moreCalcsSub, icon: '🧮' },
        { id: 'shop', title: t.moreStore, subtitle: t.moreStoreSub, icon: '🪙' }
      ]
    },
    {
      title: isUk ? 'ПОБУТ І ПОДОРОЖІ' : 'LIFESTYLE & TRAVEL',
      items: [
        { id: 'recipe-vault', title: t.moreRecipes, subtitle: t.moreRecipesSub, icon: '🍽️' },
        { id: 'cook-vs-buy', title: t.moreCookVsBuy, subtitle: t.moreCookVsBuySub, icon: '🍳' },
        {
          id: 'travel-gear',
          title: isUk ? 'Мій Багаж' : 'Travel Gear',
          subtitle: isUk
            ? 'База речей, збір валізи та перевірка перед виїздом'
            : 'Gear inventory, trip packing & departure check',
          icon: '🧳'
        }
      ]
    },
    {
      title: isUk ? 'ПАМ’ЯТЬ І МАЙБУТНЄ' : 'MEMORIES & FUTURE',
      items: [
        {
          id: 'strategy-5x5',
          title: isUk ? 'Стратегія 5×5' : '5×5 Strategy',
          subtitle: isUk
            ? 'Ретроспектива 5 років, U-карта та зворотне планування'
            : '5-year retrospective, U-map & backcasting wizard',
          icon: '🧭'
        },
        { id: 'history', title: t.moreHistory, subtitle: t.moreHistorySub, icon: '📖' },
        { id: 'time-capsule', title: t.moreCapsule, subtitle: t.moreCapsuleSub, icon: '⏳' }
      ]
    }
  ];

  void MORE_SECTIONS;

  return (
    <div className="flex flex-col gap-4 pb-2">
      <div className="space-y-5 px-4 pb-28 pt-2">
        {sections.map((section) => {
          const visibleItems = showAll
            ? section.items
            : section.items.filter((it) => featuredIds.includes(it.id));
          if (visibleItems.length === 0) return null;
          return (
            <div key={section.title} className="space-y-2">
              <h2 className="px-1 text-[0.72rem] font-extrabold uppercase tracking-widest text-white/55">
                {section.title}
              </h2>

              <div className="space-y-2.5">
                {visibleItems.map((item) => {
              const isLocked = item.requiredXp !== undefined && xp < item.requiredXp;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!isLocked) onOpenItem?.(item.id);
                  }}
                  className={`tc-card flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-all hover:border-purple-400/45 ${
                    isLocked ? 'opacity-80' : ''
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/35 bg-purple-600/20 text-lg shadow-[0_0_18px_rgba(139,92,246,0.22)]">
                      {APP_ICON_MAP[item.id as keyof typeof APP_ICON_MAP] ? (
                        <AppIcon id={item.id} size="md" className="!h-full !w-full !rounded-full" />
                      ) : (
                        <span>{item.icon}</span>
                      )}
                      {isLocked && (
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-amber-400/60 bg-[#140c24] text-[0.6rem]">
                          🔒
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[0.92rem] font-extrabold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[0.72rem] leading-snug text-white/55">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {!isLocked && (itemBadges?.[item.id] ?? 0) > 0 && (
                      <span className="flex min-w-[26px] items-center justify-center rounded-full border border-amber-300/40 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-2 py-0.5 font-mono text-[0.68rem] font-black text-white shadow-[0_0_14px_rgba(249,115,22,0.65)]">
                        +{itemBadges?.[item.id]}
                      </span>
                    )}
                    {isLocked && item.requiredXp !== undefined && (
                      <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[0.7rem] font-extrabold text-amber-300">
                        {item.requiredXp} XP
                      </span>
                    )}
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white/40"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </button>
              );
                })}
              </div>
            </div>
          );
        })}

        {!showAll && (
          <button
            type="button"
            onClick={() => {
              setShowAll(true);
              setShowAllModules(true);
            }}
            className="w-full cursor-pointer rounded-2xl border border-dashed border-purple-400/40 bg-purple-500/10 py-3.5 text-center text-[0.78rem] font-extrabold text-purple-200 transition-colors hover:bg-purple-500/20"
          >
            🔓 Відкрити всі інші модулі (або автоматично на 3 рівні)
          </button>
        )}
      </div>
    </div>
  );
}
