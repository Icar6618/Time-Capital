import { useEffect, useState } from 'react';
import {
  APP_LANG_CHANGED_EVENT,
  getAppLanguage,
  type SupportedLangCode
} from '../utils/appLanguage';

export interface AppUiStrings {
  // Bottom Nav
  navHome: string;
  navSchedule: string;
  navAi: string;
  navMissions: string;
  navMore: string;

  // TopBar
  completeProfile: string;

  // Home / DayBalanceCard
  leftFrom24h: string;
  dayPassed: string;
  weekLabel: string;
  yearSuffix: string;
  leftShort: string;
  dailyQuestsTitle: string;
  xpTodaySuffix: string;
  questSchedule: string;
  questXp50: string;
  questQuick3: string;
  caseBtn: string;
  earlyBird: string;
  earlyBirdSub: string;
  nightOwl: string;
  nightOwlSub: string;
  dailyMotivation: string;
  quickTasksTitle: string;
  quickTasksPlaceholder: string;
  openBtn: string;

  // MoreView sections & items
  secTools: string;
  secFinance: string;
  secLifestyle: string;
  moreNotes: string;
  moreNotesSub: string;
  moreCalendar: string;
  moreCalendarSub: string;
  moreTimers: string;
  moreTimersSub: string;
  moreCapsule: string;
  moreCapsuleSub: string;
  moreHistory: string;
  moreHistorySub: string;
  moreFinance: string;
  moreFinanceSub: string;
  moreCalcs: string;
  moreCalcsSub: string;
  moreStore: string;
  moreStoreSub: string;
  moreCookVsBuy: string;
  moreCookVsBuySub: string;
  moreRecipes: string;
  moreRecipesSub: string;

  // Settings
  settingsTitle: string;
  doneBtn: string;
  secAccount: string;
  secSubscription: string;
  secSupport: string;
  setParams: string;
  setProfile: string;
  setBackup: string;
  setLanguage: string;
  setNotifications: string;
  setLinked: string;
  setPrivacy: string;
  setPlan: string;
  setHelp: string;
  setFeedback: string;
  prefSound: string;
  prefVibration: string;
  prefAnimations: string;
  prefMotivation: string;
  prefTeamStreaks: string;
  prefMainHeader: string;
  prefClickSoundHeader: string;
  allowFeatureTitle: string;
  cancelBtn: string;
  allowBtn: string;
}

const UK: AppUiStrings = {
  navHome: 'Головна',
  navSchedule: 'Розклад',
  navAi: 'AI Чат',
  navMissions: 'Виклики',
  navMore: 'Ще',
  completeProfile: 'Заповніть профіль →',
  leftFrom24h: 'З 24 годин у вас залишилось:',
  dayPassed: 'доби минуло',
  weekLabel: 'Тиждень',
  yearSuffix: 'рік',
  leftShort: 'залиш.',
  dailyQuestsTitle: '💼 Щоденні квести та Кейси',
  xpTodaySuffix: 'XP сьогодні',
  questSchedule: 'Виконай 1 завдання у Розкладі',
  questXp50: 'Зароби 50 XP за сьогодні',
  questQuick3: 'Виконай 3 швидкі задачі',
  caseBtn: '💼 Кейс',
  earlyBird: '🌅 Рання пташка',
  earlyBirdSub: 'До 12:00 → 2× XP',
  nightOwl: '🦉 Нічна сова',
  nightOwlSub: 'Після 18:00 → 2× XP',
  dailyMotivation: 'Мотивація дня',
  quickTasksTitle: '☑️ Швидкі задачі',
  quickTasksPlaceholder: '+ Додати швидку задачу...',
  openBtn: 'Відкрити →',
  secTools: 'ІНСТРУМЕНТИ ТА ПРОДУКТИВНІСТЬ',
  secFinance: 'ФІНАНСИ ТА ЕКОНОМІКА',
  secLifestyle: 'ЖИТТЯ ТА ПОБУТ',
  moreNotes: 'Нотатки та Задачі',
  moreNotesSub: 'Швидкі думки, папки, фото та голосові записи',
  moreCalendar: 'Календар життя',
  moreCalendarSub: 'Твоє життя в тижнях та головні події',
  moreTimers: 'Таймери фокусу',
  moreTimersSub: 'Помодоро, глибока робота та сповіщення',
  moreCapsule: 'Капсула часу',
  moreCapsuleSub: 'Послання самому собі в майбутнє',
  moreHistory: 'Історія життя',
  moreHistorySub: 'Сімейний архів фото, відео та голосових спогадів',
  moreFinance: 'Фінансовий потік',
  moreFinanceSub: 'Вартість твоєї години, доходи та витрати',
  moreCalcs: 'Стартап-калькулятори',
  moreCalcsSub: '40 професійних фінансових і бізнес-формул',
  moreStore: 'Магазин $TIME',
  moreStoreSub: 'Рамки профілю, слоти та кастомізація',
  moreCookVsBuy: 'Готувати vs Купити',
  moreCookVsBuySub: 'Оцінка фінансової та часової вигоди домашніх страв',
  moreRecipes: 'Книга Рецептів',
  moreRecipesSub: 'Магазин рецептів за $TIME та особиста кулінарна книга',
  settingsTitle: 'Налаштування',
  doneBtn: 'Готово',
  secAccount: 'Обліковий запис',
  secSubscription: 'Підписка',
  secSupport: 'Підтримка',
  setParams: 'Параметри',
  setProfile: 'Профіль',
  setBackup: 'Синхронізація та бекап',
  setLanguage: 'Мова / Language',
  setNotifications: 'Сповіщення',
  setLinked: "Зв'язані облікові записи",
  setPrivacy: 'Налаштування конфіденційності',
  setPlan: 'Вибрати план',
  setHelp: 'Довідковий центр',
  setFeedback: "Зворотний зв'язок",
  prefSound: 'Звукові ефекти',
  prefVibration: 'Вібрація',
  prefAnimations: 'Анімації',
  prefMotivation: 'Мотиваційні повідомлення',
  prefTeamStreaks: 'Командні відрізки',
  prefMainHeader: 'ОСНОВНІ',
  prefClickSoundHeader: 'ЗВУК КЛІКУ КНОПОК',
  allowFeatureTitle: 'Дозволити функцію?',
  cancelBtn: 'Скасувати',
  allowBtn: 'Дозволити'
};

const EN: AppUiStrings = {
  navHome: 'Home',
  navSchedule: 'Schedule',
  navAi: 'AI Chat',
  navMissions: 'Quests',
  navMore: 'More',
  completeProfile: 'Complete profile →',
  leftFrom24h: 'Out of 24 hours, you have left:',
  dayPassed: 'of day passed',
  weekLabel: 'Week',
  yearSuffix: 'year',
  leftShort: 'left',
  dailyQuestsTitle: '💼 Daily Quests & Cases',
  xpTodaySuffix: 'XP today',
  questSchedule: 'Complete 1 task in Schedule',
  questXp50: 'Earn 50 XP today',
  questQuick3: 'Complete 3 quick tasks',
  caseBtn: '💼 Case',
  earlyBird: '🌅 Early Bird',
  earlyBirdSub: 'Before 12:00 → 2× XP',
  nightOwl: '🦉 Night Owl',
  nightOwlSub: 'After 18:00 → 2× XP',
  dailyMotivation: 'Daily Motivation',
  quickTasksTitle: '☑️ Quick Tasks',
  quickTasksPlaceholder: '+ Add a quick task...',
  openBtn: 'Open →',
  secTools: 'TOOLS & PRODUCTIVITY',
  secFinance: 'FINANCE & ECONOMY',
  secLifestyle: 'LIFESTYLE',
  moreNotes: 'Notes & Tasks',
  moreNotesSub: 'Quick thoughts, folders, photos & voice notes',
  moreCalendar: 'Life Calendar',
  moreCalendarSub: 'Your life in weeks and key milestones',
  moreTimers: 'Focus Timers',
  moreTimersSub: 'Pomodoro, deep work & reminders',
  moreCapsule: 'Time Capsule',
  moreCapsuleSub: 'Messages to your future self',
  moreHistory: 'Life History',
  moreHistorySub: 'Personal archive of photos, videos & voice memories',
  moreFinance: 'Financial Flow',
  moreFinanceSub: 'Your hourly value, income & expenses',
  moreCalcs: 'Startup Calculators',
  moreCalcsSub: '40 pro financial and business formulas',
  moreStore: '$TIME Store',
  moreStoreSub: 'Profile frames, slots & customization',
  moreCookVsBuy: 'Cook vs Buy',
  moreCookVsBuySub: 'Compare time & money value of home-cooked meals',
  moreRecipes: 'Recipe Vault',
  moreRecipesSub: '$TIME recipe store & personal cookbook',
  settingsTitle: 'Settings',
  doneBtn: 'Done',
  secAccount: 'Account',
  secSubscription: 'Subscription',
  secSupport: 'Support',
  setParams: 'Preferences',
  setProfile: 'Profile',
  setBackup: 'Sync & Backup',
  setLanguage: 'Language',
  setNotifications: 'Notifications',
  setLinked: 'Linked Accounts',
  setPrivacy: 'Privacy Settings',
  setPlan: 'Choose Plan',
  setHelp: 'Help Center',
  setFeedback: 'Feedback',
  prefSound: 'Sound Effects',
  prefVibration: 'Vibration',
  prefAnimations: 'Animations',
  prefMotivation: 'Motivational Messages',
  prefTeamStreaks: 'Team Streaks',
  prefMainHeader: 'GENERAL',
  prefClickSoundHeader: 'BUTTON CLICK SOUND',
  allowFeatureTitle: 'Allow feature?',
  cancelBtn: 'Cancel',
  allowBtn: 'Allow'
};

const PL: AppUiStrings = {
  navHome: 'Główna',
  navSchedule: 'Plan',
  navAi: 'AI Czat',
  navMissions: 'Wyzwania',
  navMore: 'Więcej',
  completeProfile: 'Uzupełnij profil →',
  leftFrom24h: 'Z 24 godzin pozostało Ci:',
  dayPassed: 'dnia minęło',
  weekLabel: 'Tydzień',
  yearSuffix: 'rok',
  leftShort: 'zost.',
  dailyQuestsTitle: '💼 Codzienne zadania i Skrzynki',
  xpTodaySuffix: 'XP dzisiaj',
  questSchedule: 'Wykonaj 1 zadanie w Planie',
  questXp50: 'Zdobądź 50 XP dzisiaj',
  questQuick3: 'Wykonaj 3 szybkie zadania',
  caseBtn: '💼 Skrzynka',
  earlyBird: '🌅 Ranny ptaszek',
  earlyBirdSub: 'Do 12:00 → 2× XP',
  nightOwl: '🦉 Nocny marek',
  nightOwlSub: 'Po 18:00 → 2× XP',
  dailyMotivation: 'Motywacja dnia',
  quickTasksTitle: '☑️ Szybkie zadania',
  quickTasksPlaceholder: '+ Dodaj szybkie zadanie...',
  openBtn: 'Otwórz →',
  secTools: 'NARZĘDZIA I PRODUKTYWNOŚĆ',
  secFinance: 'FINANSE I EKONOMIA',
  secLifestyle: 'STYL ŻYCIA',
  moreNotes: 'Notatki i Zadania',
  moreNotesSub: 'Szybkie myśli, foldery, zdjęcia i nagrania głosowe',
  moreCalendar: 'Kalendarz życia',
  moreCalendarSub: 'Twoje życie w tygodniach i ważne chwile',
  moreTimers: 'Timery skupienia',
  moreTimersSub: 'Pomodoro, głęboka praca i powiadomienia',
  moreCapsule: 'Kapsuła czasu',
  moreCapsuleSub: 'Wiadomości do siebie w przyszłości',
  moreHistory: 'Historia życia',
  moreHistorySub: 'Archiwum zdjęć, wideo i wspomnień głosowych',
  moreFinance: 'Przepływ finansowy',
  moreFinanceSub: 'Wartość Twojej godziny, przychody i wydatki',
  moreCalcs: 'Kalkulatory startupowe',
  moreCalcsSub: '40 profesjonalnych wzorów biznesowych',
  moreStore: 'Sklep $TIME',
  moreStoreSub: 'Ramki profilu, sloty i personalizacja',
  moreCookVsBuy: 'Gotować vs Kupić',
  moreCookVsBuySub: 'Ocena opłacalności czasu i pieniędzy domowych dań',
  moreRecipes: 'Książka Przepisów',
  moreRecipesSub: 'Sklep z przepisami za $TIME i własna książka kucharska',
  settingsTitle: 'Ustawienia',
  doneBtn: 'Gotowe',
  secAccount: 'Konto',
  secSubscription: 'Subskrypcja',
  secSupport: 'Wsparcie',
  setParams: 'Parametry',
  setProfile: 'Profil',
  setBackup: 'Synchronizacja i kopia',
  setLanguage: 'Język / Language',
  setNotifications: 'Powiadomienia',
  setLinked: 'Połączone konta',
  setPrivacy: 'Ustawienia prywatności',
  setPlan: 'Wybierz plan',
  setHelp: 'Centrum pomocy',
  setFeedback: 'Opinia',
  prefSound: 'Efekty dźwiękowe',
  prefVibration: 'Wibracje',
  prefAnimations: 'Animacje',
  prefMotivation: 'Wiadomości motywacyjne',
  prefTeamStreaks: 'Serie zespołowe',
  prefMainHeader: 'OGÓLNE',
  prefClickSoundHeader: 'DŹWIĘK KLIKNIĘCIA',
  allowFeatureTitle: 'Włączyć funkcję?',
  cancelBtn: 'Anuluj',
  allowBtn: 'Włącz'
};

const LT: AppUiStrings = {
  navHome: 'Pradžia',
  navSchedule: 'Tvarkaraštis',
  navAi: 'AI Pokalbiai',
  navMissions: 'Iššūkiai',
  navMore: 'Daugiau',
  completeProfile: 'Užpildykite profilį →',
  leftFrom24h: 'Iš 24 valandų jums liko:',
  dayPassed: 'dienos praėjo',
  weekLabel: 'Savaitė',
  yearSuffix: 'm.',
  leftShort: 'liko',
  dailyQuestsTitle: '💼 Dienos užduotys ir Skrynios',
  xpTodaySuffix: 'XP šiandien',
  questSchedule: 'Atlikite 1 užduotį Tvarkaraštyje',
  questXp50: 'Surinkite 50 XP šiandien',
  questQuick3: 'Atlikite 3 greitas užduotis',
  caseBtn: '💼 Skrynia',
  earlyBird: '🌅 Ankstyvasis paukštis',
  earlyBirdSub: 'Iki 12:00 → 2× XP',
  nightOwl: '🦉 Naktinė pelėda',
  nightOwlSub: 'Po 18:00 → 2× XP',
  dailyMotivation: 'Dienos motyvacija',
  quickTasksTitle: '☑️ Greitos užduotys',
  quickTasksPlaceholder: '+ Pridėti greitą užduotį...',
  openBtn: 'Atidaryti →',
  secTools: 'ĮRANKIAI IR PRODUKTYVUMAS',
  secFinance: 'FINANSAI IR EKONOMIKA',
  secLifestyle: 'GYVENIMO BŪDAS',
  moreNotes: 'Užrašai ir Užduotys',
  moreNotesSub: 'Greitos mintys, aplankai, nuotraukos ir balso įrašai',
  moreCalendar: 'Gyvenimo kalendorius',
  moreCalendarSub: 'Tavo gyvenimas savaitėmis ir svarbūs įvykiai',
  moreTimers: 'Fokusavimo laikmačiai',
  moreTimersSub: 'Pomodoro, gilus darbas ir priminimai',
  moreCapsule: 'Laiko kapsulė',
  moreCapsuleSub: 'Žinutės sau į ateitį',
  moreHistory: 'Gyvenimo istorija',
  moreHistorySub: 'Nuotraukų, vaizdo ir balso prisiminimų archyvas',
  moreFinance: 'Finansų srautas',
  moreFinanceSub: 'Tavo valandos vertė, pajamos ir išlaidos',
  moreCalcs: 'Startuolių skaičiuoklės',
  moreCalcsSub: '40 profesionalių finansinių ir verslo formulių',
  moreStore: '$TIME Parduotuvė',
  moreStoreSub: 'Profilio rėmeliai, vietos ir personalizacija',
  moreCookVsBuy: 'Gaminti vs Pirkti',
  moreCookVsBuySub: 'Naminių patiekalų laiko ir pinigų naudos skaičiavimas',
  moreRecipes: 'Receptų knyga',
  moreRecipesSub: '$TIME receptų parduotuvė ir asmeninė knyga',
  settingsTitle: 'Nustatymai',
  doneBtn: 'Atlikta',
  secAccount: 'Paskyra',
  secSubscription: 'Prenumerata',
  secSupport: 'Pagalba',
  setParams: 'Parametrai',
  setProfile: 'Profilis',
  setBackup: 'Sinchronizacija ir kopija',
  setLanguage: 'Kalba / Language',
  setNotifications: 'Pranešimai',
  setLinked: 'Susietos paskyros',
  setPrivacy: 'Privatumo nustatymai',
  setPlan: 'Pasirinkti planą',
  setHelp: 'Pagalbos centras',
  setFeedback: 'Atsiliepimai',
  prefSound: 'Garso efektai',
  prefVibration: 'Vibracija',
  prefAnimations: 'Animacijos',
  prefMotivation: 'Motyvaciniai pranešimai',
  prefTeamStreaks: 'Komandos serijos',
  prefMainHeader: 'PAGRINDINIAI',
  prefClickSoundHeader: 'MYGTUKO PASPAUDIMO GARSAS',
  allowFeatureTitle: 'Leisti funkciją?',
  cancelBtn: 'Atšaukti',
  allowBtn: 'Leisti'
};

const LV: AppUiStrings = {
  navHome: 'Sākums',
  navSchedule: 'Plāns',
  navAi: 'AI Čats',
  navMissions: 'Izaicinājumi',
  navMore: 'Vairāk',
  completeProfile: 'Aizpildiet profilu →',
  leftFrom24h: 'No 24 stundām jums atlicis:',
  dayPassed: 'dienas pagājis',
  weekLabel: 'Nedēļa',
  yearSuffix: 'gads',
  leftShort: 'atl.',
  dailyQuestsTitle: '💼 Dienas uzdevumi un Lādes',
  xpTodaySuffix: 'XP šodien',
  questSchedule: 'Izpildi 1 uzdevumu Plānā',
  questXp50: 'Nopelni 50 XP šodien',
  questQuick3: 'Izpildi 3 ātros uzdevumus',
  caseBtn: '💼 Lāde',
  earlyBird: '🌅 Agrais putns',
  earlyBirdSub: 'Līdz 12:00 → 2× XP',
  nightOwl: '🦉 Nakts pūce',
  nightOwlSub: 'Pēc 18:00 → 2× XP',
  dailyMotivation: 'Dienas motivācija',
  quickTasksTitle: '☑️ Ātrie uzdevumi',
  quickTasksPlaceholder: '+ Pievienot ātru uzdevumu...',
  openBtn: 'Atvērt →',
  secTools: 'RĪKI UN PRODUKTIVITĀTE',
  secFinance: 'FINANSES UN EKONOMIKA',
  secLifestyle: 'DZĪVESVEIDS',
  moreNotes: 'Piezīmes un Uzdevumi',
  moreNotesSub: 'Ātras domas, mapes, foto un balss ieraksti',
  moreCalendar: 'Dzīves kalendārs',
  moreCalendarSub: 'Tava dzīve nedēļās un svarīgi notikumi',
  moreTimers: 'Fokusa taimeri',
  moreTimersSub: 'Pomodoro, dziļais darbs un atgādinājumi',
  moreCapsule: 'Laika kapsula',
  moreCapsuleSub: 'Vēstījumi sev nākotnē',
  moreHistory: 'Dzīves vēsture',
  moreHistorySub: 'Foto, video un balss atmiņu arhīvs',
  moreFinance: 'Finanšu plūsma',
  moreFinanceSub: 'Tavas stundas vērtība, ienākumi un izdevumi',
  moreCalcs: 'Startupa kalkulatori',
  moreCalcsSub: '40 profesionālas finanšu un biznesa formulas',
  moreStore: '$TIME Veikals',
  moreStoreSub: 'Profila rāmji, vietas un pielāgošana',
  moreCookVsBuy: 'Gatavot vs Pirkt',
  moreCookVsBuySub: 'Mājas ēdienu laika un naudas ieguvuma aprēķins',
  moreRecipes: 'Recepšu grāmata',
  moreRecipesSub: '$TIME recepšu veikals un personīgā grāmata',
  settingsTitle: 'Iestatījumi',
  doneBtn: 'Gatavs',
  secAccount: 'Konts',
  secSubscription: 'Abonements',
  secSupport: 'Atbalsts',
  setParams: 'Parametri',
  setProfile: 'Profils',
  setBackup: 'Sinhronizācija un kopija',
  setLanguage: 'Valoda / Language',
  setNotifications: 'Paziņojumi',
  setLinked: 'Saistītie konti',
  setPrivacy: 'Privātuma iestatījumi',
  setPlan: 'Izvēlēties plānu',
  setHelp: 'Palīdzības centrs',
  setFeedback: 'Atsauksmes',
  prefSound: 'Skaņas efekti',
  prefVibration: 'Vibrācija',
  prefAnimations: 'Animācijas',
  prefMotivation: 'Motivējoši ziņojumi',
  prefTeamStreaks: 'Komandas sērijas',
  prefMainHeader: 'GALVENIE',
  prefClickSoundHeader: 'POGAS KLIKŠĶA SKAŅA',
  allowFeatureTitle: 'Atļaut funkciju?',
  cancelBtn: 'Atcelt',
  allowBtn: 'Atļaut'
};

const ET: AppUiStrings = {
  navHome: 'Avaleht',
  navSchedule: 'Ajakava',
  navAi: 'AI Vestlus',
  navMissions: 'Väljakutsed',
  navMore: 'Rohkem',
  completeProfile: 'Täida profiil →',
  leftFrom24h: '24 tunnist on sul jäänud:',
  dayPassed: 'päevast möödas',
  weekLabel: 'Nädal',
  yearSuffix: 'aasta',
  leftShort: 'jäänud',
  dailyQuestsTitle: '💼 Päevaülesanded ja Laekad',
  xpTodaySuffix: 'XP täna',
  questSchedule: 'Täida 1 ülesanne Ajakavas',
  questXp50: 'Teeni täna 50 XP',
  questQuick3: 'Täida 3 kiirülesannet',
  caseBtn: '💼 Laegas',
  earlyBird: '🌅 Varajane lind',
  earlyBirdSub: 'Enne 12:00 → 2× XP',
  nightOwl: '🦉 Öökull',
  nightOwlSub: 'Pärast 18:00 → 2× XP',
  dailyMotivation: 'Päeva motivatsioon',
  quickTasksTitle: '☑️ Kiirülesanded',
  quickTasksPlaceholder: '+ Lisa kiirülesanne...',
  openBtn: 'Ava →',
  secTools: 'TÖÖRIISTAD JA TOOTLIKKUS',
  secFinance: 'RAHANDUS JA MAJANDUS',
  secLifestyle: 'ELUSTIIL',
  moreNotes: 'Märkmed ja Ülesanded',
  moreNotesSub: 'Kiired mõtted, kaustad, fotod ja häälmärkmed',
  moreCalendar: 'Elukalender',
  moreCalendarSub: 'Sinu elu nädalates ja tähtsad sündmused',
  moreTimers: 'Fookuse taimerid',
  moreTimersSub: 'Pomodoro, süvatöö ja meeldetuletused',
  moreCapsule: 'Ajakapsel',
  moreCapsuleSub: 'Sõnumid tuleviku-endale',
  moreHistory: 'Elulugu',
  moreHistorySub: 'Fotode, videote ja häälmälestuste arhiiv',
  moreFinance: 'Rahavoog',
  moreFinanceSub: 'Sinu tunni väärtus, tulud ja kulud',
  moreCalcs: 'Startup-kalkulaatorid',
  moreCalcsSub: '40 professionaalset äri- ja finantsvalemit',
  moreStore: '$TIME Pood',
  moreStoreSub: 'Profiiliraamid, kohad ja kohandamine',
  moreCookVsBuy: 'Kokata vs Osta',
  moreCookVsBuySub: 'Koduse toidu aja- ja rahavõidu arvutamine',
  moreRecipes: 'Retseptiraamat',
  moreRecipesSub: '$TIME retseptipood ja isiklik kokaraamat',
  settingsTitle: 'Seaded',
  doneBtn: 'Valmis',
  secAccount: 'Konto',
  secSubscription: 'Tellimus',
  secSupport: 'Tugi',
  setParams: 'Parameetrid',
  setProfile: 'Profiil',
  setBackup: 'Sünkroonimine ja varukoopia',
  setLanguage: 'Keel / Language',
  setNotifications: 'Teavitused',
  setLinked: 'Seotud kontod',
  setPrivacy: 'Privaatsusseaded',
  setPlan: 'Vali plaan',
  setHelp: 'Abikeskus',
  setFeedback: 'Tagasiside',
  prefSound: 'Heliefektid',
  prefVibration: 'Vibratsioon',
  prefAnimations: 'Animatsioonid',
  prefMotivation: 'Motivatsioonisõnumid',
  prefTeamStreaks: 'Meeskonna seeriad',
  prefMainHeader: 'ÜLDINE',
  prefClickSoundHeader: 'NUPUVAJUTUSE HELI',
  allowFeatureTitle: 'Luba funktsioon?',
  cancelBtn: 'Tühista',
  allowBtn: 'Luba'
};

const DICTIONARIES: Partial<Record<SupportedLangCode, AppUiStrings>> = {
  uk: UK,
  en: EN,
  pl: PL,
  lt: LT,
  lv: LV,
  et: ET
};

export function getUiStrings(code: SupportedLangCode): AppUiStrings {
  return DICTIONARIES[code] ?? EN;
}

export function useAppTranslation(): { lang: SupportedLangCode; t: AppUiStrings } {
  const [lang, setLang] = useState<SupportedLangCode>(() => getAppLanguage());

  useEffect(() => {
    const onLang = (e: Event) => {
      const detail = (e as CustomEvent<SupportedLangCode>).detail;
      setLang(detail ?? getAppLanguage());
    };
    window.addEventListener(APP_LANG_CHANGED_EVENT, onLang);
    return () => window.removeEventListener(APP_LANG_CHANGED_EVENT, onLang);
  }, []);

  return { lang, t: getUiStrings(lang) };
}
