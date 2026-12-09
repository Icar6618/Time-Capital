import { useEffect } from 'react';
import { getAppLanguage, APP_LANG_CHANGED_EVENT, type SupportedLangCode } from '../utils/appLanguage';

// Exact phrase dictionary (Ukrainian -> Natural English) covering all 25+ screens
const EN_EXACT: Record<string, string> = {
  // Split-node & Store / Schedule / Profile / Challenges / Timers / CookVsBuy / History fragments
  'Січень': 'January',
  'Лютий': 'February',
  'Березень': 'March',
  'Квітень': 'April',
  'Травень': 'May',
  'Червень': 'June',
  'Липень': 'July',
  'Серпень': 'August',
  'Вересень': 'September',
  'Жовтень': 'October',
  'Листопад': 'November',
  'Грудень': 'December',
  'Порожньо': 'Empty',
  'завд.': 'tasks',
  'рік': '',
  'р.': '',
  'Реєстрація:': 'Joined:',
  'Папка в Нотатках': 'Notes Folder',
  'Шаблон дня (Розклад)': 'Day Template (Schedule)',
  'Доступно слотів:': 'Available slots:',
  '(базово)': '(base)',
  '+1 за': '+1 for',
  'Список (': 'List (',
  'Усі (': 'All (',
  'Відкриті (': 'Unlocked (',
  'Мої (': 'Mine (',
  'Доступні (': 'Available (',
  'Нагорода:': 'Reward:',
  'виконай головну умову завдання повністю, без скорочень і халтури.':
    'complete the main task condition fully, without shortcuts.',
  'зроби фото, коротке відео або запиши голосовий відгук та опиши враження у щоденнику.':
    'take a photo, short video, or record a voice note and describe your impressions in the journal.',
  'Кулінарія та гастрономія': 'Cooking & Gastronomy',
  'Музика та звук': 'Music & Sound',
  'Музика': 'Music',
  'Бойові мистецтва та самооборона': 'Martial Arts & Self-Defense',
  'Час і тривалість': 'Time & Duration',
  'Початок': 'Start',
  'Кінець': 'End',
  'Категорія': 'Category',
  'Розробка': 'Development',
  'Робота / Зміна': 'Work / Shift',
  'Навчання': 'Study',
  "Здоров'я": 'Health',
  'Проєкти': 'Projects',
  'Відпочинок': 'Rest',
  '+ Своя': '+ Custom',
  'Повторювати щотижня': 'Repeat weekly',
  'Власний пресет': 'Custom Preset',
  'Налаштувати власний інтервал': 'Configure custom interval',
  'У тебе ще немає власних пресетів. Створи свій перший інтервал вище.':
    "You don't have custom presets yet. Create your first interval above.",
  'Вдома (за 1 шт)': 'Home (per 1 pc)',
  'Готове (за 1 шт)': 'Bought (per 1 pc)',
  'Разом:': 'Total:',
  'Чек:': 'Receipt:',
  'Капсули часу': 'Time Capsules',
  'Голосові': 'Voice',
  'Твій альбом спогадів поки порожній': 'Your memory album is empty',
  'Додавай фото, відео, скріншоти та голосові у викликах, нотатках або капсулах часу — вони автоматично збережуться тут по роках і місяцях.':
    'Add photos, videos, screenshots, and voice notes in challenges, notes, or time capsules — they will be saved here automatically by year and month.',
  'Збережи перший розрахунок — і він з’явиться тут із фото, ціною за штуку та вердиктом.':
    'Save your first calculation — it will appear here with photo, price per piece, and verdict.',

  // Store main sections, Notes folders, Financial Flow, Achievements
  'Додаткові слоти для потоків, місій, капсул часу й шаблонів дня':
    'Extra slots for streams, missions, time capsules & day templates',
  '6 функцій': '6 features',
  '36 рамок для аватарки та 36 рамок для шапки профілю':
    '36 avatar frames & 36 profile banner frames',
  '72 рамки': '72 frames',
  'Преміум-оформлення інтерфейсу та ексклюзивні фони':
    'Premium UI styling & exclusive backgrounds',
  'Кастомізація': 'Customization',
  'На головний екран': 'To Home Screen',
  'Бізнес ідеї': 'Business Ideas',
  'Виписки': 'Excerpts',
  'Терміново': 'Urgent',
  'Запиши інсайт, важливу думку, план або список справ...':
    'Write down an insight, key thought, plan, or to-do list...',
  'Валюти і курс': 'Currencies & Rate',
  'Скільки коштує твій час': 'What Your Time Is Worth',
  'Підрахунок в основній валюті:': 'Calculated in base currency:',
  'За годину': 'Per Hour',
  'На день': 'Per Day',
  'Роб. день': 'Work Day',
  'На тиждень': 'Per Week',
  'За півроку': 'Per 6 Months',
  'За рік': 'Per Year',
  '160 год/міс': '160 h/mo',
  '30.42 дні': '30.42 days',
  '22 дні': '22 days',
  '52 тижні': '52 weeks',
  '6 міс': '6 mo',
  '12 міс': '12 mo',
  'Період для головного екрану:': 'Home Screen Period:',
  'За день': 'Per Day',
  'Півроку': '6 Months',
  'Активні потоки': 'Active Streams',
  '/місяць': '/month',
  'Загальний дохід на місяць:': 'Total monthly income:',
  'В розробці / готуються': 'In Development / Planned',
  'потенціал': 'potential',
  'Потенціал у розробці:': 'Potential in development:',
  'Фіксуй джерела грошей: діючі, зростаючі або ті, що тільки готуються до запуску.':
    'Track money sources: active, growing, or preparing to launch.',
  '+ Створити потік': '+ Create Stream',
  'Швидкий старт за роллю': 'Quick Start by Role',
  'Запусти фінансову систему у 1 дотик': 'Launch your financial system in 1 tap',
  'Додасть 1 дохід і 1 витрату в межах 2 безкоштовних слотів та одразу оживить Burn Rate й ставку години.':
    'Adds 1 income and 1 expense within 2 free slots and immediately activates Burn Rate & hourly rate.',
  'Фаундер / Стартапер': 'Founder / Startup',
  'Креатор / Музикант': 'Creator / Musician',
  'Фрилансер / Спеціаліст': 'Freelancer / Specialist',
  'Додати 2 потоки →': 'Add 2 streams →',
  '+ Або створити потік вручну': '+ Or create stream manually',
  'Приклад': 'Example',
  'Витрата (Burn)': 'Expense (Burn)',
  'Оплата / Ретейнер': 'Payment / Retainer',
  'Постійні клієнти та проєктна розробка': 'Regular clients & project work',
  'Податки й сервіси': 'Taxes & Services',
  'Єдиний податок, комісії та робочі інструменти': 'Taxes, fees & work tools',
  'Колекційні картки': 'Collectible Cards',
  'Рівневі бейджі (': 'Tiered Badges (',
  'Герой вихідних': 'Weekend Hero',
  'Запалюй вогник у суботу та неділю поспіль': 'Keep your streak lit on Saturday & Sunday',
  'Фокус та час': 'Focus & Time',
  'Володар часу': 'Time Master',
  'Накопичуй години чистого фокусу в таймері': 'Accumulate hours of pure focus in the timer',
  'Снайпер фокусу': 'Focus Sniper',
  'Завершуй фокус-сесії до кінця без переривань': 'Complete focus sessions without interruptions',
  'Ранній старт': 'Early Bird',
  'Закривай першу задачу дня до 09:00 ранку': 'Complete your first task before 09:00 AM',

  // Streak modal, Stopwatch, Cook vs Buy, Recipes, Plans, Permissions wizard
  'Ставка на 7-денну серію': '7-Day Streak Bet',
  'Постав 50 $TIME, протримайся 7 днів без пропусків і забери 100 $TIME!':
    'Bet 50 $TIME, keep a 7-day streak without misses, and win 100 $TIME!',
  'Поставити 50 $TIME': 'Bet 50 $TIME',
  'Віджет Вогника на екран телефону': 'Streak Widget for Home Screen',
  'Люди з віджетом на 50% частіше тримають серію. Віджет TIME CAPITAL (2×2) автоматично змінює колір ввечері, щоб ти не забув!':
    "People with a widget keep their streak 50% more often. The TIME CAPITAL (2×2) widget changes color in the evening so you don't forget!",
  'Як додати віджет (2×2)': 'How to add widget (2×2)',
  'Клуб наполегливих': 'Streak Society',
  'Досягніть 7-денної серії, щоб стати учасником Клубу наполегливих і отримувати ексклюзивні винагороди.':
    'Reach a 7-day streak to join the Streak Society and unlock exclusive rewards.',
  'Зафіксувати коло': 'Record Lap',
  'Купити готове (': 'Buy Ready-Made (',
  'База збережених страв (': 'Saved Dishes (',
  'Назва (напр. Борошно)': 'Name (e.g. Flour)',
  '200 г': '200 g',
  '1. Змішати інгредієнти...\\n2. Обсмажити 5 хвилин...':
    '1. Mix ingredients...\n2. Fry for 5 minutes...',
  '1. Змішати інгредієнти...\n2. Обсмажити 5 хвилин...':
    '1. Mix ingredients...\n2. Fry for 5 minutes...',
  'Твоя кулінарна книга поки порожня': 'Your cookbook is empty',
  'Додай свій перший рецепт із фото та інгредієнтами — або розблокуй перевірені страви в магазині проєкту за `$TIME`.':
    'Add your first recipe with photo & ingredients — or unlock verified dishes in the vault for $TIME.',
  'Стартовий комфорт': 'Starter Comfort',
  'Базовий комфорт без реклами, теми, звуки й заморозки':
    'Ad-free comfort, themes, sounds & streak freezes',
  'Повністю без реклами у всьому застосунку': '100% ad-free across the entire app',
  '+5 слотів: фін. потоки, місії, капсули й шаблони':
    '+5 slots: streams, missions, capsules & templates',
  'Усі преміум-теми, фони та звуки кліку відкрито':
    'All premium themes, backgrounds & click sounds unlocked',
  '6 швидких AI-підказок щодня': '6 quick AI hints daily',
  'Безкоштовна': 'Free',
  'Безкоштовно': 'Free',
  'Старт із базовими лімітами та рекламою': 'Start with basic limits and ads',
  'Баланс часу, фокус в 1 дотик, розклад і нотатки':
    'Time balance, 1-tap focus, schedule & notes',
  'Ліміт: 2 потоки, 3 місії, 1 шаблон дня': 'Limit: 2 streams, 3 missions, 1 day template',
  '2 пробні легкі AI-запити на день': '2 light trial AI requests per day',
  'Без реклами, +слоти та щомісячні заморозки': 'Ad-free, +slots & monthly freezes',
  'Активний план': 'Active Plan',
  "Налаштуйте ім'я користувача": 'Set up your username',
  'Можливо, пізніше': 'Maybe later',
  'Синхронізуйте свої контакти, щоб знайти друзів у TIME CAPITAL!':
    'Sync your contacts to find friends in TIME CAPITAL!',
  'Не зараз': 'Not now',
  'Не дозволено (доступно на телефоні)': 'Not allowed (available on mobile)',
  'Надайте дозволи для повної роботи TIME CAPITAL':
    'Grant permissions for full TIME CAPITAL experience',
  'Камера': 'Camera',
  'Для фото у нотатках та аватарі': 'For photos in notes & avatar',
  'Мікрофон': 'Microphone',
  'Для швидких голосових нотаток': 'For quick voice notes',
  'Повідомлення': 'Notifications',
  'Нагадування про серію та завдання': 'Reminders for streaks & tasks',
  'Дозволено': 'Allowed',
  'Надайте всі 3 дозволи (Камера, Мікрофон, Повідомлення), щоб продовжити':
    'Grant all 3 permissions (Camera, Microphone, Notifications) to continue',
  'Пошук за назвою, описом або тегом...': 'Search by title, description, or tag...',

  // Financial Flow widget banner, Edit Stream modal, Currencies modal
  'Доступний віджет': 'Widget Available',
  'Додай віджет на робочий стіл': 'Add Widget to Home Screen',
  'Ти вже додав 2 потоки — тепер можеш винести свою вартість часу як віджет на робочий стіл телефону, щоб бачити ціну кожної години.':
    "You've added 2 streams — now you can pin your time value as a home screen widget to see the price of every hour.",
  'Додати віджет на телефон': 'Add Widget to Phone',
  'Редагувати потік': 'Edit Stream',
  'Назва потоку / бізнесу': 'Stream / Business Name',
  'Опис / етап': 'Description / Stage',
  'Сума на місяць': 'Monthly Amount',
  'Валюта': 'Currency',
  'Тип потоку (Cash Flow)': 'Stream Type (Cash Flow)',
  'Дохід (+)': 'Income (+)',
  'Витрата (– Burn)': 'Expense (– Burn)',
  'Витрата (- Burn)': 'Expense (- Burn)',
  'Статус потоку': 'Stream Status',
  'У розробці': 'In Development',
  'Колірний акцент': 'Color Accent',
  'Зберегти потік': 'Save Stream',
  'Валюти та курс (7 валют)': 'Currencies & Rates (7 currencies)',
  'Курси перераховано відносно': 'Rates calculated relative to',
  'Оновити': 'Refresh',
  'Основна': 'Base',

  // Delete Task modal & Time Capsule modal
  'Точно видалити завдання?': 'Delete this task?',
  'Цю дію неможливо скасувати.': 'This action cannot be undone.',
  'Ти вже додав': 'You have added',
  'потоки — тепер можеш винести свою вартість часу як віджет на робочий стіл телефону, щоб бачити ціну кожної години.':
    'streams — now you can pin your time value as a home screen widget to see the price of every hour.',
  'Напиши, запечатай, відпусти та забудь до моменту відкриття':
    'Write, seal, let go, and forget until unlock time',
  'Мої капсули (': 'My Capsules (',
  'Капсул ще немає': 'No capsules yet',
  'Оберіть сценарій (3 міс, 6 міс, 1 рік або 3–5 років) та залиште послання для майбутнього себе.':
    'Choose a scenario (3 mo, 6 mo, 1 yr, or 3–5 yrs) and leave a message for your future self.',
  '+ Запечатати першу капсулу': '+ Seal First Capsule',
  'Ліміт на створення капсул': 'Capsule creation limit',
  'на міс.': '/ mo',
  '1. Оберіть сценарій капсули': '1. Choose Capsule Scenario',
  'Спринт': 'Sprint',
  '3 місяці (90 днів)': '3 months (90 days)',
  'Екватор': 'Equator',
  '6 місяців': '6 months',
  'Річний цикл': 'Annual Cycle',
  '1 рік': '1 year',
  'Далекий горизонт': 'Far Horizon',
  '3–5 років': '3–5 years',
  "Як працює з пам'яттю:": 'How it works with memory:',
  'За 90 днів забуваються дрібні побутові тривоги, емоції моменту та конкретні формулювання, але сам контекст життя ще зрозумілий.':
    'In 90 days, minor daily worries, fleeting emotions, and exact wording fade, while the overall life context is still clear.',
  'Для чого підходить:': 'Best for:',
  'Для тактичних цілей (освоїти звичку, закрити проєкт, вийти на новий рівень).':
    'Tactical goals (build a habit, finish a project, level up).',
  'Як часто писати:': 'How often to write:',
  'Раз на квартал. Відкриваєш стару капсулу, оцінюєш прогрес і одразу запечатуєш нову.':
    'Once a quarter. Open the old capsule, review your progress, and seal a new one.',
  'Надія': 'Hope',
  'Виклик': 'Challenge',
  'Рішучість': 'Resolve',
  'Спокій': 'Calm',
  'Віра': 'Faith',
  'Вдячність': 'Gratitude',
  'Мрія': 'Dream',
  'Фокус': 'Focus',
  '+ Своє слово або настрій...': '+ Your own word or mood...',
  '+ Тег': '+ Tag',
  'Заголовок послання...': 'Message title...',
  'Привіт, майбутній я! Зараз у моєму житті відбувається...':
    'Hi, future me! Right now in my life...',
  'симв.': 'chars',
  'Після запечатування капсулу не можна редагувати — лише видалити':
    'Once sealed, a capsule cannot be edited — only deleted',

  // Achievements remaining, Note Folders, Notes Settings, Quick Tasks
  'Серія та дисципліна': 'Streak & Discipline',
  'Незламний': 'Unbreakable',
  'Тримай щоденний вогник без перерв': 'Keep your daily streak without breaks',
  'Задачі та цілі': 'Tasks & Goals',
  'Машина продуктивності': 'Productivity Machine',
  'Виконуй заплановані та швидкі задачі сумарно': 'Complete scheduled and quick tasks combined',
  'Ідеальний день': 'Perfect Day',
  'Виконуй 100% запланованих задач за добу': 'Complete 100% of scheduled tasks in a day',
  'Довгострокове бачення': 'Long-Term Vision',
  'Мандрівник у часі': 'Time Traveler',
  'Створюй капсули часу для себе в майбутньому': 'Create time capsules for your future self',
  'Лист із минулого': 'Letter from the Past',
  'Відкрий свою першу капсулу часу в призначену дату':
    'Open your first time capsule on the scheduled date',
  'Нотатки, думки та бізнес-ідеї': 'Notes, thoughts & business ideas',
  'Стабільні серії днів у фокусі': 'Consistent focus day streaks',
  'Облік доходів, витрат і балансу': 'Income, expense & balance tracking',
  'Виконання життєвих викликів': 'Completing life challenges',
  'Ідеальний ритм і шаблони дня': 'Ideal rhythm & day templates',
  'Голосові нотатки та капсули': 'Voice notes & capsules',
  'Карток:': 'Cards:',
  'Папки нотаток': 'Note Folders',
  'Нова папка': 'New Folder',
  'Назва нової папки...': 'New folder name...',
  'Колір папки': 'Folder Color',
  'Іконка папки': 'Folder Icon',
  '+ Створити папку': '+ Create Folder',
  'Приховані нотатки (': 'Hidden Notes (',
  'За датою створення': 'By Creation Date',
  'За назвою': 'By Title',
  'Великий': 'Large',
  'Малий': 'Small',
  'Відмічай і додавай задачі прямо на головному екрані':
    'Check off and add tasks right on the Home screen',
  'На головну': 'To Home',
  'Закріпи цей віджет на головному екрані додатку — ти зможеш додавати та відмічати задачі прямо на Головній.':
    'Pin this widget to the app Home screen — you can add and check off tasks right on Home.',
  'Додати на головний екран': 'Add to Home Screen',
  'Нова швидка задача...': 'New quick task...',
  'порц.': 'serv.',
  'Розблокувати за': 'Unlock for',
  'Заблоковано': 'Locked',
  'Розблоковано': 'Unlocked',
  'Заблоковано ·': 'Locked ·',
  'Розблоковано ·': 'Unlocked ·',
  'Перейти до завдань / таймера': 'Go to Tasks / Timer',
  'Показати ще (': 'Show more (',
  'з': 'of',
  'Сховати рецепт': 'Hide recipe',
  'Ціна однакова': 'Same price',
  'По грошах виходить 1 в 1, орієнтуйся на смак та наявність вільного часу.':
    'Cost is 1-to-1 — choose based on taste and your free time.',
  'Назва страви або продукту...': 'Dish or product name...',
  'Крок 1: ... Крок 2: ... Поради та нотатки...': 'Step 1: ... Step 2: ... Tips & notes...',
  'дн.': 'd',
  'Зараз |': 'Now |',
  'За цими фільтрами викликів не знайдено': 'No challenges found for these filters',
  'Скинути всі фільтри': 'Reset all filters',
  'Природа': 'Nature',
  'Соціум': 'Social',
  'Вплив': 'Impact',
  'Фінанси': 'Finance',
  'Свідомість': 'Mindfulness',
  'Сцена': 'Stage',
  'Море': 'Sea',
  'Література': 'Literature',
  'Фото/Відео': 'Photo/Video',
  'Космос': 'Space',
  'Сад/Еко': 'Garden/Eco',
  'Кава/Чай': 'Coffee/Tea',
  'Історія': 'History',
  'Майстерність': 'Craftsmanship',
  'Кібер/VR': 'Cyber/VR',

  // Backup, Reminders, Announcements, Life Calendar, Schedule, Privacy, Store, Time Capsule
  'Усі твої дані надійно зберігаються на пристрої. У разі видалення додатку резервна хмарна копія зберігатиметься протягом':
    'All your data is stored securely on your device. If you uninstall the app, your cloud backup is kept for',
  '6–9 місяців': '6–9 months',
  ', після чого буде автоматично й безповоротно видалена. Рекомендуємо періодично зберігати локальний файл бекапу.':
    ', after which it is automatically and permanently deleted. We recommend saving a local backup file periodically.',
  'Нагадування про фокус': 'Focus Reminders',
  'Автоматичні нагадування': 'Automatic Reminders',
  'Час нагадування': 'Reminder Time',
  'Активовано замороження відрізка': 'Streak Freeze Activated',
  'Збереження відрізка': 'Streak Saver',
  'Прогрес за тиждень': 'Weekly Progress',
  'Новини + спеціальні пропозиції': 'News & Special Offers',
  'Оновлення продукту та поради': 'Product Updates & Tips',
  'Запрошення для участі в дослідженні': 'Research Study Invitations',
  'років': 'yrs',
  'Роки 0–15': 'Ages 0–15',
  'Прожите дитинство та навчання • 832 тижнів': 'Childhood & schooling lived • 832 weeks',
  'Пройдено': 'Completed',
  'прожито': 'lived',
  'Активний життєвий капітал': 'Active Life Capital',
  '16 — 80 роки': 'Ages 16 — 80',
  'Доступні тижні': 'Available weeks',
  'тижнів': 'weeks',
  'Річні сітки': 'Yearly Grids',
  '13 x 4 = 52 тижні / рік': '13 × 4 = 52 weeks / yr',
  '16 р.': 'Age 16',
  'Показати ▼': 'Show ▼',
  'Сховати ▲': 'Hide ▲',
  'На цей день завдань поки немає.': 'No tasks for this day yet.',
  'Додати завдання у свій розклад': 'Add task to your schedule',
  'Місію виконано! Шлях відкрито далі.': 'Mission completed! Path unlocked ahead.',
  'Усі ваші нотатки, медіафайли та приховані записи в TIME CAPITAL 3.0 зберігаються локально на пристрої та не передаються третім сторонам.':
    'All your notes, media files, and hidden entries in TIME CAPITAL 3.0 are stored locally on your device and never shared with third parties.',
  'Зрозуміло': 'Got it',
  'Страва «Готувати vs Купити»': '«Cook vs Buy» Dish',
  'Пресет стартап-калькулятора': 'Startup Calculator Preset',
  'Шапка': 'Banner',
  'Готово до детального наповнення товарами': 'Ready for upcoming items',
  'За рік людина проживає всі сезони й десятки рішень. Лист самому собі через рік дає сильний ефект переосмислення.':
    'In a year you live through all seasons and dozens of decisions. A letter to yourself a year later brings deep reflection.',
  'Для головних річних цілей, підсумків року та особистої стратегії.':
    'For major annual goals, year-end reviews, and personal strategy.',
  'Раз на рік — на день народження або на початку року.':
    'Once a year — on your birthday or at the start of the year.',

  // Schedule Templates modal
  'Сон': 'Sleep',
  'Ранок і дорога': 'Morning & Commute',
  'Уроки в школі': 'School Classes',
  'Обід і перепочинок': 'Lunch & Break',
  'Домашка і гуртки': 'Homework & Clubs',
  'Вільний час та ігри': 'Free Time & Games',
  'Ранок і спорт': 'Morning & Workout',
  'Глибока робота': 'Deep Work',
  'Обід і прогулянка': 'Lunch & Walk',
  'Зустрічі та задачі': 'Meetings & Tasks',
  'Розвиток і відпочинок': 'Growth & Rest',
  'Створити свій шаблон': 'Create Your Template',
  'Назва шаблону (напр. Мій ідеальний день)': 'Template name (e.g. My Ideal Day)',
  'Ранковий фокус': 'Morning Focus',
  'Основний блок': 'Main Block',
  'Новий блок': 'New Block',
  'Свій 😊': 'Custom 😊',
  'Назва блоку...': 'Block name...',
  'Година': 'Hour',
  '+ Додати блок у шаблон': '+ Add Block to Template',
  'Зберегти шаблон': 'Save Template',
  'Створити потік': 'Create Stream',
  'Новий проєкт': 'New project',
  'Додатковий дохід...': 'Additional income...',
  'Витрата (− Burn)': 'Expense (− Burn)',
  'MRR / Перші продажі': 'MRR / First Sales',
  'Регулярна підписна виручка та перші оплати користувачів':
    'Recurring subscription revenue & first customer payments',
  'Сервери, AI-API та підписки': 'Servers, AI-API & Subscriptions',
  'Встав свою іконку (лише емодзі, без тексту)...': 'Paste your icon (emoji only, no text)...',
  'Хостинг, токени AI-моделей та сервіси для запуску продукту':
    'Hosting, AI model tokens & product launch services',

  // Navigation & Common
  'Головна': 'Home',
  'Розклад': 'Schedule',
  'AI Чат': 'AI Chat',
  'Виклики': 'Challenges',
  'Ще': 'More',
  'Назад': 'Back',
  'Готово': 'Done',
  'Скасувати': 'Cancel',
  'Зберегти': 'Save',
  'Видалити': 'Delete',
  'Додати': 'Add',
  'Закрити': 'Close',
  'Продовжити': 'Continue',
  'Дозволити': 'Allow',
  'Усі': 'All',
  'Всі': 'All',
  'Пошук': 'Search',
  'Заповніть профіль →': 'Complete profile →',
  'Заповніть свій профіль!': 'Complete your profile!',
  'Додайте фото та мету': 'Add photo & goal',
  'ДОДАЙТЕ ФОТО ТА МЕТУ': 'ADD PHOTO & GOAL',
  'ПРОДОВЖИТИ': 'CONTINUE',

  // Profile & Achievements
  'Огляд': 'Overview',
  'ОГЛЯД': 'OVERVIEW',
  'день': 'day',
  'дні': 'days',
  'днів': 'days',
  'Серія': 'Streak',
  'Бали досвіду': 'Experience',
  'Долар-тайми': 'Dollar-Times',
  'Рівень': 'Level',
  'Досягнення': 'Achievements',
  'ДОСЯГНЕННЯ': 'ACHIEVEMENTS',
  'TIME CAPITAL • ВІДЖЕТ СЕРІЇ': 'TIME CAPITAL • STREAK WIDGET',
  'Заморозки вогника:': 'Streak Freezes:',
  'Чудова робота! Сьогоднішній день уже зараховано.': 'Great job! Today is already counted.',
  'Ідеї та інсайти': 'Ideas & Insights',
  'Час і регулярність': 'Time & Consistency',
  'Фінансові потоки': 'Financial Streams',
  'Щоденні місії': 'Daily Missions',
  'Структура дня': 'Day Structure',
  'Аудіо-звіти': 'Audio Reports',
  'Медіа-архів': 'Media Archive',
  'Картки': 'Cards',
  'Бейджі': 'Badges',

  // Settings
  'Налаштування': 'Settings',
  'Обліковий запис': 'Account',
  'Параметри': 'Preferences',
  'Профіль': 'Profile',
  'Синхронізація та бекап': 'Sync & Backup',
  'Мова / Language': 'Language',
  'Сповіщення': 'Notifications',
  "Зв'язані облікові записи": 'Linked Accounts',
  'Налаштування конфіденційності': 'Privacy Settings',
  'Підписка': 'Subscription',
  'Вибрати план': 'Choose Plan',
  'Підтримка': 'Support',
  'Довідковий центр': 'Help Center',
  "Зворотний зв'язок": 'Feedback',
  'ОСНОВНІ': 'GENERAL',
  'Основні': 'General',
  'Звукові ефекти': 'Sound Effects',
  'Вібрація': 'Vibration',
  'Анімації': 'Animations',
  'Мотиваційні повідомлення': 'Motivational Messages',
  'Командні відрізки': 'Team Streaks',
  'ЗВУК КЛІКУ КНОПОК': 'BUTTON CLICK SOUND',
  'Чіткий фірмовий клік iPhone': 'Crisp signature iPhone click',
  'Водяна крапля': 'Water Drop',
  'М’який плавний звук краплі води': 'Soft smooth water drop sound',
  'Механічна клавіша': 'Mechanical Key',
  'Тактильне клацання світча клавіатури': 'Tactile keyboard switch click',
  'Дозволити функцію?': 'Allow feature?',

  // Profile Edit, Backup, Notifications, Linked, Privacy, Plans
  '+ Додати шапку профілю': '+ Add Profile Banner',
  'Змінити аватар': 'Change Avatar',
  "Ім'я": 'First Name',
  'Прізвище': 'Last Name',
  "Ім'я користувача": 'Username',
  'Пароль': 'Password',
  'Електронна пошта': 'Email',
  'Видалити обліковий запис': 'Delete Account',
  '⌛ Політика зберігання даних (6–9 місяців)': '⌛ Data Retention Policy (6–9 months)',
  '⬇️ Експортувати резервну копію (.json)': '⬇️ Export Backup (.json)',
  '⬆️ Відновити з файлу (.json)': '⬆️ Restore from File (.json)',
  'Нагадування': 'Reminders',
  'Щоденні нагадування про фокус та збереження відрізка': 'Daily reminders for focus & keeping your streak',
  'Оголошення': 'Announcements',
  'Інформація про нові функції, пропозиції та події': 'Updates on new features, offers & events',
  'Контакти': 'Contacts',
  'Збір інформації': 'Data Collection',
  'Відстеження та персоналізація з метою реклами.': 'Tracking & personalization for ads.',
  'Показувати активність усім': 'Show Activity to Everyone',
  'Дозволити всім користувачам (а не лише підписникам) бачити вашу активність у їхній стрічці.':
    'Allow all users (not just followers) to see your activity in their feed.',
  'Виберіть план': 'Choose Plan',
  'Щомісячно': 'Monthly',
  'Річна': 'Yearly',
  'Рекомендовано': 'Recommended',
  'Повна Pro AI': 'Full Pro AI',
  'Максимум': 'Max',
  'на місяць': 'per month',
  'Укорочена AI': 'Lite AI',
  'Золота середина': 'Best Value',
  'Безлімітний AI, голос, CFO-аналітика та 15 слотів': 'Unlimited AI, voice, CFO analytics & 15 slots',
  'Безлімітний AI-чат (∞ запитів без обмежень)': 'Unlimited AI chat (∞ requests)',
  'Голосовий AI-асистент (Voice AI) у реальному часі': 'Real-time Voice AI assistant',
  'Глибокий AI-аналіз прогресу, серій і фінансів': 'Deep AI analysis of progress, streaks & finances',
  'Повністю без реклами +15 слотів та 3 заморозки/міс': '100% ad-free + 15 slots & 3 freezes/mo',
  'Усі теми, фони, звуки кліку та власні шпалери': 'All themes, backgrounds, click sounds & custom wallpapers',
  'Золота середина для фаундерів: щоденний AI + 10 слотів': 'Best value for founders: daily AI + 10 slots',
  'Усе з TIME CAPITAL Plus (без реклами, теми й звуки)': 'Everything in TIME CAPITAL Plus (ad-free, themes & sounds)',
  'AI-чат: 30 запитів щодня для планування та ідей': 'AI chat: 30 daily requests for planning & ideas',
  '+10 додаткових слотів у всіх розділах': '+10 extra slots across all sections',
  '2 безкоштовні заморозки серії щомісяця': '2 free streak freezes every month',
  'Голосовий AI-асистент (Voice AI)': 'Voice AI assistant',
  'ДЕНЬ СЕРІЇ': 'DAY STREAK',
  '📅 Розклад тижня': '📅 Weekly Schedule',
  '⏳ Календар життя': '⏳ Life Calendar',
  'Додати Завдання': 'Add Task',
  'Аватарка завдання (емодзі)': 'Task Icon (Emoji)',
  'Введи або встав свій значок...': 'Type or paste your emoji...',
  'Назва завдання / блоку': 'Task / Block Title',
  'Робота над завданням': 'Working on a task',
  'Опис завдання': 'Task Description',
  'Деталі, підзадачі або чекліст для цього завдання...': 'Details, subtasks, or checklist for this task...',
  'Розділ у розробці.': 'Section under development.',
  '🌳 Дерево навичок': '🌳 Skill Tree',
  'Стиль': 'Style',
  'Розмір шрифту': 'Font Size',
  'Сортування': 'Sort By',
  'За датою редагування': 'By Edit Date',
  'Макет': 'Layout',
  'Сітка': 'Grid',
  'Пріоритетні нагадування': 'Priority Reminders',
  'Відтворювати звук навіть, коли увімкнено режим "Без звуку" або "Не турбувати".':
    'Play sound even when Silent or Do Not Disturb mode is enabled.',
  'Інше': 'Other',
  'Сховано': 'Hidden',
  'Показано': 'Shown',
  'Політика конфіденційності': 'Privacy Policy',

  // Schedule & Templates
  'Розклад тижня': 'Weekly Schedule',
  'Календар життя': 'Life Calendar',
  'День': 'Day',
  'Тиждень': 'Week',
  'Місяць': 'Month',
  'Рік': 'Year',
  'Пн': 'Mo',
  'Вт': 'Tu',
  'Ср': 'We',
  'Чт': 'Th',
  'Пт': 'Fr',
  'Сб': 'Sa',
  'Нд': 'Su',
  'Глибокий фокус': 'Deep Focus',
  '+ Додати завдання': '+ Add Task',
  '+ ДОДАТИ ЗАВДАННЯ': '+ ADD TASK',
  'Зберегти день як шаблон': 'Save Day as Template',
  'ЗБЕРЕГТИ ДЕНЬ ЯК ШАБЛОН': 'SAVE DAY AS TEMPLATE',
  'Попереду': 'Upcoming',
  'Виконані': 'Completed',
  'Шаблони': 'Templates',
  'Шаблони розкладу': 'Schedule Templates',
  'Обери сценарій дня або створи власний шаблон': 'Choose a day scenario or create your own template',
  'День школяра': 'Student Day',
  'День роботяги': 'Workday',
  '+ Свій': '+ Custom',
  'Нове завдання': 'New Task',
  'Створити завдання': 'Create Task',
  'Назва завдання...': 'Task title...',

  // Life Calendar
  "«Пам'ятай про час: минуле вже не повернути, а кожен новий квадрат — це безцінна можливість наповнити життя змістом, капіталом та радістю.»":
    '«Remember time: the past can never be returned, and every new square is a priceless chance to fill life with meaning, capital, and joy.»',
  'Планувати сьогоднішній день': 'Plan Today',
  'Дата народження': 'Birth Date',
  'Орієнтир завершення': 'Target Lifespan',
  'Прожито': 'Lived',
  'Поточний': 'Current',
  'тиждень': 'week',
  'Залишилось': 'Remaining',
  'Матриця тижнів': 'Weeks Matrix',
  '1 клітинка = 1 тиждень': '1 cell = 1 week',
  'Натисни на майбутній тиждень у матриці — його можна обрати та заповнити завчасно або частково.':
    'Tap a future week in the matrix — you can select and plan it ahead of time.',
  'Прожитий тиждень': 'Past week',
  'Поточний [ЗАРАЗ]': 'Current [NOW]',
  'Запланований': 'Planned',
  'Майбутній тиждень': 'Future week',

  // Challenges tags & details
  '▸ Детальніше: як виконати та що зарахується': '▸ Details: how to complete & what counts',
  '▾ Сховати деталі': '▾ Hide details',
  '#без_грошей': '#free',
  '#наодинці': '#solo',
  '#потрібен_бюджет': '#budget',
  '#потрібна_компанія': '#with_friends',
  '#на_один_вечір': '#one_evening',
  '#на_вулиці': '#outdoors',

  // Notes & Tasks
  'Нотатки': 'Notes',
  'Задачі': 'Tasks',
  'Швидкі задачі': 'Quick Tasks',
  'Швидкі задачі на головній': 'Quick Tasks on Home',
  'Віджет у додатку': 'In-App Widget',
  'Швидкі задачі на головному екрані': 'Quick Tasks on Home Screen',
  'Галерея': 'Gallery',
  'Фото': 'Photo',
  'Відео': 'Video',
  'Голос': 'Voice',
  'Зафіксувати думку': 'Save Thought',
  'ЗАФІКСУВАТИ ДУМКУ': 'SAVE THOUGHT',
  'Заголовок нотатки...': 'Note title...',
  'ОБЕРІТЬ ПАПКУ (ДО 2):': 'CHOOSE FOLDER (UP TO 2):',
  '+ Додати': '+ Add',
  'Очистити всі': 'Clear all',
  'Видалити медіа?': 'Delete media?',

  // Challenges & Skill Tree
  'Життєві виклики': 'Life Challenges',
  'Дерево навичок': 'Skill Tree',
  'Список': 'List',
  '+ Свій виклик': '+ Custom Quest',
  'Додати свій виклик': 'Add Custom Challenge',
  'ЗАГАЛЬНИЙ ПРОГРЕС': 'TOTAL PROGRESS',
  'Загальний прогрес': 'Total Progress',
  'Випадковий': 'Random',
  'Початковий': 'Beginner',
  'Середній': 'Intermediate',
  'Складний': 'Hardcore',
  'Доступні': 'Available',
  'Мій маршрут': 'My Path',
  'Обери напрямок на колі': 'Pick a direction on the ring',
  'Усі теми': 'All Topics',
  'В процесі': 'In Progress',
  'Зберегти виклик': 'Save Challenge',
  'ЗБЕРЕГТИ ВИКЛИК': 'SAVE CHALLENGE',
  'Знайти квест на мапі...': 'Find quest on map...',
  'Пошук викликів...': 'Search challenges...',
  'Кулінарія': 'Cooking',
  'Тварини': 'Animals',
  'Гори': 'Mountains',
  'Подорожі': 'Travel',
  'Водіння': 'Driving',

  // Timers
  'Таймери': 'Timers',
  'Фокус і робота': 'Focus & Work',
  'Побут і кухня': 'Home & Kitchen',
  'Мої пресети': 'My Presets',
  'Таймер': 'Timer',
  'Секундомір': 'Stopwatch',
  'Скинути': 'Reset',
  'Старт': 'Start',
  'Пауза': 'Pause',
  'Хв': 'Min',
  'Сек': 'Sec',
  'Новий пресет таймера': 'New Timer Preset',
  'Назва інтервалу': 'Interval Name',
  'Наприклад, Читання 30 хв': 'e.g. Reading 30 min',
  'Хвилини': 'Minutes',
  'Секунди': 'Seconds',
  'Іконка пресету': 'Preset Icon',
  'Або встав свій емодзі...': 'Or paste your emoji...',
  'Зберегти пресет': 'Save Preset',
  'ЗБЕРЕГТИ ПРЕСЕТ': 'SAVE PRESET',
  'Стейк Medium': 'Medium Steak',
  'Паста Al Dente': 'Al Dente Pasta',
  'Яйця всмятку': 'Soft-Boiled Eggs',
  'Духовка / Овочі': 'Oven / Veggies',
  'Кава V60': 'V60 Coffee',
  'Тісто / Ферментація': 'Dough / Fermentation',
  'Ультрадіанний спринт 90 хв': 'Ultradian Sprint 90 min',
  'Коротка пауза / Перезавантаження 10 хв': 'Short Break / Reset 10 min',
  'Фокус-спринт 25 хв': 'Focus Sprint 25 min',

  // Store Frames (36)
  'Супер (1)': 'Super (1)',
  'Графіт': 'Graphite',
  'Срібло': 'Silver',
  'Бронза': 'Bronze',
  'Мідь': 'Copper',
  'Лаванда': 'Lavender',
  'Фіалка': 'Violet',
  'Слива': 'Plum',
  'Троянда': 'Rose',
  'Рубін': 'Ruby',
  'Бурштин': 'Amber',
  'Мед': 'Honey',
  'Лайм': 'Lime',
  'Смарагд': 'Emerald',
  'Нефрит': 'Jade',
  'Індиго': 'Indigo',
  'Обсидіан': 'Obsidian',
  'Перлина': 'Pearl',
  'Корал': 'Coral',
  'Шампань': 'Champagne',
  'Аметист': 'Amethyst',
  'Неон-Іскра': 'Neon Spark',
  'Сонячний спалах': 'Solar Flare',
  'Лісова магія': 'Forest Magic',
  'Кривавий місяць': 'Blood Moon',
  'Золото інків': 'Inca Gold',
  'Ультрафіолет': 'Ultraviolet',
  'Лавовий потік': 'Lava Flow',
  'Королівський оксамит': 'Royal Velvet',
  'Зоряний пил': 'Stardust',
  'Імператорський нефрит': 'Imperial Jade',
  'Фенікс відродження': 'Phoenix Rebirth',
  'Галактичний вихор': 'Galactic Vortex',
  'Алхімія часу': 'Time Alchemy',
  'Смарагдова буря': 'Emerald Storm',
  'Багряна корона': 'Crimson Crown',
  'Корона Вічності': 'Crown of Eternity',

  // Calculators & Cook vs Buy & Challenges Details
  '1. Виживання та кеш': '1. Survival & Cash',
  '2. Юніт-економіка': '2. Unit Economics',
  '3. SaaS і маркетплейси': '3. SaaS & Marketplaces',
  '4. Утримання та ріст': '4. Retention & Growth',
  '5. Оцінка та інвестиції': '5. Valuation & Funding',
  'Чистий Burn Rate': 'Net Burn Rate',
  'Runway (Запас міцності)': 'Runway (Cash Buffer)',
  'Точка беззбитковості (Гроші)': 'Break-Even (Revenue)',
  'Точка беззбитковості (Одиниці)': 'Break-Even (Units)',
  'Оборотний капітал (Working Capital)': 'Working Capital',
  'Покроковий рецепт та нотатки': 'Step-by-step recipe & notes',
  'Контекст і мета': 'Context & Goal',
  'Покроковий план': 'Step-by-Step Plan',
  'Підготовка:': 'Preparation:',
  'Практика:': 'Practice:',
  'Підтвердження:': 'Verification:',
  'Статус: перевірка підтвердження модератором': 'Status: moderator proof review',

  // Time Store
  'Магазин $TIME': '$TIME Store',
  'ОСНОВНІ РОЗДІЛИ МАГАЗИНУ': 'MAIN STORE SECTIONS',
  'Слоти та розширення функцій': 'Slots & Feature Expansions',
  'Міфічні рамки профілю': 'Mythic Profile Frames',
  'Теми та фони': 'Themes & Backgrounds',
  'Аватарка (36)': 'Avatar (36)',
  'Шапка (36)': 'Banner (36)',
  'Усі (36)': 'All (36)',
  'Базові (20)': 'Basic (20)',
  'Середні (10)': 'Medium (10)',
  'Рідкісні (5)': 'Rare (5)',
  'Супер-рідкісна (1)': 'Super-Rare (1)',
  'Базова': 'Basic',
  'Середня': 'Medium',
  'Рідкісна': 'Rare',
  'Супер-рідкісна': 'Super-Rare',
  'Приміряти': 'Try On',
  'Одягнено': 'Equipped',
  'Одягнути': 'Equip',
  'За рекламу': 'Watch Ad',
  'Реклама на сьогодні': 'Ads Today',

  // Cook vs Buy
  'Готувати vs Купити': 'Cook vs Buy',
  'Приготувати самому': 'Cook at Home',
  'Купити готове': 'Buy Ready-Made',
  '+ Додати інгредієнт': '+ Add Ingredient',
  '+ Додати магазин / купований продукт': '+ Add Store / Bought Item',
  'Зберегти розрахунок': 'Save Calculation',
  'Збережені страви': 'Saved Dishes',
  'Вихід (шт / порцій)': 'Yield (pcs / servings)',
  'Час готування (хв)': 'Prep Time (min)',
  'Шт / порцій': 'Pcs / Servings',
  'Час (хв)': 'Time (min)',

  // Recipe Vault
  '📖 Книга Рецептів': '📖 Recipe Vault',
  'Книга Рецептів': 'Recipe Vault',
  'Додати свій рецепт': 'Add Your Recipe',
  'Від проєкту': 'Official',
  'Мій рецепт': 'My Recipe',
  '✓ Відкрито': '✓ Unlocked',
  '📖 Читати рецепт': '📖 Read Recipe',
  '🛒 Інгредієнти': '🛒 Ingredients',
  '👨‍🍳 Покроковий рецепт': '👨‍🍳 Step-by-Step Instructions',
  '🍳 Порахувати вигоду (Готувати vs Купити)': '🍳 Calculate Savings (Cook vs Buy)',
  'Новий рецепт': 'New Recipe',
  'Редагувати рецепт': 'Edit Recipe',
  'Фото страви': 'Dish Photo',
  'Зробити фото': 'Take Photo',
  'Інгредієнти': 'Ingredients',
  'Покроковий рецепт': 'Step-by-Step Recipe',
  '💾 Зберегти рецепт': '💾 Save Recipe',
  'Видалити рецепт?': 'Delete recipe?',
  'Сніданки': 'Breakfasts',
  'Супи та бульйони': 'Soups & Broths',
  'Паста та локшина': 'Pasta & Noodles',
  "М'ясо та птиця": 'Meat & Poultry',
  'Риба та морепродукти': 'Fish & Seafood',
  'Салати та боули': 'Salads & Bowls',
  'Випічка та стрітфуд': 'Baking & Street Food',
  'Десерти та напої': 'Desserts & Drinks',
  'Світова кухня та вок': 'World Cuisine & Wok',
  'Швидкі вечері до 15 хв': 'Quick Dinners <15m',
  "Крафт, хліб та в'ялене": 'Craft, Bread & Cured',

  // Financial Flow & Calculators
  'Фінансовий потік': 'Financial Flow',
  'Центральний резервуар капіталу': 'Central Capital Reservoir',
  'Активні': 'Active',
  'У планах': 'Planned',
  'Активний': 'Active',
  'Дохід': 'Income',
  'Витрата': 'Expense',
  'Калькулятори': 'Calculators',
  'Мої розрахунки': 'My Calculations',

  // Time Capsule & History
  'Капсула часу': 'Time Capsule',
  'Мої капсули': 'My Capsules',
  '+ Створити нову': '+ Create New',
  '2. Одне слово-настрій (видно на конверті)': '2. One Mood Word (shown on envelope)',
  '3. Послання у майбутнє': '3. Message to the Future',
  'Запечатати капсулу часу': 'Seal Time Capsule',
  'ЗАПЕЧАТАТИ КАПСУЛУ ЧАСУ': 'SEAL TIME CAPSULE',
  'Історія життя': 'Life History',
  'Альбом твоїх спогадів': 'Album of your memories',
  'Усі спогади': 'All Memories',
  'Спогадів': 'Memories',
  'Фото / Відео': 'Photo / Video',
  'Голосових': 'Voice Notes',

  // Strategy 5x5
  'Стратегія 5×5': '5×5 Strategy',
  'Ретроспектива та зворотне планування': 'Retrospective & Backcasting',
  'Ретроспектива 5 років, U-карта та зворотне планування': '5-year retrospective, U-map & backcasting',
  'Горизонт 10 років': '10-Year Horizon',
  'Спуск у минуле → Підйом у майбутнє': 'Descend into the past → Rise into the future',
  'Почати шлях': 'Start Journey',
  'Інтро': 'Intro',
  'Карта': 'Map',
  'U-Карта 10 років': '10-Year U-Map',
  'Натисни на рік': 'Tap a year',
  'ВІЗІЯ (+5 РОКІВ)': 'VISION (+5 YEARS)',
  'СТРАТЕГІЯ (+3 РОКИ)': 'STRATEGY (+3 YEARS)',
  'ЦІЛІ НА РІК': '1-YEAR GOALS',
  '→ У розклад': '→ Schedule',
  'Закріплено на Головній (прибрати)': 'Pinned on Home (remove)',
  'Закріпити на Головній': 'Pin to Home',
  'Постер (PNG)': 'Poster (PNG)',
  'Запечатати +1 рік': 'Seal +1 Year',
  'Якір прогресу': 'Progress Anchor',
  'Я готовий проєктувати майбутнє →': 'Ready to design the future →',
  'Це твоя Візія (Головний орієнтир)': 'This is your Vision (North Star)',
  'Зворотна декомпозиція': 'Backcasting',
  'Ключова стратегія на 3 роки': 'Key 3-Year Strategy',
  'Цілі на найближчий рік': 'Goals for the Next Year',
  'Середовище': 'Environment',
  'Люди': 'People',
  'Справа': 'Work',
  'Додати ціль': 'Add Goal',
  'Свій тег': 'Custom Tag',

  // Habit Tracker
  'Трекер звичок': 'Habit Tracker',
  'Серії, Heatmap та відмова від шкідливих': 'Streaks, Heatmap & Quit Tracker',
  'Хороші': 'Good',
  'Відмова': 'Quit',
  'Ще немає звичок': 'No habits yet',
  'Натисни «+» зверху, щоб додати першу звичку та почати серію!': 'Tap "+" above to add your first habit and start a streak!',
  'Нова корисна звичка': 'New Good Habit',
  'Відмова від шкідливої звички': 'Quit a Bad Habit',
  '+ Створити звичку': '+ Create Habit',
  'На Головну': 'Pin to Home',
  'На Головній': 'Pinned on Home',
  'Експорт CSV': 'Export CSV',
  'Або встав свій емодзі (лише емодзі, без тексту)...': 'Or paste your emoji (emoji only)...',
  'Дата початку відмови (можна роки тому)': 'Quit start date (can be years ago)',
  'Зрив': 'Relapse',
  'Скинути таймер?': 'Reset timer?',
  'Сьогодні виконано': 'Done today',

  // Weekly Analytics
  'Аналітика тижня': 'Weekly Analytics',
  'Останні 7 днів': 'Last 7 days',
  'Підсумок від Хранителя Часу': 'Time Keeper Summary',
  'Виконано задач': 'Tasks Completed',
  'Баланс $TIME': '$TIME Balance',
  'Серія вогника': 'Flame Streak',
  'Графік виконаних задач': 'Completed Tasks Chart',
  'Прогрес серії за тиждень': 'Weekly Streak Progress',
  'Активність по модулях': 'Activity by Module',
  'Розклад і рецепти': 'Schedule & Recipes',
  'Нотатки та ідеї': 'Notes & Ideas',
  'Виконані звички (7 дн.)': 'Habits Done (7d)',
  'Стратегія 5×5 (цілі на рік)': '5×5 Strategy (1y Goals)',
  'Відмова від звичок (рекорд дн.)': 'Quit Streaks (Best Days)',
  'Капсули часу (запечатано)': 'Time Capsules (Sealed)',
  'Пройдені виклики': 'Completed Challenges',

  // Achievements & 54 Secret Artifacts
  '🔒 Закрито': '🔒 Locked',
  '🃏 Переглянути картку': '🃏 View Card',
  'Іскра Хроноса': 'Spark of Chronos',
  'Ключ Потоку': 'Key of Flow',
  'Кристал Фокусу': 'Crystal of Focus',
  'Компас Масштабу': 'Compass of Scale',
  'Печатка Майстра': 'Seal of the Master',
  'Натисни, щоб переглянути послання': 'Tap to view message',
  'Натисни, щоб отримати секретний сюрприз': 'Tap to claim secret surprise',
  'Сюрприз ✨': 'Surprise ✨',
  'Круто! ✨': 'Awesome! ✨',
  'Артефакт': 'Artifact',
  'Час настав! Відкрити капсулу': 'Time is up! Open capsule',
  'Лист із минулого відкрито': 'Letter from the past opened',

  // Home Jiggle Edit Mode & Test Ad
  'Редагування Головної': 'Edit Home Screen',
  'Готово ✓': 'Done ✓',
  '↺ Скинути': '↺ Reset',
  'Тестова реклама з винагородою': 'Rewarded Test Ad',
  '✓ Отримати нагороду та продовжити': '✓ Claim Reward & Continue',
  '✕ Забрати нагороду': '✕ Claim Reward'
};

// Pattern-based replacements for dynamic strings (numbers, counts, etc.)
const EN_PATTERNS: Array<[RegExp, string]> = [
  [/^([+-]\d+)\s*хв$/, '$1m'],
  [/^(\d{2}:\d{2})\s*хв$/, '$1 min'],
  [/^(\d+)\s*хв$/, '$1 min'],
  [/^(\d+)\s*порц\.$/, '$1 serv.'],
  [/^Список \((\d+\/\d+)\)$/, 'List ($1)'],
  [/^Усі \((\d+)\)$/, 'All ($1)'],
  [/^Відкриті \((\d+)\)$/, 'Unlocked ($1)'],
  [/^Мої \((\d+)\)$/, 'Mine ($1)'],
  [/^Нагорода:\s*/, 'Reward: '],
  [/^Чек \((.+)\)$/, 'Total ($1)'],
  [/^Пройдено:\s*/i, 'Completed: '],
  [/^⭐ Пройдено:\s*/i, '⭐ Completed: '],
  [/^Обрати за (.+)$/i, 'Choose for $1'],
  [/^🔒 Приховані нотатки \((\d+)\)$/, '🔒 Hidden Notes ($1)'],
  [/^Січень (\d{4})$/, 'January $1'],
  [/^Лютий (\d{4})$/, 'February $1'],
  [/^Березень (\d{4})$/, 'March $1'],
  [/^Квітень (\d{4})$/, 'April $1'],
  [/^Травень (\d{4})$/, 'May $1'],
  [/^Червень (\d{4})$/, 'June $1'],
  [/^Липень (\d{4})$/, 'July $1'],
  [/^Серпень (\d{4})$/, 'August $1'],
  [/^Вересень (\d{4})$/, 'September $1'],
  [/^Жовтень (\d{4})$/, 'October $1'],
  [/^Листопад (\d{4})$/, 'November $1'],
  [/^Грудень (\d{4})$/, 'December $1'],
  [/^Розблокувати за (\d+) \$TIME$/, 'Unlock for $1 $TIME'],
  [/^🔒 Розблокувати за (\d+) \$TIME$/, '🔒 Unlock for $1 $TIME'],
  [/^🔓 Розблокувати \((\d+) \$TIME\)$/, '🔓 Unlock ($1 $TIME)'],
  [/^Показати ще \((\d+) з (\d+)\)$/, 'Show more ($1 of $2)'],
  [/^🏪 Усі \((\d+)\)$/, '🏪 All ($1)'],
  [/^🔓 Відкриті \((\d+)\)$/, '🔓 Unlocked ($1)'],
  [/^👨‍🍳 Мої \((\d+)\)$/, '👨‍🍳 Mine ($1)'],
  [/^📋 Список \((\d+\/\d+)\)$/, '📋 List ($1)'],
  [/^🧭 Доступні \((\d+)\)$/, '🧭 Available ($1)'],
  [/^📚 Усі \((\d+)\)$/, '📚 All ($1)'],
  [/^⏱ (\d+) хв$/, '⏱ $1 min'],
  [/^🍽️ (\d+) порц\.$/, '🍽️ $1 serv.'],
  [/^(\d+) дн\.$/, '$1d'],
  [/^(\d+) день$/, '$1 day'],
  [/^(\d+)\s+ДЕНЬ СЕРІЇ$/i, '$1 DAY STREAK'],
  [/^Вогник горить · (\d+) дн\.$/, 'Flame is lit · $1d'],
  [/^Реєстрація:\s*(\d+)\s*р\.$/i, 'Joined: $1'],
  [/^Зараз \| (\d+) хв$/, 'Now | $1 min'],
  [/^Застосувати «(.+)»$/i, 'Apply «$1»'],
  [/^~?(\d+) років$/, '~$1 years'],
  [/^(\d+) год$/, '$1h'],
  [/^(\d+) днів$/, '$1d'],
  [/^До (\d+) рівня залишилось (\d+) XP$/, '$2 XP left to Level $1'],
  [/^Попереду \((\d+)\)$/, 'Upcoming ($1)'],
  [/^Виконані \((\d+)\)$/, 'Completed ($1)'],
  [/^Усі \((\d+)\)$/, 'All ($1)'],
  [/^Купити готове \((\d+)\)$/, 'Buy Ready-Made ($1)'],
  [/^Сума:/, 'Total:'],
  [/^Назва страви\.\.\.$/, 'Dish name...'],
  [/^Пошук рецепту.*$/, 'Search recipe (e.g. ramen, pasta, salmon)...'],
  [/^Пошук теми\.\.\.$/, 'Search topic...'],
  [/^\+ Своя тема\.\.\.$/, '+ Custom topic...'],
  [/^(\d{4})\s+рік$/i, '$1'],
  [/^(\d+)\s+завд\.$/i, '$1 tasks'],
  [/^\+1 за (\d+) \$TIME$/i, '+1 for $1 $TIME'],
  [/^Відкрито напрямок:\s*(.+)$/i, 'Direction opened: $1'],
  [/^Вигідніше вдома на (.+)$/i, 'Cheaper at home by $1'],
  [/^База збережених страв \((\d+)\)$/i, 'Saved Dishes ($1)'],
  [/^(.*)•\s*Реєстрація:\s*(\d+)\s*р\.$/i, '$1• Joined: $2'],
  [/^Рівневі бейджі \((\d+)\)$/i, 'Tiered Badges ($1)'],
  [/^Підрахунок в основній валюті:\s*(.+)$/i, 'Calculated in base currency: $1'],
  [/^Валюти і курс\s*(.*)$/i, 'Currencies & Rate $1'],
  [/^\+ Створити потік\s*(.*)$/i, '+ Create Stream $1'],
  [/^Заморозки вогника:\s*(.*)$/i, 'Streak freezes: $1'],
  [/^Оновлено о (.+)$/i, 'Updated at $1'],
  [/^Валюти та курс \((\d+) валют\)$/i, 'Currencies & Rates ($1 currencies)'],
  [/^Мої капсули \((\d+)\)$/i, 'My Capsules ($1)'],
  [/^(\d+\s*\/\s*\d+)\s*на міс\.$/i, '$1 / mo'],
  [/^(\d+\s*\/\s*[\d\s]+)\s*симв\.$/i, '$1 chars'],
  [/^Карток:\s*(.+)$/i, 'Cards: $1'],
  [/^Заблоковано\s*·\s*(.+)$/i, 'Locked · $1'],
  [/^Розблоковано\s*·\s*(.+)$/i, 'Unlocked · $1'],
  [
    /^Недостатньо \$TIME \(потрібно ще (\d+) \$TIME\)\. Виконуй завдання або запусти таймер фокусу!$/i,
    'Not enough $TIME (need $1 more $TIME). Complete tasks or start a focus timer!'
  ],
  [/^Рецепт «(.+)» відкрито назавжди!$/i, 'Recipe «$1» unlocked forever!'],
  [/^Розклад (\d{4}) року$/i, '$1 Schedule'],
  [/^Роки (\d+–\d+) \(пройдено\)$/i, 'Ages $1 (lived)'],
  [/^(\d+\/\d+)\s*прожито$/i, '$1 lived'],
  [/^(\d+(?:\.\d+)?)\s*год$/i, '$1h'],
  [/^Додано 2 потоки:\s*(.+)$/i, 'Added 2 streams: $1'],
  [/^Чек \((.+)\)$/i, 'Receipt ($1)'],
  [/^(.+)\s*₴\/шт$/i, '$1 ₴/pc'],
  [/^(.+)\s*₴\/год$/i, '$1 ₴/hr'],
  [
    /^Економія (.+) на партії \((.+) за шт\)\. Твій час на кухні окупився по ставці (.+) \/ год\.$/i,
    'Savings of $1 per batch ($2 per pc). Your kitchen time paid off at $3 / hr.'
  ],
  [
    /виділи орієнтовно (.+?) без відволікань і підготуй усе необхідне для «(.+?)»\./i,
    'set aside about $1 without distractions and prepare everything needed for «$2».'
  ],
  [
    /Це завдання розвиває напрямок «(.+?)» та відкриває доступ до наступних гілок і перехідних мостів у Дереві навичок\./i,
    'This task develops «$1» and unlocks the next branches and bridge nodes in the Skill Tree.'
  ],
  [/^Рівнів:\s*(\d+)\/(\d+)$/i, 'Levels: $1/$2'],
  [/^Відкрито рівнів:\s*(\d+)\/(\d+)$/i, 'Levels unlocked: $1/$2'],
  [/^Поточний прогрес:\s*(\d+)$/i, 'Current progress: $1'],
  [/^Рівень\s+([IVX]+|\d+)$/i, 'Level $1'],
  [/^Картка рівня\s+([IVX]+|\d+)$/i, 'Level $1 Card'],
  [/^Таємна кнопка #(\d+) відкрита!$/i, 'Secret Box #$1 Unlocked!'],
  [/^Таємна кнопка #(\d+)$/i, 'Secret Box #$1'],
  [/^Таємний артефакт #(\d+) \(отримано\)$/i, 'Secret Artifact #$1 (claimed)'],
  [/^Таємний артефакт #(\d+)$/i, 'Secret Artifact #$1'],
  [/^Дійди до рівня\s+([IVX]+|\d+), щоб відкрити$/i, 'Reach Level $1 to unlock'],
  [/^Артефакти ×(\d+)$/i, 'Artifacts ×$1'],
  [/^Хороші \((\d+)\)$/i, 'Good ($1)'],
  [/^Відмова \((\d+)\)$/i, 'Quit ($1)'],
  [/^До (\d{4}-\d{2}-\d{2})$/i, 'Until $1'],
  [/^Нагорода через (\d+) с$/i, 'Reward in $1s'],
  [/^Зачекай (\d+) с\.\.\.$/i, 'Wait $1s...'],
  [/^Бонус \+(\d+) \$TIME вже отримано$/i, 'Bonus +$1 $TIME already claimed'],
  [/^\+(\d+) \$TIME нараховано!$/i, '+$1 $TIME credited!']
];

const EN_EXACT_LOWER: Record<string, string> = {};
for (const [k, v] of Object.entries(EN_EXACT)) {
  const norm = k.replace(/’/g, "'").toLowerCase();
  if (!(norm in EN_EXACT_LOWER)) EN_EXACT_LOWER[norm] = v;
}

function translateCore(trimmed: string): string {
  const norm = trimmed.replace(/’/g, "'");
  const exact = EN_EXACT[norm] ?? EN_EXACT[trimmed];
  if (exact !== undefined) return exact;

  const lower = EN_EXACT_LOWER[norm.toLowerCase()];
  if (lower !== undefined) return lower;

  for (const [rx, rep] of EN_PATTERNS) {
    if (rx.test(norm)) {
      return norm.replace(rx, rep);
    }
  }
  return trimmed;
}

export function translateUkToEn(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  const direct = translateCore(trimmed);
  if (direct !== trimmed) return raw.replace(trimmed, direct);

  // Strip leading emoji/symbol prefix (e.g. "📋 Список (0/1200)", "👁 Приміряти") and translate body
  const prefixMatch = trimmed.match(/^([^\p{L}\p{N}#+-]+\s*)(.+)$/u);
  if (prefixMatch) {
    const [, prefix, body] = prefixMatch;
    const translatedBody = translateCore(body.trim());
    if (translatedBody !== body.trim()) {
      return raw.replace(trimmed, `${prefix}${translatedBody}`);
    }
  }
  return raw;
}

const originalTextMap = new WeakMap<Text, string>();
const originalPlaceholderMap = new WeakMap<Element, string>();

const HAS_CYRILLIC = /[А-Яа-яІіЇїЄєҐґ]/;

function processNode(node: Node, isEn: boolean) {
  if (node.nodeType === Node.TEXT_NODE) {
    const textNode = node as Text;
    const current = textNode.nodeValue ?? '';
    if (!current.trim()) return;
    if (isEn) {
      // Never overwrite dynamic non-Cyrillic text nodes (numbers, counters, timers, English text)
      if (!HAS_CYRILLIC.test(current)) return;
      originalTextMap.set(textNode, current);
      const translated = translateUkToEn(current);
      if (translated !== current) {
        textNode.nodeValue = translated;
      }
    } else {
      const orig = originalTextMap.get(textNode);
      if (orig !== undefined && orig !== current) {
        textNode.nodeValue = orig;
      }
    }
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as Element;
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
    if (el.hasAttribute('placeholder')) {
      const ph = el.getAttribute('placeholder') ?? '';
      if (isEn) {
        if (!originalPlaceholderMap.has(el)) {
          originalPlaceholderMap.set(el, ph);
        }
        const source = originalPlaceholderMap.get(el) ?? ph;
        const translated = translateUkToEn(source);
        if (translated !== ph) el.setAttribute('placeholder', translated);
      } else {
        const orig = originalPlaceholderMap.get(el);
        if (orig !== undefined && orig !== ph) el.setAttribute('placeholder', orig);
      }
    }
    el.childNodes.forEach((child) => processNode(child, isEn));
  }
}

export function useAutoEnglishTranslator() {
  useEffect(() => {
    const apply = (code: SupportedLangCode) => {
      const isEn = code === 'en';
      if (document.body) processNode(document.body, isEn);
    };

    let currentLang = getAppLanguage();
    apply(currentLang);

    const observer = new MutationObserver((mutations) => {
      if (currentLang !== 'en') return;
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => processNode(n, true));
        } else if (m.type === 'characterData' && m.target) {
          processNode(m.target, true);
        }
      }
    });

    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }

    const onLangChanged = (e: Event) => {
      const next = (e as CustomEvent<SupportedLangCode>).detail ?? getAppLanguage();
      currentLang = next;
      apply(next);
    };
    window.addEventListener(APP_LANG_CHANGED_EVENT, onLangChanged);

    return () => {
      observer.disconnect();
      window.removeEventListener(APP_LANG_CHANGED_EVENT, onLangChanged);
    };
  }, []);
}
