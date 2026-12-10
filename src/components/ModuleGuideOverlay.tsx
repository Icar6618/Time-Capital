import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getAppLanguage } from '../utils/appLanguage';
import { getMascotSrc, type MascotKey } from '../utils/mascot';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

export type GuideModuleId =
  | 'schedule'
  | 'missions'
  | 'notes'
  | 'finance'
  | 'timers'
  | 'recipes'
  | 'cook-vs-buy'
  | 'travel-gear'
  | 'time-capsule'
  | 'calculators'
  | 'first-task';

interface GuideStep {
  titleUk: string;
  titleEn: string;
  hintUk: string;
  hintEn: string;
  matchPattern: RegExp | 'any';
}

interface GuideDef {
  mascot: MascotKey;
  titleUk: string;
  titleEn: string;
  rewardTime: number;
  steps: GuideStep[];
}

const MODULE_GUIDES: Record<GuideModuleId, GuideDef> = {
  timers: {
    mascot: 'at_100',
    titleUk: 'Таймери та Секундомір',
    titleEn: 'Timers & Stopwatch',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Відкрий «Побут і кухня»',
        titleEn: '1. Open "Home & Kitchen"',
        hintUk: 'Натисни на підсвічену вкладку «Побут і кухня» зверху.',
        hintEn: 'Tap the highlighted "Home & Kitchen" tab at the top.',
        matchPattern: /побут і кухня|home & kitchen|生活・キッチン/i
      },
      {
        titleUk: '2. Перейди у «Мої пресети»',
        titleEn: '2. Open "My Presets"',
        hintUk: 'Натисни на підсвічену вкладку «Мої пресети» зверху.',
        hintEn: 'Tap the highlighted "My Presets" tab at the top.',
        matchPattern: /мої пресети|my presets|マイプリセット/i
      },
      {
        titleUk: '3. Повернись у «Фокус і робота»',
        titleEn: '3. Return to "Focus & Work"',
        hintUk: 'Натисни на підсвічену вкладку «Фокус і робота».',
        hintEn: 'Tap the highlighted "Focus & Work" tab.',
        matchPattern: /фокус і робота|focus & work|集中・仕事/i
      },
      {
        titleUk: '4. Запусти таймер',
        titleEn: '4. Start the timer',
        hintUk: 'Натисни на підсвічену кнопку «Старт».',
        hintEn: 'Tap the highlighted "Start" button.',
        matchPattern: /старт|start|スタート/i
      },
      {
        titleUk: '5. Постав на паузу',
        titleEn: '5. Pause the timer',
        hintUk: 'Натисни на підсвічену кнопку «Пауза».',
        hintEn: 'Tap the highlighted "Pause" button.',
        matchPattern: /пауза|pause|一時停止/i
      },
      {
        titleUk: '6. Скинь відлік',
        titleEn: '6. Reset the timer',
        hintUk: 'Натисни на підсвічену кнопку «Скинути».',
        hintEn: 'Tap the highlighted "Reset" button.',
        matchPattern: /скинути|reset|リセット/i
      },
      {
        titleUk: '7. Перемкни на Секундомір',
        titleEn: '7. Switch to Stopwatch',
        hintUk: 'Натисни на підсвічену кнопку «Секундомір».',
        hintEn: 'Tap the highlighted "Stopwatch" button.',
        matchPattern: /секундомір|stopwatch|ストップウォッチ/i
      },
      {
        titleUk: '8. Створи власний пресет',
        titleEn: '8. Create a custom preset',
        hintUk: 'Натисни на підсвічену кнопку «+» у правому верхньому куті.',
        hintEn: 'Tap the highlighted "+" button in the top-right corner.',
        matchPattern: /створити власний пресет|create.*preset|カスタムプリセット/i
      }
    ]
  },
  schedule: {
    mascot: 'time_to_act',
    titleUk: 'Розклад і Календар',
    titleEn: 'Schedule & Calendar',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Відкрий огляд Місяця',
        titleEn: '1. Open Month overview',
        hintUk: 'Натисни на підсвічену вкладку «Місяць» зверху.',
        hintEn: 'Tap the highlighted "Month" tab at the top.',
        matchPattern: /місяць|month|月/i
      },
      {
        titleUk: '2. Перейди у режим «Тиждень»',
        titleEn: '2. Switch to "Week" view',
        hintUk: 'Натисни на підсвічену вкладку «Тиждень», щоб побачити план на 7 днів.',
        hintEn: 'Tap the highlighted "Week" tab to see your 7-day plan.',
        matchPattern: /тиждень|week|週/i
      },
      {
        titleUk: '3. Перегорни тиждень вперед',
        titleEn: '3. Jump to next week',
        hintUk: 'Натисни на підсвічену стрілку «Наступний тиждень».',
        hintEn: 'Tap the highlighted "Next week" arrow.',
        matchPattern: /наступний тиждень|наступний місяць|next week|next month|次の週|次の月/i
      },
      {
        titleUk: '4. Додай нове завдання',
        titleEn: '4. Add a new task',
        hintUk: 'Натисни на підсвічену кнопку «+ Додати завдання» знизу.',
        hintEn: 'Tap the highlighted "+ Add task" button below.',
        matchPattern: /додати завдання|add task|タスクを追加/i
      }
    ]
  },
  missions: {
    mascot: 'workout',
    titleUk: 'Життєві виклики',
    titleEn: 'Life Challenges',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Перейди у Список викликів',
        titleEn: '1. Open the Challenges List',
        hintUk: 'Натисни на підсвічену вкладку «Список» зверху.',
        hintEn: 'Tap the highlighted "List" tab at the top.',
        matchPattern: /список|list|リスト/i
      },
      {
        titleUk: '2. Відфільтруй за складністю',
        titleEn: '2. Filter by difficulty',
        hintUk: 'Натисни на підсвічений фільтр складності («Базовий» або «Середній»).',
        hintEn: 'Tap the highlighted difficulty filter.',
        matchPattern: /базов|середн|складн|beginner|intermediate|hardcore|初級|中級|上級/i
      },
      {
        titleUk: '3. Перевір статус «В процесі»',
        titleEn: '3. Check "In Progress" status',
        hintUk: 'Натисни на підсвічену кнопку «В процесі», щоб бачити активні місії.',
        hintEn: 'Tap the highlighted "In Progress" filter.',
        matchPattern: /в процесі|in progress|進行中/i
      },
      {
        titleUk: '4. Скинь фільтр на «Всі»',
        titleEn: '4. Reset filter to "All"',
        hintUk: 'Натисни на підсвічену кнопку «Всі», щоб показати всі виклики.',
        hintEn: 'Tap the highlighted "All" button.',
        matchPattern: /(^|\s)всі(\s|$)|(^|\s)all(\s|$)|すべて|それらすべて/i
      },
      {
        titleUk: '5. Переглянь усі 1200 викликів',
        titleEn: '5. View all 1,200 quests',
        hintUk: 'Натисни на підсвічену вкладку «Усі (1200)» або «Доступні».',
        hintEn: 'Tap the highlighted "All (1200)" or "Available" tab.',
        matchPattern: /усі \(1200\)|доступні|all \(1200\)|available|すべて \(1200\)|挑戦可能/i
      },
      {
        titleUk: '6. Запусти рулетку викликів',
        titleEn: '6. Launch the challenge drum',
        hintUk: 'Натисни на підсвічену кнопку «Випадковий» для 6-секундного барабана!',
        hintEn: 'Tap the highlighted "Random" button for the 6-second drum!',
        matchPattern: /випадков|random|ランダム/i
      }
    ]
  },
  notes: {
    mascot: 'reading',
    titleUk: 'Нотатки та Швидкі задачі',
    titleEn: 'Notes & Quick Tasks',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Фільтр по папках',
        titleEn: '1. Filter by folder',
        hintUk: 'Натисни на підсвічену папку «💼 Бізнес ідеї», щоб переглядати нотатки конкретної теми.',
        hintEn: 'Tap the highlighted "💼 Business Ideas" folder to filter notes by topic.',
        matchPattern: /бізнес ідеї|business ideas|ビジネスアイデア/i
      },
      {
        titleUk: '2. Показати всі нотатки',
        titleEn: '2. Show all notes',
        hintUk: 'Натисни на підсвічену кнопку «Усі», щоб знову бачити всі нотатки разом.',
        hintEn: 'Tap the highlighted "All" pill to view all notes together.',
        matchPattern: /^усі$|^all$|^すべて$|^それらすべて$/i
      },
      {
        titleUk: '3. Перейди у Швидкі задачі',
        titleEn: '3. Switch to Quick Tasks',
        hintUk: 'Натисни на підсвічену вкладку «✅ Швидкі задачі» зверху.',
        hintEn: 'Tap the highlighted "✅ Quick Tasks" tab at the top.',
        matchPattern: /швидкі задачі|quick tasks|クイックタスク/i
      },
      {
        titleUk: '4. Закріплення на Головній',
        titleEn: '4. Pin to Home screen',
        hintUk: 'Натисни на підсвічену кнопку «📌 На головну», щоб вивести швидкі задачі на Головний екран.',
        hintEn: 'Tap the highlighted "📌 Pin to Home" button to show quick tasks on Home.',
        matchPattern: /на головну|на головній|на головний екран|home screen|ホームに固定|ホーム画面/i
      },
      {
        titleUk: '5. Кнопка швидкого додавання',
        titleEn: '5. Quick create button',
        hintUk: 'Натисни на підсвічену фіолетову кнопку «+» знизу праворуч, щоб створити задачу.',
        hintEn: 'Tap the highlighted purple "+" button at the bottom right.',
        matchPattern: /створити|create|作成/i
      },
      {
        titleUk: '6. Повернись у Нотатки',
        titleEn: '6. Switch back to Notes',
        hintUk: 'Натисни на підсвічену вкладку «📝 Нотатки» зверху.',
        hintEn: 'Tap the highlighted "📝 Notes" tab at the top.',
        matchPattern: /нотатки|notes|メモ/i
      },
      {
        titleUk: '7. Відкрий Папки нотаток',
        titleEn: '7. Open Note Folders',
        hintUk: 'Натисни на підсвічену іконку папок у правому верхньому куті.',
        hintEn: 'Tap the highlighted folders icon in the top-right corner.',
        matchPattern: /папки нотаток|folders|フォルダ/i
      },
      {
        titleUk: '8. Організація по папках',
        titleEn: '8. Organize into folders',
        hintUk: 'Натисни на підсвічене поле «Назва нової папки...» або папку, щоб завершити інструктаж!',
        hintEn: 'Tap the highlighted "New folder name..." input or folder to finish!',
        matchPattern: /назва нової папки|приховані нотатки|new folder|新しいフォルダ/i
      }
    ]
  },
  finance: {
    mascot: 'investing',
    titleUk: 'Фінансовий потік',
    titleEn: 'Financial Flow',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Перемкни валюту на UAH',
        titleEn: '1. Switch currency to UAH',
        hintUk: 'Натисни на підсвічену кнопку «UAH» зверху — усі суми перерахуються миттєво.',
        hintEn: 'Tap the highlighted "UAH" pill at the top for instant conversion.',
        matchPattern: /^uah$/i
      },
      {
        titleUk: '2. Спробуй валюту EUR',
        titleEn: '2. Try EUR currency',
        hintUk: 'Натисни на підсвічену кнопку «EUR».',
        hintEn: 'Tap the highlighted "EUR" pill.',
        matchPattern: /^eur$/i
      },
      {
        titleUk: '3. Поверни базову валюту USD',
        titleEn: '3. Return to USD',
        hintUk: 'Натисни на підсвічену кнопку «USD».',
        hintEn: 'Tap the highlighted "USD" pill.',
        matchPattern: /^usd$/i
      },
      {
        titleUk: '4. Відфільтруй Активні потоки',
        titleEn: '4. Filter Active streams',
        hintUk: 'Натисни на підсвічену вкладку «Активні» у блоці потоків.',
        hintEn: 'Tap the highlighted "Active" filter tab.',
        matchPattern: /активні|active|稼働中/i
      },
      {
        titleUk: '5. Покажи всі потоки',
        titleEn: '5. Show all streams',
        hintUk: 'Натисни на підсвічену вкладку «Всі».',
        hintEn: 'Tap the highlighted "All" filter tab.',
        matchPattern: /(^|\s)всі(\s|$)|(^|\s)all(\s|$)|すべて|それらすべて/i
      },
      {
        titleUk: '6. Відкрий створення потоку',
        titleEn: '6. Open Create Stream',
        hintUk: 'Натисни на підсвічену кнопку «+ Додати» або «Новий потік».',
        hintEn: 'Tap the highlighted "+ Add" button.',
        matchPattern: /додати|новий потік|\+|add|追加/i
      },
      {
        titleUk: '7. Спробуй тип «Витрата / Дохід»',
        titleEn: '7. Toggle Expense / Income',
        hintUk: 'Натисни на підсвічену кнопку типу потоку всередині форми.',
        hintEn: 'Tap the highlighted stream type button.',
        matchPattern: /витрат|burn|дохід|income|支出|収入/i
      },
      {
        titleUk: '8. Обери статус потоку',
        titleEn: '8. Pick stream status',
        hintUk: 'Натисни на підсвічену кнопку статусу («Активний» або «У розробці»).',
        hintEn: 'Tap the highlighted status button.',
        matchPattern: /активний|у розробці|в процесі|active|dev|稼働中|準備中/i
      }
    ]
  },
  recipes: {
    mascot: 'coffee',
    titleUk: 'Книга Рецептів',
    titleEn: 'Recipe Vault',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Пошук серед 135 страв',
        titleEn: '1. Search 135 dishes',
        hintUk: 'Натисни на підсвічене поле пошуку рецепту.',
        hintEn: 'Tap the highlighted recipe search input.',
        matchPattern: /пошук рецепту|search recipe/i
      },
      {
        titleUk: '2. Відкрий вкладку «Мої»',
        titleEn: '2. Open "My Recipes" tab',
        hintUk: 'Натисни на підсвічену вкладку «👨‍🍳 Мої».',
        hintEn: 'Tap the highlighted "My Recipes" tab.',
        matchPattern: /мої \(|my \(/i
      },
      {
        titleUk: '3. Додай власний рецепт',
        titleEn: '3. Add your own recipe',
        hintUk: 'Натисни на підсвічену кнопку «Додати свій рецепт».',
        hintEn: 'Tap the highlighted "Add your recipe" button.',
        matchPattern: /додати свій рецепт|add.*recipe/i
      },
      {
        titleUk: '4. Вкажи назву страви',
        titleEn: '4. Enter dish name',
        hintUk: 'Натисни на підсвічене поле «Назва страви...».',
        hintEn: 'Tap the highlighted "Dish name..." field.',
        matchPattern: /назва страви|dish name/i
      },
      {
        titleUk: '5. Додай інгредієнт',
        titleEn: '5. Add an ingredient',
        hintUk: 'Натисни на підсвічену кнопку «+ Додати інгредієнт».',
        hintEn: 'Tap the highlighted "+ Add ingredient" button.',
        matchPattern: /додати інгредієнт|add ingredient/i
      },
      {
        titleUk: '6. Поле кроків приготування',
        titleEn: '6. Cooking steps field',
        hintUk: 'Натисни на підсвічене поле інструкції приготування.',
        hintEn: 'Tap the highlighted cooking steps text area.',
        matchPattern: /змішати інгредієнти|mix ingredients|назва \(напр/i
      }
    ]
  },
  'cook-vs-buy': {
    mascot: 'no_panic',
    titleUk: 'Готувати vs Купити',
    titleEn: 'Cook vs Buy',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Назва страви',
        titleEn: '1. Dish name',
        hintUk: 'Натисни на підсвічене поле «Назва страви або продукту...».',
        hintEn: 'Tap the highlighted dish name input.',
        matchPattern: /назва страви або продукту|dish name/i
      },
      {
        titleUk: '2. Розкрий блок рецепту',
        titleEn: '2. Expand recipe notes',
        hintUk: 'Натисни на підсвічену кнопку «Покроковий рецепт та нотатки».',
        hintEn: 'Tap the highlighted "Step-by-step recipe & notes" toggle.',
        matchPattern: /покроковий рецепт|step-by-step recipe/i
      },
      {
        titleUk: '3. Поле рецепту та порад',
        titleEn: '3. Recipe & tips field',
        hintUk: 'Натисни на підсвічене текстове поле для кроків і нотаток.',
        hintEn: 'Tap the highlighted recipe notes text area.',
        matchPattern: /крок 1:|step 1:/i
      },
      {
        titleUk: '4. Назва інгредієнта',
        titleEn: '4. Ingredient name',
        hintUk: 'Натисни на підсвічене поле «Інгредієнт».',
        hintEn: 'Tap the highlighted "Ingredient" field.',
        matchPattern: /інгредієнт|ingredient/i
      },
      {
        titleUk: '5. Ціна інгредієнта',
        titleEn: '5. Ingredient price',
        hintUk: 'Натисни на підсвічене поле «Ціна».',
        hintEn: 'Tap the highlighted "Price" field.',
        matchPattern: /ціна|price/i
      },
      {
        titleUk: '6. Додай новий інгредієнт',
        titleEn: '6. Add another ingredient',
        hintUk: 'Натисни на підсвічену кнопку «+ Додати інгредієнт».',
        hintEn: 'Tap the highlighted "+ Add ingredient" button.',
        matchPattern: /додати інгредієнт|add ingredient/i
      },
      {
        titleUk: '7. Порівняння з магазином',
        titleEn: '7. Store comparison',
        hintUk: 'Натисни на підсвічене поле «Магазин 1 (напр. АТБ / Сільпо)».',
        hintEn: 'Tap the highlighted store name field.',
        matchPattern: /магазин 1|store 1/i
      },
      {
        titleUk: '8. Додай ще один магазин',
        titleEn: '8. Add another store',
        hintUk: 'Натисни на підсвічену кнопку «+ Додати магазин / купований продукт».',
        hintEn: 'Tap the highlighted "+ Add store" button.',
        matchPattern: /додати магазин|add store/i
      },
      {
        titleUk: '9. Збережи розрахунок',
        titleEn: '9. Save calculation',
        hintUk: 'Натисни на підсвічену кнопку «💾 Зберегти розрахунок» (+20 XP).',
        hintEn: 'Tap the highlighted "Save calculation" button (+20 XP).',
        matchPattern: /зберегти розрахунок|оновити страву|save calculation/i
      }
    ]
  },
  'travel-gear': {
    mascot: 'all_under_control',
    titleUk: 'Мій Багаж',
    titleEn: 'Travel Gear',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Перевір неспаковане',
        titleEn: '1. Check unpacked items',
        hintUk: 'Натисни на підсвічену вкладку «✅ Неспак.» зверху.',
        hintEn: 'Tap the highlighted "✅ Unpacked" tab at the top.',
        matchPattern: /неспак|unpacked/i
      },
      {
        titleUk: '2. Відкрий Базу речей',
        titleEn: '2. Open Gear Inventory',
        hintUk: 'Натисни на підсвічену вкладку «📦 База» — тут усі твої речі.',
        hintEn: 'Tap the highlighted "📦 Inventory" tab for all your gear.',
        matchPattern: /база \(|inventory \(/i
      },
      {
        titleUk: '3. Повернись у режим «Збір»',
        titleEn: '3. Return to Packing mode',
        hintUk: 'Натисни на підсвічену вкладку «🧳 Збір».',
        hintEn: 'Tap the highlighted "🧳 Packing" tab.',
        matchPattern: /збір|packing/i
      },
      {
        titleUk: '4. Швидкий пошук речі',
        titleEn: '4. Quick gear search',
        hintUk: 'Натисни на підсвічене поле «🔍 Пошук речі або нотатки...».',
        hintEn: 'Tap the highlighted search input.',
        matchPattern: /пошук речі|search gear/i
      },
      {
        titleUk: '5. Скопіюй чекліст',
        titleEn: '5. Copy checklist',
        hintUk: 'Натисни на підсвічену кнопку «📋 Копіювати», щоб поділитись списком.',
        hintEn: 'Tap the highlighted "📋 Copy List" button.',
        matchPattern: /копіювати|copy list/i
      },
      {
        titleUk: '6. Додай нову річ у базу',
        titleEn: '6. Add a new item',
        hintUk: 'Натисни на підсвічену кнопку «Додати річ» або «+».',
        hintEn: 'Tap the highlighted "Add item" or "+" button.',
        matchPattern: /додати річ|\+|add item/i
      }
    ]
  },
  'time-capsule': {
    mascot: 'never_give_up',
    titleUk: 'Капсула часу',
    titleEn: 'Time Capsule',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Перейди до створення капсули',
        titleEn: '1. Open Create Capsule',
        hintUk: 'Натисни на підсвічену вкладку «+ Створити нову» зверху.',
        hintEn: 'Tap the highlighted "+ Create new" tab at the top.',
        matchPattern: /створити нову|запечатати першу|create new|新規作成/i
      },
      {
        titleUk: '2. Обери горизонт відкриття',
        titleEn: '2. Pick unlock horizon',
        hintUk: 'Натисни на підсвічений сценарій («1 рік» або «6 місяців»).',
        hintEn: 'Tap the highlighted horizon ("1 year" or "6 months").',
        matchPattern: /1 рік|6 місяців|3 місяці|1 year|6 months|1年|6ヶ月|3ヶ月|スプリント|エクエーター/i
      },
      {
        titleUk: '3. Зафіксуй свій настрій',
        titleEn: '3. Record your mood',
        hintUk: 'Натисни на підсвічене поле «+ Своє слово або настрій...».',
        hintEn: 'Tap the highlighted mood/keyword input.',
        matchPattern: /своє слово або настрій|mood|気分/i
      },
      {
        titleUk: '4. Введи заголовок послання',
        titleEn: '4. Enter message title',
        hintUk: 'Натисни на підсвічене поле «Заголовок послання...».',
        hintEn: 'Tap the highlighted message title input.',
        matchPattern: /заголовок послання|message title|メッセージのタイトル/i
      },
      {
        titleUk: '5. Напиши лист майбутньому собі',
        titleEn: '5. Write to future you',
        hintUk: 'Натисни на підсвічене поле «Привіт, майбутній я!...».',
        hintEn: 'Tap the highlighted letter text area.',
        matchPattern: /привіт, майбутній я|dear future|未来の自分へ/i
      }
    ]
  },
  calculators: {
    mascot: 'top',
    titleUk: 'Стартап-калькулятори',
    titleEn: 'Startup Calculators',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Обери блок метрик',
        titleEn: '1. Pick a metric category',
        hintUk: 'Натисни на підсвічену категорію зверху (напр. «1. Виживання» або «2. Юніт»).',
        hintEn: 'Tap the highlighted category pill at the top.',
        matchPattern: /1\.|2\.|виживан|юніт|survival|unit/i
      },
      {
        titleUk: '2. Поверни список «Усі»',
        titleEn: '2. Return to "All"',
        hintUk: 'Натисни на підсвічену вкладку «Усі».',
        hintEn: 'Tap the highlighted "All" tab.',
        matchPattern: /(^|\s)усі(\s|$)|(^|\s)all(\s|$)/i
      },
      {
        titleUk: '3. Відкрий калькулятор Burn Rate',
        titleEn: '3. Open Burn Rate calculator',
        hintUk: 'Натисни на підсвічену картку «Чистий Burn Rate».',
        hintEn: 'Tap the highlighted "Net Burn Rate" card.',
        matchPattern: /Burn Rate|Runway|Default Alive/i
      },
      {
        titleUk: '4. Відкрий редактор Формули',
        titleEn: '4. Open Formula editor',
        hintUk: 'Натисни на підсвічену кнопку «✏️ Формула».',
        hintEn: 'Tap the highlighted "✏️ Formula" button.',
        matchPattern: /формула|formula/i
      },
      {
        titleUk: '5. Налаштуй Свої норми',
        titleEn: '5. Open Custom Norms',
        hintUk: 'Натисни на підсвічену кнопку «🎯 Свої норми».',
        hintEn: 'Tap the highlighted "🎯 Custom Norms" button.',
        matchPattern: /свої норми|norms/i
      },
      {
        titleUk: '6. Відкрий збереження Пресету',
        titleEn: '6. Open Save Preset',
        hintUk: 'Натисни на підсвічену кнопку «💾 Пресет».',
        hintEn: 'Tap the highlighted "💾 Preset" button.',
        matchPattern: /пресет|preset/i
      },
      {
        titleUk: '7. Збережи пресет',
        titleEn: '7. Save the preset',
        hintUk: 'Натисни на підсвічену кнопку «Зберегти».',
        hintEn: 'Tap the highlighted "Save" button.',
        matchPattern: /зберегти|save/i
      },
      {
        titleUk: '8. Перевір миттєвий перерахунок',
        titleEn: '8. Test live calculation',
        hintUk: 'Натисни на підсвічене поле параметрів — результат оновлюється на льоту.',
        hintEn: 'Tap the highlighted input field for instant recalculation.',
        matchPattern: 'any'
      }
    ]
  },
  'first-task': {
    mascot: 'time_to_act',
    titleUk: 'Перше завдання',
    titleEn: 'First Task',
    rewardTime: 25,
    steps: [
      {
        titleUk: '1. Обери аватарку завдання',
        titleEn: '1. Pick a task icon',
        hintUk: 'Натисни на підсвічений емодзі-значок, щоб задати візуальний стиль для справи.',
        hintEn: 'Tap the highlighted emoji icon to style your task.',
        matchPattern: /💼|💻|📖|🏋|⚡|☕|🌙|🎨|🚀|🎯/i
      },
      {
        titleUk: '2. Введи назву завдання',
        titleEn: '2. Enter task title',
        hintUk: 'Натисни на підсвічене поле «Робота над завданням» і вкажи свою першу справу.',
        hintEn: 'Tap the highlighted task title field.',
        matchPattern: /робота над завданням|タスクに取り組む|タスク名|work on/i
      },
      {
        titleUk: '3. Додай короткий опис',
        titleEn: '3. Add short details',
        hintUk: 'Натисни на підсвічене поле опису — сюди можна додавати деталі або чекліст.',
        hintEn: 'Tap the highlighted description field.',
        matchPattern: /деталі, підзадачі|чекліст|詳細|チェックリスト/i
      },
      {
        titleUk: '4. Створи завдання!',
        titleEn: '4. Create the task!',
        hintUk: 'Натисни на підсвічену кнопку «СТВОРИТИ ЗАВДАННЯ» знизу, щоб зберегти його у розклад.',
        hintEn: 'Tap the highlighted "CREATE TASK" button below.',
        matchPattern: /створити завдання|create task|タスクを作成/i
      }
    ]
  }
};

const SEEN_GUIDES_KEY = 'tc3_module_guides_interactive_v2';

function readSeenGuides(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(SEEN_GUIDES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function markGuideSeen(moduleId: GuideModuleId): void {
  const seen = readSeenGuides();
  seen[moduleId] = true;
  try {
    localStorage.setItem(SEEN_GUIDES_KEY, JSON.stringify(seen));
  } catch {
    // ignore
  }
}

function isBackOrCloseButton(el: HTMLElement): boolean {
  const label = `${el.textContent || ''} ${el.getAttribute('aria-label') || ''}`.trim();
  return /^(назад|закрити|back|close|✕|×|<|пошук|search)$/i.test(label);
}

function isElementTrulyVisible(el: HTMLElement, allowOffscreenY = false): boolean {
  const rect = el.getBoundingClientRect();
  if (rect.width < 16 || rect.height < 16) return false;
  if (rect.right <= 0 || rect.left >= window.innerWidth) return false;
  if (!allowOffscreenY && (rect.bottom <= 0 || rect.top >= window.innerHeight)) return false;

  let node: HTMLElement | null = el;
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.pointerEvents === 'none' ||
      parseFloat(style.opacity) < 0.15
    ) {
      return false;
    }
    node = node.parentElement;
  }
  return true;
}

function getActiveSearchRoot(moduleId: GuideModuleId): ParentNode {
  const isModalModule = moduleId !== 'schedule' && moduleId !== 'missions';
  if (isModalModule) {
    // Find the topmost visible fixed full-screen modal (excluding our own guide overlay)
    const fixedOverlays = Array.from(document.querySelectorAll<HTMLElement>('div.fixed')).filter(
      (el) => {
        if (el.closest('[data-tc-guide-overlay="true"]')) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 260 || r.height < 300) return false;
        const st = window.getComputedStyle(el);
        return st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity) > 0.5;
      }
    );
    if (fixedOverlays.length > 0) {
      return fixedOverlays[fixedOverlays.length - 1];
    }
  }
  return document;
}

function findStepTarget(moduleId: GuideModuleId, pattern: RegExp | 'any'): HTMLElement | null {
  const root = getActiveSearchRoot(moduleId);
  const candidates = Array.from(
    root.querySelectorAll<HTMLElement>('button, input, textarea, [role="button"]')
  ).filter((el) => {
    if (el.closest('[data-tc-guide-overlay="true"]')) return false;
    if ((el as HTMLButtonElement).disabled) return false;
    if (isBackOrCloseButton(el)) return false;
    return isElementTrulyVisible(el, pattern !== 'any');
  });

  if (pattern !== 'any') {
    const matched = candidates.find((el) => {
      const rawText = `${el.textContent || ''} ${el.getAttribute('aria-label') || ''} ${el.getAttribute('placeholder') || ''}`;
      const cleanText = rawText.replace(/\s+/g, ' ').trim();
      return pattern.test(cleanText);
    });
    // NEVER fall back to a random wrong button when a specific pattern is required!
    return matched ?? null;
  }

  // Fallback: prefer a substantial visible button/input in the main viewport
  const inViewport = candidates.find((el) => {
    const r = el.getBoundingClientRect();
    return r.top >= 70 && r.bottom <= window.innerHeight - 150 && r.width >= 44 && r.height >= 26;
  });
  return inViewport ?? candidates[0] ?? null;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface ModuleGuideOverlayProps {
  activeModule: GuideModuleId | null;
  onClaimReward: (amount: number) => void;
  onDismiss?: () => void;
  forceShow?: boolean;
}

export function ModuleGuideOverlay({
  activeModule,
  onClaimReward,
  onDismiss,
  forceShow = false
}: ModuleGuideOverlayProps) {
  const [visibleModule, setVisibleModule] = useState<GuideModuleId | null>(null);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const targetElRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!activeModule) {
      setVisibleModule(null);
      targetElRef.current = null;
      setTargetRect(null);
      return;
    }
    const seen = readSeenGuides();
    if (forceShow || !seen[activeModule]) {
      setVisibleModule(activeModule);
      setStepIdx(0);
    } else {
      setVisibleModule(null);
    }
  }, [activeModule, forceShow]);

  const guide = visibleModule ? MODULE_GUIDES[visibleModule] : null;
  const totalSteps = guide ? guide.steps.length : 3;
  const isUk = getAppLanguage() === 'uk';
  const isCompleted = stepIdx >= totalSteps;

  // Locate and track the spotlight target element for the current step
  useEffect(() => {
    if (!visibleModule || !guide || isCompleted) {
      targetElRef.current = null;
      setTargetRect(null);
      return;
    }
    const currentStep = guide.steps[stepIdx];
    if (!currentStep) return;

    const locate = (shouldScroll: boolean) => {
      const el = findStepTarget(visibleModule, currentStep.matchPattern);
      targetElRef.current = el;
      if (!el) {
        setTargetRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (shouldScroll && (r.top < 70 || r.bottom > window.innerHeight - 170)) {
        el.scrollIntoView({ behavior: 'auto', block: 'center' });
      }
      const updated = el.getBoundingClientRect();
      const pad = 6;
      setTargetRect({
        top: Math.max(0, updated.top - pad),
        left: Math.max(0, updated.left - pad),
        width: updated.width + pad * 2,
        height: updated.height + pad * 2
      });
    };

    const initTimer = window.setTimeout(() => locate(true), 240);
    const poll = window.setInterval(() => locate(false), 160);
    const onScrollOrResize = () => locate(false);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(poll);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [visibleModule, guide, stepIdx, isCompleted]);

  // Strict click guard: ONLY the highlighted target or the guide card (Skip / Claim) may be clicked!
  useEffect(() => {
    if (!visibleModule || !guide || isCompleted) return;

    const handleCaptureClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Always allow clicks inside the guide coach card (Skip / Claim)
      if (target.closest('[data-tc-guide-card="true"]')) return;

      const highlighted = targetElRef.current;
      const inHighlightEl = Boolean(
        highlighted && (target === highlighted || highlighted.contains(target))
      );
      const inHighlightRect = Boolean(
        targetRect &&
          e.clientX >= targetRect.left &&
          e.clientX <= targetRect.left + targetRect.width &&
          e.clientY >= targetRect.top &&
          e.clientY <= targetRect.top + targetRect.height
      );

      if (inHighlightEl || inHighlightRect) {
        // If user tapped the 6px spotlight padding just outside the button, trigger the real element!
        if (!inHighlightEl && highlighted) {
          if (highlighted.tagName === 'INPUT' || highlighted.tagName === 'TEXTAREA') {
            highlighted.focus();
          } else {
            highlighted.click();
          }
        }
        // Valid click inside the highlighted spotlight! Let it run and advance step
        playAppSound('success');
        triggerHaptic('light');
        window.setTimeout(() => {
          setStepIdx((prev) => Math.min(totalSteps, prev + 1));
        }, 120);
        return;
      }

      // Block ALL other clicks while the interactive guide is active
      e.preventDefault();
      e.stopPropagation();
      triggerHaptic('light');
    };

    document.addEventListener('click', handleCaptureClick, true);
    return () => document.removeEventListener('click', handleCaptureClick, true);
  }, [visibleModule, guide, stepIdx, isCompleted, targetRect, totalSteps]);

  const handleClose = (claim: boolean) => {
    if (!visibleModule || !guide) return;
    markGuideSeen(visibleModule);
    if (claim) {
      onClaimReward(guide.rewardTime);
      playAppSound('celebrate');
      triggerHaptic('success');
    } else {
      playAppSound('tap');
      onDismiss?.();
    }
    setVisibleModule(null);
  };

  const currentStep = guide && !isCompleted ? guide.steps[stepIdx] : null;

  // Smart positioning: keep the big Mascot card in the largest free area so it NEVER covers targetRect!
  const cardPlacement: 'center' | 'top' | 'bottom' = (() => {
    if (isCompleted || !targetRect) return 'center';
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const spaceAbove = targetRect.top;
    const spaceBelow = vh - (targetRect.top + targetRect.height);
    if (spaceBelow >= 230) return 'bottom';
    if (spaceAbove >= 230) return 'top';
    return spaceAbove > spaceBelow ? 'top' : 'bottom';
  })();

  const wrapperPositionClass =
    cardPlacement === 'center'
      ? 'inset-0 items-center justify-center px-4'
      : cardPlacement === 'top'
        ? 'inset-x-0 top-0 items-start justify-center px-3 pt-[max(env(safe-area-inset-top,0px),52px)]'
        : 'inset-x-0 bottom-0 items-end justify-center px-3 pb-[max(env(safe-area-inset-bottom,0px),26px)]';

  return (
    <AnimatePresence>
      {visibleModule && guide && (
        <>
          {/* 4-Panel Spotlight Dimmer blocking everything EXCEPT the highlighted target */}
          {!isCompleted && targetRect ? (
            <div data-tc-guide-overlay="true" className="pointer-events-none fixed inset-0 z-[205]">
              {/* Top blocker */}
              <div
                style={{ top: 0, left: 0, right: 0, height: targetRect.top }}
                className="pointer-events-auto fixed bg-black/68 backdrop-blur-[1.5px]"
              />
              {/* Bottom blocker */}
              <div
                style={{
                  top: targetRect.top + targetRect.height,
                  left: 0,
                  right: 0,
                  bottom: 0
                }}
                className="pointer-events-auto fixed bg-black/68 backdrop-blur-[1.5px]"
              />
              {/* Left blocker */}
              <div
                style={{
                  top: targetRect.top,
                  left: 0,
                  width: targetRect.left,
                  height: targetRect.height
                }}
                className="pointer-events-auto fixed bg-black/68 backdrop-blur-[1.5px]"
              />
              {/* Right blocker */}
              <div
                style={{
                  top: targetRect.top,
                  left: targetRect.left + targetRect.width,
                  right: 0,
                  height: targetRect.height
                }}
                className="pointer-events-auto fixed bg-black/68 backdrop-blur-[1.5px]"
              />
              {/* Glowing Spotlight Ring around target */}
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                style={{
                  top: targetRect.top,
                  left: targetRect.left,
                  width: targetRect.width,
                  height: targetRect.height
                }}
                className="pointer-events-none fixed rounded-2xl border-2 border-[#c084fc] shadow-[0_0_0_2px_rgba(168,85,247,0.45),0_0_26px_rgba(168,85,247,0.9)]"
              />
            </div>
          ) : (
            /* Full-screen dimmer when completed or waiting for target */
            <div data-tc-guide-overlay="true" className="fixed inset-0 z-[205] bg-black/68 backdrop-blur-[2px]" />
          )}

          {/* Smart-Positioned Large Mascot Liquid Glass Coach Card */}
          <div
            data-tc-guide-overlay="true"
            className={`pointer-events-none fixed z-[210] mx-auto flex max-w-[412px] ${wrapperPositionClass}`}
          >
            <motion.div
              layout
              data-tc-guide-card="true"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="tc-modal-glass pointer-events-auto w-full rounded-[28px] border border-purple-400/50 p-4 shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={getMascotSrc(isCompleted ? 'top' : guide.mascot)}
                  alt="Mascot Guide"
                  className={`${
                    isCompleted ? 'h-24 w-24' : 'h-20 w-20'
                  } shrink-0 rounded-2xl border border-purple-400/45 object-cover shadow-[0_0_24px_rgba(139,92,246,0.5)]`}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 text-[0.64rem] font-black uppercase tracking-wider text-purple-200">
                      {isCompleted
                        ? isUk
                          ? '✅ Гід пройдено!'
                          : '✅ Guide complete!'
                        : isUk
                          ? `Інтерактив • Крок ${stepIdx + 1}/${totalSteps}`
                          : `Interactive • Step ${stepIdx + 1}/${totalSteps}`}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleClose(false)}
                      className="cursor-pointer rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-[0.68rem] font-bold text-white/65 transition-colors hover:text-white"
                    >
                      {isUk ? 'Пропустити' : 'Skip'}
                    </button>
                  </div>

                  {isCompleted ? (
                    <p className="mt-1.5 text-[0.88rem] font-bold leading-snug text-white">
                      {isUk
                        ? `Ти пройшов «${guide.titleUk}» на практиці! Забирай нагороду:`
                        : `You completed "${guide.titleEn}" hands-on! Claim your reward:`}
                    </p>
                  ) : (
                    currentStep && (
                      <>
                        <p className="mt-1.5 text-[0.94rem] font-black leading-tight text-white">
                          {isUk ? currentStep.titleUk : currentStep.titleEn}
                        </p>
                        <p className="mt-1 text-[0.78rem] leading-snug text-white/80">
                          {isUk ? currentStep.hintUk : currentStep.hintEn}
                        </p>
                      </>
                    )
                  )}
                </div>
              </div>

              {isCompleted ? (
                <button
                  type="button"
                  onClick={() => handleClose(true)}
                  className="mt-3.5 w-full cursor-pointer rounded-full border border-purple-300/50 bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] py-3 text-[0.86rem] font-black text-white shadow-[0_6px_22px_rgba(124,58,237,0.5)] transition-transform active:scale-95"
                >
                  {isUk
                    ? `🎁 Забрати +${guide.rewardTime} $TIME`
                    : `🎁 Claim +${guide.rewardTime} $TIME`}
                </button>
              ) : (
                <>
                  <div className="mt-3.5 flex items-center gap-1.5">
                    {guide.steps.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                          i < stepIdx
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                            : i === stepIdx
                              ? 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)]'
                              : 'bg-white/12'
                        }`}
                      />
                    ))}
                  </div>
                  {!targetRect && (
                    <button
                      type="button"
                      onClick={() => {
                        playAppSound('tap');
                        triggerHaptic('light');
                        setStepIdx((prev) => prev + 1);
                      }}
                      className="mt-3 w-full cursor-pointer rounded-full border border-purple-400/40 bg-purple-600/30 py-2 text-[0.78rem] font-extrabold text-purple-100 transition-colors hover:bg-purple-600/45"
                    >
                      {isUk ? 'Далі →' : 'Next →'}
                    </button>
                  )}
                </>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
