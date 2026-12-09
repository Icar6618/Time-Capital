export type AppLanguage = 'uk' | 'en';
const tr = (lang: AppLanguage, uk: string, en: string) => (lang === 'en' ? en : uk);

export type CollectibleCategory = 'streams' | 'days' | 'audio' | 'templates' | 'ideas' | 'media' | 'missions';

export interface CollectibleCardTier {
  id: string;
  category: CollectibleCategory;
  requirement: number;
  rankLabel: string;
  rewardTime: number;
  imageUrlUk: string;
  imageUrlEn: string;
  badgeTextUk: string;
  badgeTextEn: string;
  titleUk: string;
  titleEn: string;
  subtitleUk: string;
  subtitleEn: string;
}

export interface CollectibleCategoryMeta {
  id: CollectibleCategory;
  labelUk: string;
  labelEn: string;
  subtitleUk: string;
  subtitleEn: string;
  addWordUk: (req: number) => string;
  addWordEn: (req: number) => string;
}

export const COLLECTIBLE_CATEGORIES: CollectibleCategoryMeta[] = [
  {
    id: 'streams',
    labelUk: 'Потоки',
    labelEn: 'Streams',
    subtitleUk: 'Фінансові потоки',
    subtitleEn: 'Financial Streams',
    addWordUk: (r) => `Додай ${r}`,
    addWordEn: (r) => `Add ${r}`
  },
  {
    id: 'days',
    labelUk: 'Дні в додатку',
    labelEn: 'App Days',
    subtitleUk: 'Час і регулярність',
    subtitleEn: 'Time & Consistency',
    addWordUk: (r) => `${r} дн.`,
    addWordEn: (r) => `${r} d.`
  },
  {
    id: 'audio',
    labelUk: 'Аудіо-звіти',
    labelEn: 'Audio Reports',
    subtitleUk: 'Голосові звіти',
    subtitleEn: 'Voice Logs',
    addWordUk: (r) => `Запиши ${r}`,
    addWordEn: (r) => `Record ${r}`
  },
  {
    id: 'templates',
    labelUk: 'Шаблони',
    labelEn: 'Templates',
    subtitleUk: 'Шаблони розкладу',
    subtitleEn: 'Schedule Templates',
    addWordUk: (r) => `Створи ${r}`,
    addWordEn: (r) => `Create ${r}`
  },
  {
    id: 'ideas',
    labelUk: 'Ідеї',
    labelEn: 'Ideas',
    subtitleUk: 'Ідеї та інсайти',
    subtitleEn: 'Ideas & Insights',
    addWordUk: (r) => `Додай ${r}`,
    addWordEn: (r) => `Add ${r}`
  },
  {
    id: 'media',
    labelUk: 'Фото',
    labelEn: 'Photos',
    subtitleUk: 'Медіа та візуал',
    subtitleEn: 'Media & Visuals',
    addWordUk: (r) => `Додай ${r}`,
    addWordEn: (r) => `Add ${r}`
  },
  {
    id: 'missions',
    labelUk: 'Місія дня',
    labelEn: 'Daily Mission',
    subtitleUk: 'Виклики та спринти',
    subtitleEn: 'Challenges & Sprints',
    addWordUk: (r) => `Виконай ${r}`,
    addWordEn: (r) => `Complete ${r}`
  }
];

const toRoman = (idx: number): string => {
  const romans = [
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
    'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'
  ];
  return romans[idx] || String(idx + 1);
};

export const STREAM_COLLECTIBLE_TIERS: CollectibleCardTier[] = [
  {
    id: 'fin-1',
    category: 'streams',
    requirement: 1,
    rankLabel: 'I',
    rewardTime: 500,
    imageUrlUk: '/awards/streams/1.jpg',
    imageUrlEn: '/awards/streams/en/1.jpg',
    badgeTextUk: '1 ПОТІК',
    badgeTextEn: '1 STREAM',
    titleUk: 'Перший потік',
    titleEn: 'First Stream',
    subtitleUk: 'Вітаємо! Ви додали один фінансовий потік, далі більше!',
    subtitleEn: 'Congratulations! You added one financial stream, more to come!'
  },
  {
    id: 'fin-2',
    category: 'streams',
    requirement: 2,
    rankLabel: 'II',
    rewardTime: 650,
    imageUrlUk: '/awards/streams/2.jpg',
    imageUrlEn: '/awards/streams/en/2.jpg',
    badgeTextUk: '2 ПОТОКИ',
    badgeTextEn: '2 STREAMS',
    titleUk: 'Подвійний резервуар',
    titleEn: 'Dual Reservoir',
    subtitleUk: 'Ви додали 2 фінансові потоки! Наші вітання!',
    subtitleEn: 'You added 2 financial streams! Congratulations!'
  },
  {
    id: 'fin-3',
    category: 'streams',
    requirement: 3,
    rankLabel: 'III',
    rewardTime: 850,
    imageUrlUk: '/awards/streams/3.jpg',
    imageUrlEn: '/awards/streams/en/3.jpg',
    badgeTextUk: '3 ПОТОКИ',
    badgeTextEn: '3 STREAMS',
    titleUk: 'Тріада доходу',
    titleEn: 'Income Triad',
    subtitleUk: 'Ви додали 3 фінансові потоки! Вітаємо!',
    subtitleEn: 'You added 3 financial streams! Congratulations!'
  },
  {
    id: 'fin-5',
    category: 'streams',
    requirement: 5,
    rankLabel: 'IV',
    rewardTime: 1200,
    imageUrlUk: '/awards/streams/5.jpg',
    imageUrlEn: '/awards/streams/en/5.jpg',
    badgeTextUk: '5 ПОТОКІВ',
    badgeTextEn: '5 STREAMS',
    titleUk: 'П’ять джерел',
    titleEn: 'Five Sources',
    subtitleUk: 'Вітаємо! Ви додали 5 фінансових потоків!',
    subtitleEn: 'Congratulations! You added 5 financial streams!'
  },
  {
    id: 'fin-7',
    category: 'streams',
    requirement: 7,
    rankLabel: 'V',
    rewardTime: 1800,
    imageUrlUk: '/awards/streams/7.jpg',
    imageUrlEn: '/awards/streams/en/7.jpg',
    badgeTextUk: '7 ПОТОКІВ',
    badgeTextEn: '7 STREAMS',
    titleUk: 'Сім векторів прибутку',
    titleEn: 'Seven Profit Vectors',
    subtitleUk: 'Вітаємо! Ви додали 7 фінансових потоків!',
    subtitleEn: 'Congratulations! You added 7 financial streams!'
  },
  {
    id: 'fin-10',
    category: 'streams',
    requirement: 10,
    rankLabel: 'VI',
    rewardTime: 2500,
    imageUrlUk: '/awards/streams/10.jpg',
    imageUrlEn: '/awards/streams/en/10.jpg',
    badgeTextUk: '10 ПОТОКІВ',
    badgeTextEn: '10 STREAMS',
    titleUk: 'Десять джерел капіталу',
    titleEn: 'Ten Capital Sources',
    subtitleUk: 'Ви додали 10 фінансових потоків! Наші вітання!',
    subtitleEn: 'You added 10 financial streams! Congratulations!'
  },
  {
    id: 'fin-15',
    category: 'streams',
    requirement: 15,
    rankLabel: 'VII',
    rewardTime: 3500,
    imageUrlUk: '/awards/streams/15.jpg',
    imageUrlEn: '/awards/streams/en/15.jpg',
    badgeTextUk: '15 ПОТОКІВ',
    badgeTextEn: '15 STREAMS',
    titleUk: 'Архітектор капіталу',
    titleEn: 'Capital Architect',
    subtitleUk: 'Ви додали 15 фінансових потоків! Вітаємо!',
    subtitleEn: 'You added 15 financial streams! Congratulations!'
  },
  {
    id: 'fin-20',
    category: 'streams',
    requirement: 20,
    rankLabel: 'VIII',
    rewardTime: 5000,
    imageUrlUk: '/awards/streams/20.jpg',
    imageUrlEn: '/awards/streams/en/20.jpg',
    badgeTextUk: '20+ ПОТОКІВ',
    badgeTextEn: '20+ STREAMS',
    titleUk: 'Фінансова імперія',
    titleEn: 'Financial Empire',
    subtitleUk: 'Вітаємо! Фінансова імперія активована!',
    subtitleEn: 'Congratulations! Financial empire activated!'
  }
];

const DAYS_MILESTONES: Array<{ days: number; reward: number; titleUk: string; titleEn: string }> = [
  { days: 1, reward: 250, titleUk: 'День 1 у системі', titleEn: 'Day 1 in the System' },
  { days: 2, reward: 350, titleUk: 'Подвійний імпульс', titleEn: 'Double Momentum' },
  { days: 4, reward: 500, titleUk: 'Четвертий рубіж', titleEn: 'Fourth Milestone' },
  { days: 8, reward: 750, titleUk: 'Тижневий темп', titleEn: 'Weekly Pace' },
  { days: 16, reward: 1100, titleUk: 'Двотижнева орбіта', titleEn: 'Two-Week Orbit' },
  { days: 32, reward: 1600, titleUk: 'Місяць стабільності', titleEn: 'Month of Consistency' },
  { days: 64, reward: 2400, titleUk: 'Хранитель ритму', titleEn: 'Rhythm Keeper' },
  { days: 70, reward: 2700, titleUk: '70 днів сили', titleEn: '70 Days Strong' },
  { days: 80, reward: 3000, titleUk: '80 днів фокусу', titleEn: '80 Days of Focus' },
  { days: 90, reward: 3400, titleUk: 'Квартал капіталу', titleEn: 'Quarter of Capital' },
  { days: 100, reward: 4000, titleUk: 'Сотня днів', titleEn: 'Century of Days' },
  { days: 120, reward: 4500, titleUk: '120 днів дії', titleEn: '120 Days of Action' },
  { days: 130, reward: 5000, titleUk: '130 днів витримки', titleEn: '130 Days Endurance' },
  { days: 140, reward: 5500, titleUk: '140 днів майстерності', titleEn: '140 Days Mastery' },
  { days: 150, reward: 6000, titleUk: 'Півтораста днів', titleEn: '150 Days Epoch' },
  { days: 160, reward: 6500, titleUk: '160 днів дисципліни', titleEn: '160 Days Discipline' },
  { days: 170, reward: 7000, titleUk: '170 днів стратегії', titleEn: '170 Days Strategy' },
  { days: 180, reward: 8000, titleUk: 'Півроку в потоці', titleEn: 'Half-Year in Flow' },
  { days: 190, reward: 9000, titleUk: 'Фінішна пряма', titleEn: 'Final Stretch' },
  { days: 200, reward: 12000, titleUk: 'Легенда 200 днів', titleEn: '200-Day Legend' }
];

export const DAYS_COLLECTIBLE_TIERS: CollectibleCardTier[] = DAYS_MILESTONES.map((item, idx) => {
  const n = item.days;
  const ukUnit = n === 1 ? 'ДЕНЬ' : n <= 4 ? 'ДНІ' : 'ДНІВ';
  const ukPhraseUnit = n === 1 ? 'день' : n <= 4 ? 'дні' : 'днів';
  const enUnit = n === 1 ? 'DAY' : 'DAYS';
  const enPhraseUnit = n === 1 ? 'day' : 'days';
  return {
    id: `time-${n}`,
    category: 'days',
    requirement: n,
    rankLabel: toRoman(idx),
    rewardTime: item.reward,
    imageUrlUk: `/awards/days/uk/${n}.jpg`,
    imageUrlEn: `/awards/days/en/${n}.jpg`,
    badgeTextUk: `${n} ${ukUnit}`,
    badgeTextEn: `${n} ${enUnit}`,
    titleUk: item.titleUk,
    titleEn: item.titleEn,
    subtitleUk: `Ви в цій програмі ${n} ${ukPhraseUnit}! Наші вітання!`,
    subtitleEn: `You have been in this program for ${n} ${enPhraseUnit}! Congratulations!`
  };
});

const AUDIO_MILESTONES: Array<{ count: number; reward: number; titleUk: string; titleEn: string }> = [
  { count: 1, reward: 300, titleUk: 'Перший голос', titleEn: 'First Voice' },
  { count: 5, reward: 600, titleUk: 'Аудіо-щоденник', titleEn: 'Audio Journal' },
  { count: 15, reward: 1000, titleUk: 'Ясність думки', titleEn: 'Clarity of Voice' },
  { count: 30, reward: 1800, titleUk: 'Голос часу', titleEn: 'Voice of Time' },
  { count: 50, reward: 2600, titleUk: 'Ефір 50', titleEn: 'Broadcast 50' },
  { count: 75, reward: 3400, titleUk: 'Хроніка ефіру', titleEn: 'Airwave Chronicle' },
  { count: 100, reward: 4800, titleUk: 'Сотня записів', titleEn: 'Century of Logs' },
  { count: 150, reward: 7000, titleUk: 'Архів голосу 150', titleEn: '150 Audio Archive' }
];

export const AUDIO_COLLECTIBLE_TIERS: CollectibleCardTier[] = AUDIO_MILESTONES.map((item, idx) => {
  const n = item.count;
  const ukBadge = n === 1 ? '1 АУДІО-ЗВІТ' : `${n} АУДІО-ЗВІТІВ`;
  const enBadge = n === 1 ? '1 AUDIO REPORT' : `${n} AUDIO REPORTS`;
  return {
    id: `aud-${n}`,
    category: 'audio',
    requirement: n,
    rankLabel: toRoman(idx),
    rewardTime: item.reward,
    imageUrlUk: `/awards/audio/uk/${n}.jpg`,
    imageUrlEn: `/awards/audio/en/${n}.jpg`,
    badgeTextUk: ukBadge,
    badgeTextEn: enBadge,
    titleUk: item.titleUk,
    titleEn: item.titleEn,
    subtitleUk: n === 1 ? 'Вітаємо! Ви записали перший аудіо-звіт!' : `Вітаємо! Ви записали ${n} аудіо-звітів!`,
    subtitleEn: n === 1 ? 'Congratulations! You recorded your first audio report!' : `Congratulations! You recorded ${n} audio reports!`
  };
});

const TEMPLATE_MILESTONES: Array<{ count: number; reward: number; titleUk: string; titleEn: string }> = [
  { count: 1, reward: 350, titleUk: 'Перший шаблон', titleEn: 'First Template' },
  { count: 2, reward: 500, titleUk: 'Два сценарії', titleEn: 'Two Scenarios' },
  { count: 3, reward: 700, titleUk: 'Тріо порядку', titleEn: 'Trio of Order' },
  { count: 4, reward: 900, titleUk: 'Чотири ритми', titleEn: 'Four Rhythms' },
  { count: 5, reward: 1150, titleUk: 'П’ять систем', titleEn: 'Five Systems' },
  { count: 6, reward: 1400, titleUk: 'Майстер структури', titleEn: 'Structure Master' },
  { count: 7, reward: 1700, titleUk: 'Тиждень у шаблонах', titleEn: 'Week of Templates' },
  { count: 8, reward: 2000, titleUk: 'Восьмигранник часу', titleEn: 'Time Octagon' },
  { count: 9, reward: 2300, titleUk: 'Дев’ять матриць', titleEn: 'Nine Matrices' },
  { count: 10, reward: 2600, titleUk: 'Десятка структури', titleEn: 'Ten Structures' },
  { count: 11, reward: 2900, titleUk: 'Одинадцять систем', titleEn: 'Eleven Systems' },
  { count: 12, reward: 3300, titleUk: 'Дванадцять годин', titleEn: 'Twelve Hours' },
  { count: 24, reward: 5500, titleUk: 'Симфонія 24 годин', titleEn: '24-Hour Symphony' }
];

export const TEMPLATE_COLLECTIBLE_TIERS: CollectibleCardTier[] = TEMPLATE_MILESTONES.map((item, idx) => {
  const n = item.count;
  const mod10 = n % 10;
  const mod100 = n % 100;
  const ukWord =
    mod10 === 1 && mod100 !== 11
      ? 'ШАБЛОН'
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? 'ШАБЛОНИ'
        : 'ШАБЛОНІВ';
  const ukPhrase =
    n === 1
      ? 'Вітаємо! Ви створили свій шаблон розкладу дня!'
      : `Вітаємо! Ви створили ${n} ${ukWord.toLowerCase()} розкладу дня!`;
  const enBadge = n === 1 ? '1 TEMPLATE' : `${n} TEMPLATES`;
  return {
    id: `tpl-${n}`,
    category: 'templates',
    requirement: n,
    rankLabel: toRoman(idx),
    rewardTime: item.reward,
    imageUrlUk: `/awards/templates/uk/${n}.jpg`,
    imageUrlEn: `/awards/templates/en/${n}.jpg`,
    badgeTextUk: `${n} ${ukWord}`,
    badgeTextEn: enBadge,
    titleUk: item.titleUk,
    titleEn: item.titleEn,
    subtitleUk: ukPhrase,
    subtitleEn:
      n === 1
        ? 'Congratulations! You created your daily schedule template!'
        : `Congratulations! You created ${n} daily schedule templates!`
  };
});

const IDEAS_MILESTONES: Array<{ count: number; reward: number; titleUk: string; titleEn: string }> = [
  { count: 1, reward: 250, titleUk: 'Перша ідея', titleEn: 'First Idea' },
  { count: 5, reward: 500, titleUk: 'Потік думок', titleEn: 'Stream of Thought' },
  { count: 15, reward: 900, titleUk: 'Колекція інсайтів', titleEn: 'Insight Collection' },
  { count: 35, reward: 1600, titleUk: 'Банк ідей', titleEn: 'Idea Bank' },
  { count: 70, reward: 2800, titleUk: 'Генератор синапсів', titleEn: 'Synapse Generator' },
  { count: 140, reward: 4200, titleUk: 'Синтезатор рішень', titleEn: 'Decision Synthesizer' },
  { count: 280, reward: 6500, titleUk: 'Архів геніальних ідей', titleEn: 'Archive of Genius' },
  { count: 560, reward: 9500, titleUk: 'Розум стратега', titleEn: 'Strategist Mind' },
  { count: 1112, reward: 15000, titleUk: 'Безсмертний інтелект', titleEn: 'Immortal Intellect' }
];

export const IDEAS_COLLECTIBLE_TIERS: CollectibleCardTier[] = IDEAS_MILESTONES.map((item, idx) => {
  const n = item.count;
  const ukBadge = n === 1 ? '1 ІДЕЯ' : `${n} ІДЕЙ`;
  const enBadge = n === 1 ? '1 IDEA' : `${n} IDEAS`;
  const ukPhrase =
    n === 1 ? 'Вітаємо! Ти додав свою першу ідею!' : `Вітаємо! Ти додав свою ${n} ідею!`;
  const enPhrase =
    n === 1 ? 'Congratulations! You added your first idea!' : `Congratulations! You added ${n} ideas!`;
  return {
    id: `idea-${n}`,
    category: 'ideas',
    requirement: n,
    rankLabel: toRoman(idx),
    rewardTime: item.reward,
    imageUrlUk: `/awards/ideas/uk/${n}.jpg`,
    imageUrlEn: `/awards/ideas/en/${n}.jpg`,
    badgeTextUk: ukBadge,
    badgeTextEn: enBadge,
    titleUk: item.titleUk,
    titleEn: item.titleEn,
    subtitleUk: ukPhrase,
    subtitleEn: enPhrase
  };
});

const MEDIA_MILESTONES: Array<{ count: number; reward: number; titleUk: string; titleEn: string }> = [
  { count: 15, reward: 900, titleUk: 'Візуальний старт', titleEn: 'Visual Start' },
  { count: 25, reward: 1400, titleUk: 'Хронікер реальності', titleEn: 'Reality Chronicler' },
  { count: 35, reward: 1900, titleUk: 'Колекція митей', titleEn: 'Moment Collection' },
  { count: 45, reward: 2400, titleUk: 'Архів кадрів', titleEn: 'Frame Archive' },
  { count: 55, reward: 2900, titleUk: 'Майстер оптики', titleEn: 'Optics Master' },
  { count: 65, reward: 3500, titleUk: 'Галерея перемог', titleEn: 'Gallery of Wins' },
  { count: 75, reward: 4100, titleUk: 'Резонанс моментів', titleEn: 'Moment Resonance' },
  { count: 85, reward: 4800, titleUk: 'Фокус історії', titleEn: 'History Focus' },
  { count: 90, reward: 5500, titleUk: 'Кришталева хроніка', titleEn: 'Crystal Chronicle' },
  { count: 100, reward: 7000, titleUk: 'Сотня артефактів', titleEn: 'Century of Photos' }
];

export const MEDIA_COLLECTIBLE_TIERS: CollectibleCardTier[] = MEDIA_MILESTONES.map((item, idx) => {
  const n = item.count;
  return {
    id: `med-${n}`,
    category: 'media',
    requirement: n,
    rankLabel: toRoman(idx),
    rewardTime: item.reward,
    imageUrlUk: `/awards/media/uk/${n}.jpg`,
    imageUrlEn: `/awards/media/en/${n}.jpg`,
    badgeTextUk: `${n} ФОТО`,
    badgeTextEn: `${n} PHOTOS`,
    titleUk: item.titleUk,
    titleEn: item.titleEn,
    subtitleUk: `Вітаємо! Ви додали ${n} фото!`,
    subtitleEn: `Congratulations! You added ${n} photos!`
  };
});

export const MISSION_COLLECTIBLE_TIERS: CollectibleCardTier[] = (
  [
    { count: 1, reward: 350, titleUk: 'Перша місія', titleEn: 'First Mission', badgeUk: '1 МІСІЯ', badgeEn: '1 MISSION' },
    { count: 5, reward: 750, titleUk: 'Воїн фокусу', titleEn: 'Focus Warrior', badgeUk: '5 МІСІЙ', badgeEn: '5 MISSIONS' },
    { count: 15, reward: 1300, titleUk: 'Спринтер цілей', titleEn: 'Goal Sprinter', badgeUk: '15 МІСІЙ', badgeEn: '15 MISSIONS' },
    { count: 30, reward: 2200, titleUk: 'Ланцюг імпульсу', titleEn: 'Momentum Chain', badgeUk: '30 МІСІЙ', badgeEn: '30 MISSIONS' },
    { count: 60, reward: 4000, titleUk: 'Легенда часу', titleEn: 'Legend of Time', badgeUk: '60 МІСІЙ', badgeEn: '60 MISSIONS' }
  ] as const
).map((item, idx) => {
  const n = item.count;
  return {
    id: `mis-${n}`,
    category: 'missions',
    requirement: n,
    rankLabel: toRoman(idx),
    rewardTime: item.reward,
    imageUrlUk: `/awards/missions/uk/${n}.jpg`,
    imageUrlEn: `/awards/missions/en/${n}.jpg`,
    badgeTextUk: item.badgeUk,
    badgeTextEn: item.badgeEn,
    titleUk: item.titleUk,
    titleEn: item.titleEn,
    subtitleUk: `Вітаємо! Ви виконали ${n} ${n === 1 ? 'місію' : 'місій'}!`,
    subtitleEn: `Congratulations! You completed ${n} ${n === 1 ? 'mission' : 'missions'}!`
  };
});

const scaleTierRewards = (tiers: CollectibleCardTier[]): CollectibleCardTier[] =>
  tiers.map((t) => ({
    ...t,
    rewardTime: Math.max(25, Math.round(t.rewardTime / 50) * 5)
  }));

export const ALL_COLLECTIBLE_TIERS_BY_CATEGORY: Record<CollectibleCategory, CollectibleCardTier[]> = {
  streams: scaleTierRewards(STREAM_COLLECTIBLE_TIERS),
  days: scaleTierRewards(DAYS_COLLECTIBLE_TIERS),
  audio: scaleTierRewards(AUDIO_COLLECTIBLE_TIERS),
  templates: scaleTierRewards(TEMPLATE_COLLECTIBLE_TIERS),
  ideas: scaleTierRewards(IDEAS_COLLECTIBLE_TIERS),
  media: scaleTierRewards(MEDIA_COLLECTIBLE_TIERS),
  missions: scaleTierRewards(MISSION_COLLECTIBLE_TIERS)
};

export function findCollectibleTierById(cardId: string): CollectibleCardTier | null {
  for (const list of Object.values(ALL_COLLECTIBLE_TIERS_BY_CATEGORY)) {
    const found = list.find((t) => t.id === cardId);
    if (found) return found;
  }
  return null;
}

const AWARD_ASSET_MODULES = import.meta.glob<string>('./assets/awards/**/*.jpg', {
  eager: true,
  import: 'default'
});

function resolveAwardAsset(path: string): string {
  const normalized = `./assets${path.startsWith('/') ? path : `/${path}`}`;
  return AWARD_ASSET_MODULES[normalized] || path;
}

export function getCollectibleImageUrl(tier: CollectibleCardTier, lang: AppLanguage): string {
  const raw = lang === 'uk' ? tier.imageUrlUk : tier.imageUrlEn;
  return resolveAwardAsset(raw);
}

export function getCollectibleBadge(tier: CollectibleCardTier, lang: AppLanguage): string {
  return lang === 'uk' ? tier.badgeTextUk : tier.badgeTextEn;
}

export function getCollectibleTitle(tier: CollectibleCardTier, lang: AppLanguage): string {
  return tr(lang, tier.titleUk, tier.titleEn);
}

export function getCollectibleSubtitle(tier: CollectibleCardTier, lang: AppLanguage): string {
  return tr(lang, tier.subtitleUk, tier.subtitleEn);
}

export function getHighestClaimedRequirement(
  category: CollectibleCategory,
  claimedIds: string[]
): number {
  let maxReq = 0;
  for (const tier of ALL_COLLECTIBLE_TIERS_BY_CATEGORY[category]) {
    if (claimedIds.includes(tier.id) && tier.requirement > maxReq) {
      maxReq = tier.requirement;
    }
  }
  return maxReq;
}

const LEGACY_AWARD_REWARDS: Record<string, number> = {
  'mis-1': 350,
  'mis-5': 750,
  'mis-15': 1300,
  'mis-30': 2200,
  'mis-60': 4000,
  'snw-10': 2500
};

export function getAwardRewardTimeById(awardId: string): number {
  const tier = findCollectibleTierById(awardId);
  if (tier) return tier.rewardTime;
  return LEGACY_AWARD_REWARDS[awardId] || 0;
}

export function getTotalClaimedTime(claimedIds: string[]): number {
  return claimedIds.reduce((sum, id) => sum + getAwardRewardTimeById(id), 0);
}

export interface AwardProgressInput {
  notes: Array<{
    audios?: unknown[];
    audioBlobUrl?: string;
    audioDuration?: string;
    images?: unknown[];
    isCompleted?: boolean;
  }>;
  streamsCount: number;
  scheduleBlocks: Array<{ isCompleted?: boolean }>;
  capsulesCount: number;
  claimedAwardIds: string[];
  visitedDaysCount: number;
  peakStreamsCount?: number;
  peakAudioCount?: number;
  peakTemplatesCount?: number;
  peakIdeasCount?: number;
  peakMediaCount?: number;
}

export function computeAwardProgressByCategory(
  input: AwardProgressInput
): Record<CollectibleCategory, number> {
  const {
    notes,
    streamsCount,
    scheduleBlocks,
    capsulesCount,
    claimedAwardIds,
    visitedDaysCount,
    peakStreamsCount = 0,
    peakAudioCount = 0,
    peakTemplatesCount = 0,
    peakIdeasCount = 0,
    peakMediaCount = 0
  } = input;

  const voiceNotesCount = notes.reduce((sum, n) => {
    if (n.audios && n.audios.length > 0) return sum + n.audios.length;
    return sum + (n.audioBlobUrl || n.audioDuration ? 1 : 0);
  }, 0);
  const photosCount = notes.reduce((sum, n) => sum + (n.images?.length || 0), 0);
  const completedBlocks = scheduleBlocks.filter((b) => b.isCompleted).length;
  const completedNotes = notes.filter((n) => n.isCompleted).length;

  return {
    streams: Math.max(streamsCount, peakStreamsCount, getHighestClaimedRequirement('streams', claimedAwardIds)),
    days: Math.max(1, visitedDaysCount, getHighestClaimedRequirement('days', claimedAwardIds)),
    audio: Math.max(voiceNotesCount, peakAudioCount, getHighestClaimedRequirement('audio', claimedAwardIds)),
    templates: Math.max(
      peakTemplatesCount,
      scheduleBlocks.length > 0 ? 1 : 0,
      getHighestClaimedRequirement('templates', claimedAwardIds)
    ),
    ideas: Math.max(notes.length, peakIdeasCount, getHighestClaimedRequirement('ideas', claimedAwardIds)),
    media: Math.max(photosCount, peakMediaCount, getHighestClaimedRequirement('media', claimedAwardIds)),
    missions: Math.max(
      completedBlocks + completedNotes + capsulesCount,
      getHighestClaimedRequirement('missions', claimedAwardIds)
    )
  };
}

export interface ClaimableAwardsSummary {
  ids: string[];
  count: number;
  totalTime: number;
}

export function getClaimableAwardsSummary(input: AwardProgressInput): ClaimableAwardsSummary {
  const progress = computeAwardProgressByCategory(input);
  const ids: string[] = [];
  let totalTime = 0;
  for (const cat of Object.keys(ALL_COLLECTIBLE_TIERS_BY_CATEGORY) as CollectibleCategory[]) {
    const val = progress[cat] || 0;
    for (const tier of ALL_COLLECTIBLE_TIERS_BY_CATEGORY[cat]) {
      if (val >= tier.requirement && !input.claimedAwardIds.includes(tier.id)) {
        ids.push(tier.id);
        totalTime += tier.rewardTime;
      }
    }
  }
  return {
    ids,
    count: ids.length,
    totalTime
  };
}

export function computeClaimableAwardsCount(input: AwardProgressInput): number {
  return getClaimableAwardsSummary(input).count;
}
