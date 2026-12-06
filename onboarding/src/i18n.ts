export type AppLanguage = 'uk' | 'en';

export const TRANSLATIONS = {
  uk: {
    back: 'Назад',
    welcome: {
      continueBtn: 'Продовжити'
    },
    authChoice: {
      hasAccountTitle: 'Уже маєте обліковий запис?',
      loginBtn: 'Увійти',
      firstTimeTitle: 'Уперше в TIME CAPITAL?',
      startBtn: 'Розпочати'
    },
    login: {
      tagline: 'Кожна секунда має ціну',
      cardTitle: 'Вхід в акаунт',
      emailLabel: 'Ел. пошта',
      emailPlaceholder: 'you@example.com',
      emailError: 'Введи коректну електронну пошту',
      passwordLabel: 'Пароль',
      passwordPlaceholder: 'Твій пароль',
      passwordError: 'Введи пароль',
      showPassword: 'Показати пароль',
      hidePassword: 'Сховати пароль',
      submitBtn: 'Увійти в систему',
      noAccount: 'Немає акаунта?',
      startLink: 'Розпочати'
    },
    registration: {
      title: 'Створення акаунта',
      subtitle: 'Тут почнеться реєстрація. Перший крок додамо далі.'
    },
    honestQuestion: {
      eyebrow: 'Лічильник пішов',
      lead: 'Але перед тим, як ми почнемо, дай собі одну чесну відповідь.',
      question: 'Ти зараз реально живеш? Чи просто чекаєш, поки закінчиться день, рік, життя?',
      body: 'Твій головний капітал згорає. Ніхто не прийде тебе рятувати, і втрачені роки ніхто не поверне.',
      kicker: 'Лічильник пішов.',
      cta: 'Взяти під контроль'
    },
    birthDate: {
      title: 'Скільки тобі років?',
      subtitle: 'Вкажи свою дату народження, щоб точно розрахувати капітал твого часу.',
      fieldLabel: 'Дата народження',
      placeholder: 'Обери дату народження',
      ageLabel: 'Твій вік:',
      yearsUk: (age: number) => {
        const mod10 = age % 10;
        const mod100 = age % 100;
        if (mod10 === 1 && mod100 !== 11) return `${age} рік`;
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${age} роки`;
        return `${age} років`;
      },
      continueBtn: 'Продовжити',
      dayCol: 'День',
      monthCol: 'Місяць',
      yearCol: 'Рік',
      cancelBtn: 'Скасувати',
      confirmBtn: 'Підтвердити'
    },
    nameStep: {
      title: 'Укажи своє ім’я',
      subtitle: 'Як до тебе звертатися в системі?',
      firstNamePlaceholder: 'Ім’я',
      lastNamePlaceholder: 'Прізвище',
      nicknamePlaceholder: 'Нікнейм',
      errorEmpty: 'Введи ім’я та прізвище, щоб продовжити',
      continueBtn: 'Продовжити',
      legalPrefix: 'Продовжуючи в TIME CAPITAL, ти приймаєш наші',
      terms: 'Умови',
      and: 'та',
      privacy: 'Політику конфіденційності'
    },
    emailStep: {
      title: 'Яка твоя електронна пошта?',
      subtitle: 'Щоб зберегти профіль і капітал часу на всіх пристроях.',
      emailPlaceholder: 'you@example.com',
      emailError: 'Введи коректну електронну пошту',
      continueBtn: 'Продовжити',
      orDivider: 'або',
      googleBtn: 'Увійти через Google'
    },
    passwordStep: {
      title: 'Створи пароль',
      subtitle: 'Мінімум 8 символів для захисту твого акаунта.',
      placeholder: 'Пароль',
      tooShortError: 'Пароль має містити щонайменше 8 символів',
      showPassword: 'Показати пароль',
      hidePassword: 'Сховати пароль',
      continueBtn: 'Продовжити'
    },
    lifeWeeksStep: {
      title: 'Давай подивимось, скільки тижнів у тебе залишилось',
      statLine:
        'Середня очікувана тривалість життя: 73,3 року (з них у повному здоров’ї людина проживає в середньому 62,8 року).',
      question: 'Як ти гадаєш, до скількох ти проживеш?',
      sliderLabel: 'Очікувана тривалість життя',
      yearsSuffix: 'років',
      fromAgeLabel: 'Відлік від',
      ageUnit: 'р.',
      remainingUntil: 'Залишилось до',
      weeksUnit: 'тиж.',
      warningPrefix: 'Стільки тижнів тобі залишилось жити',
      warningSuffix: '! Не витрачай свій час.',
      cta: 'Прийняти правила гри →'
    },
    firstNoteIntro: {
      title: 'Давайте додамо першу нотатку',
      continueBtn: 'Продовжити'
    },
    firstNoteStep: {
      title: 'Нотатки',
      subtitle: 'Текст, скріншоти, фото та голос',
      tagsHeader: 'ОБЕРІТЬ ПАПКУ:',
      customTagsHint: 'Власні папки',
      tags: ['Бізнес ідеї', 'Виписки', 'Терміново', 'Навчання', 'Здоровʼя'],
      addTagBtn: '+ Додати',
      newTagPlaceholder: 'Назва папки...',
      photoChip: '+ Фото',
      placeholder: 'Запиши інсайт, важливу думку, план або список справ...',
      charsUnit: 'симв.',
      galleryBtn: 'Галерея',
      cameraBtn: 'Фото / Відео',
      voiceBtn: 'Голос',
      submitBtn: 'Зафіксувати думку',
      pinnedBadge: 'Закріплено',
      emptyError: 'Напиши хоча б кілька слів, щоб зберегти нотатку',
      tourSkip: 'Пропустити',
      tourNext: 'Далі →',
      tourStepOf: 'Підказка',
      tourSteps: {
        tagsTitle: '1. Папки для нотаток',
        tagsDesc:
          'Папки будуть використовуватись далі в проєкті для сортування твоїх нотаток. Натисни на будь-яку папку, щоб продовжити.',
        toolbarTitle: '2. Панель швидких дій',
        toolbarDesc:
          'Тут можна вставити чекбокс (☑), список (≡), заголовок (H2), час (🕒) або закріпити нотатку (📌). Натисни будь-яку іконку!',
        editorTitle: '3. Поле твоєї думки',
        editorDesc:
          'Запиши сюди першу думку, ціль або ідею, яку не хочеш загубити.',
        mediaTitle: '4. Фото, відео та голос',
        mediaDesc:
          'Можеш швидко прикріпити файл із галереї, зняти фото/відео або записати голос. Натисни будь-яку кнопку або «Далі».',
        submitTitle: '5. Збереження нотатки',
        submitDesc:
          'Усе готово! Натисни «Зафіксувати думку», щоб створити свою першу нотатку.'
      }
    },
    firstNoteReward: {
      title: 'Першу думку зафіксовано!',
      subtitle: 'Твій капітал часу почав працювати на тебе.',
      levelLabel: 'РІВЕНЬ',
      levelValue: 'Lvl 1',
      xpLabel: 'НАГОРОДА',
      xpValue: '+100 XP',
      claimBtn: 'Отримати бали'
    },
    streakStep: {
      dayStreak: 'ДЕНЬ СЕРІЇ',
      title: 'Вітаємо! Вогник дня запалено!',
      subtitle: 'Заходь щодня, щоб серія зростала. Можеш заздалегідь купити заморозку на випадок пропуску.',
      weekHeader: 'ОСТАННІ 7 ДНІВ ВОГНЮ',
      weekdays: ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
      continueBtn: 'Продовжити серію!'
    },
    timeRewardStep: {
      titlePrefix: 'Твій стартовий бонус —',
      amount: '50 $TIME!',
      titleSuffix: '',
      desc: 'За Долар-тайми можна купувати в магазині різні штуки: заморозки, теми та бонуси.',
      continueBtn: 'Продовжити'
    },
    widgetStep: {
      title: 'Стежте за своєю серією просто з головного екрана!',
      widgetLabel: 'ДЕНЬ СЕРІЇ',
      continueBtn: 'Продовжити',
      laterBtn: 'Можливо, пізніше'
    },
    referralStep: {
      question: 'Звідки ви дізнались про TIME CAPITAL?',
      options: [
        { id: 'friends', label: 'Друзі', icon: '👥' },
        { id: 'ads', label: 'Реклама', icon: '📣' },
        { id: 'threads', label: 'Threads', icon: '🧵' },
        { id: 'instagram', label: 'Instagram', icon: '📸' },
        { id: 'custom', label: 'Свій варіант', icon: '✍️' }
      ],
      customPlaceholder: 'Напиши свій варіант...',
      continueBtn: 'Продовжити'
    },
    profileCreatedStep: {
      title: 'Вітаємо! Ваш профіль успішно створено.',
      continueBtn: 'Продовжити'
    }
  },
  en: {
    back: 'Back',
    welcome: {
      continueBtn: 'Continue'
    },
    authChoice: {
      hasAccountTitle: 'Already have an account?',
      loginBtn: 'Log in',
      firstTimeTitle: 'First time in TIME CAPITAL?',
      startBtn: 'Get started'
    },
    login: {
      tagline: 'Every second has a price',
      cardTitle: 'Sign in',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      emailError: 'Enter a valid email address',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Your password',
      passwordError: 'Enter your password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      submitBtn: 'Sign in',
      noAccount: "Don't have an account?",
      startLink: 'Get started'
    },
    registration: {
      title: 'Create account',
      subtitle: 'Registration starts here. We will add the first step next.'
    },
    honestQuestion: {
      eyebrow: 'The clock is ticking',
      lead: 'Before we begin, give yourself one honest answer.',
      question: 'Are you actually living right now? Or just waiting for the day, the year, your life to pass?',
      body: 'Your core capital is burning away. Nobody is coming to save you, and lost years never come back.',
      kicker: 'The counter has started.',
      cta: 'Take control'
    },
    birthDate: {
      title: 'How old are you?',
      subtitle: 'Enter your birth date so we can calculate your exact time capital.',
      fieldLabel: 'Birth date',
      placeholder: 'Select birth date',
      ageLabel: 'Your age:',
      yearsUk: (age: number) => `${age} years`,
      continueBtn: 'Continue',
      dayCol: 'Day',
      monthCol: 'Month',
      yearCol: 'Year',
      cancelBtn: 'Cancel',
      confirmBtn: 'Confirm'
    },
    nameStep: {
      title: 'Enter your name',
      subtitle: 'How should we address you in the system?',
      firstNamePlaceholder: 'First name',
      lastNamePlaceholder: 'Last name',
      nicknamePlaceholder: 'Nickname',
      errorEmpty: 'Enter your first and last name to continue',
      continueBtn: 'Continue',
      legalPrefix: 'By continuing in TIME CAPITAL, you agree to our',
      terms: 'Terms',
      and: 'and',
      privacy: 'Privacy Policy'
    },
    emailStep: {
      title: 'What is your email?',
      subtitle: 'To save your profile and time capital across devices.',
      emailPlaceholder: 'you@example.com',
      emailError: 'Enter a valid email address',
      continueBtn: 'Continue',
      orDivider: 'or',
      googleBtn: 'Continue with Google'
    },
    passwordStep: {
      title: 'Create a password',
      subtitle: 'At least 8 characters to protect your account.',
      placeholder: 'Password',
      tooShortError: 'Password must be at least 8 characters',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      continueBtn: 'Continue'
    },
    lifeWeeksStep: {
      title: "Let's see how many weeks you have left",
      statLine:
        'Average life expectancy is 73.3 years (with an average of 62.8 years lived in full health).',
      question: 'How many years do you think you will live?',
      sliderLabel: 'Expected lifespan',
      yearsSuffix: 'years',
      fromAgeLabel: 'Counting from',
      ageUnit: 'y.',
      remainingUntil: 'Remaining until',
      weeksUnit: 'wks',
      warningPrefix: 'This is how many weeks you have left to live',
      warningSuffix: "! Don't waste your time.",
      cta: 'Accept the rules →'
    },
    firstNoteIntro: {
      title: "Let's add your first note",
      continueBtn: 'Continue'
    },
    firstNoteStep: {
      title: 'Notes',
      subtitle: 'Text, screenshots, photos & voice',
      tagsHeader: 'CHOOSE A TAG OR CATEGORY:',
      customTagsHint: 'Custom: 0/2 | ∞',
      tags: ['Idea', 'Urgent', 'Business', 'Study', 'List'],
      addTagBtn: '+ Add',
      newTagPlaceholder: 'Tag name...',
      photoChip: '+ Photo',
      placeholder: 'Write down an insight, key thought, plan, or to-do list...',
      charsUnit: 'chars',
      galleryBtn: 'Gallery',
      cameraBtn: 'Photo / Video',
      voiceBtn: 'Voice',
      submitBtn: 'Capture thought',
      pinnedBadge: 'Pinned',
      emptyError: 'Write at least a few words to save your note',
      tourSkip: 'Skip tips',
      tourNext: 'Next →',
      tourStepOf: 'Tip',
      tourSteps: {
        tagsTitle: '1. Tags & categories',
        tagsDesc:
          'Tags organize your thoughts instantly. Tap any tag (e.g. # Idea) to continue.',
        toolbarTitle: '2. Quick formatting bar',
        toolbarDesc:
          'Insert a checkbox (☑), list (≡), heading (H2), timestamp (🕒), or pin your note (📌). Tap any icon!',
        editorTitle: '3. Your thought space',
        editorDesc:
          'Type your first thought, goal, or idea you want to capture.',
        mediaTitle: '4. Photos, video & voice',
        mediaDesc:
          'Attach an image from gallery, shoot photo/video, or record a voice memo. Tap any button or "Next".',
        submitTitle: '5. Save your note',
        submitDesc:
          'All set! Tap "Capture thought" to save your first note.'
      }
    },
    firstNoteReward: {
      title: 'First thought captured!',
      subtitle: 'Your time capital is now working for you.',
      levelLabel: 'LEVEL',
      levelValue: 'Lvl 1',
      xpLabel: 'REWARD',
      xpValue: '+100 XP',
      claimBtn: 'Claim points'
    },
    streakStep: {
      dayStreak: 'DAY STREAK',
      title: 'Congrats! Daily flame is lit!',
      subtitle: 'Come back every day to grow your streak. You can buy a streak freeze in advance.',
      weekHeader: 'LAST 7 DAYS OF FLAME',
      weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
      continueBtn: 'Continue streak!'
    },
    timeRewardStep: {
      titlePrefix: 'Your starter bonus —',
      amount: '50 $TIME!',
      titleSuffix: '',
      desc: 'You can spend Dollar-Times in the shop on streak freezes, themes, and boosts.',
      continueBtn: 'Continue'
    },
    widgetStep: {
      title: 'Track your streak right from your home screen!',
      widgetLabel: 'DAY STREAK',
      continueBtn: 'Continue',
      laterBtn: 'Maybe later'
    },
    referralStep: {
      question: 'How did you hear about TIME CAPITAL?',
      options: [
        { id: 'friends', label: 'Friends', icon: '👥' },
        { id: 'ads', label: 'Ads', icon: '📣' },
        { id: 'threads', label: 'Threads', icon: '🧵' },
        { id: 'instagram', label: 'Instagram', icon: '📸' },
        { id: 'custom', label: 'Other', icon: '✍️' }
      ],
      customPlaceholder: 'Type your answer...',
      continueBtn: 'Continue'
    },
    profileCreatedStep: {
      title: 'Congratulations! Your profile has been created.',
      continueBtn: 'Continue'
    }
  }
} as const;
