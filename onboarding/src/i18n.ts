export type AppLanguage = 'uk' | 'en' | 'ja';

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
  },
  ja: {
    back: '戻る',
    welcome: {
      continueBtn: '続ける'
    },
    authChoice: {
      hasAccountTitle: 'すでにアカウントをお持ちですか？',
      loginBtn: 'ログイン',
      firstTimeTitle: 'TIME CAPITAL は初めてですか？',
      startBtn: 'はじめる'
    },
    login: {
      tagline: 'すべての1秒に価値がある',
      cardTitle: 'アカウントにログイン',
      emailLabel: 'メールアドレス',
      emailPlaceholder: 'you@example.com',
      emailError: '有効なメールアドレスを入力してください',
      passwordLabel: 'パスワード',
      passwordPlaceholder: 'パスワードを入力',
      passwordError: 'パスワードを入力してください',
      showPassword: 'パスワードを表示',
      hidePassword: 'パスワードを隠す',
      submitBtn: 'ログイン',
      noAccount: 'アカウントをお持ちでないですか？',
      startLink: 'はじめる'
    },
    registration: {
      title: 'アカウント作成',
      subtitle: 'ここから登録が始まります。最初のステップに進みましょう。'
    },
    honestQuestion: {
      eyebrow: 'カウントダウン開始',
      lead: '始める前に、自分に1つだけ正直に答えてみてください。',
      question: '今、本当に生きていますか？それとも、ただ1日・1年・人生が過ぎるのを待っているだけですか？',
      body: 'あなたの最大の資本は燃え続けています。誰も助けには来ないし、失った歳月は二度と戻りません。',
      kicker: 'タイマーは動き出しました。',
      cta: '主導権を握る'
    },
    birthDate: {
      title: 'あなたは何歳ですか？',
      subtitle: '時間の資本を正確に計算するため、生年月日を入力してください。',
      fieldLabel: '生年月日',
      placeholder: '生年月日を選択',
      ageLabel: 'あなたの年齢：',
      yearsUk: (age: number) => `${age}歳`,
      continueBtn: '続ける',
      dayCol: '日',
      monthCol: '月',
      yearCol: '年',
      cancelBtn: 'キャンセル',
      confirmBtn: '決定'
    },
    nameStep: {
      title: 'お名前を入力してください',
      subtitle: 'システム内でどのようにお呼びしましょうか？',
      firstNamePlaceholder: '名',
      lastNamePlaceholder: '姓',
      nicknamePlaceholder: 'ニックネーム',
      errorEmpty: '続けるには姓名を入力してください',
      continueBtn: '続ける',
      legalPrefix: 'TIME CAPITAL を続けることで、当社の',
      terms: '利用規約',
      and: 'および',
      privacy: 'プライバシーポリシーに同意したことになります'
    },
    emailStep: {
      title: 'メールアドレスを入力してください',
      subtitle: 'プロフィールと時間資本をすべてのデバイスで同期します。',
      emailPlaceholder: 'you@example.com',
      emailError: '有効なメールアドレスを入力してください',
      continueBtn: '続ける',
      orDivider: 'または',
      googleBtn: 'Google でログイン'
    },
    passwordStep: {
      title: 'パスワードを作成',
      subtitle: 'アカウント保護のため、8文字以上で設定してください。',
      placeholder: 'パスワード',
      tooShortError: 'パスワードは8文字以上で入力してください',
      showPassword: 'パスワードを表示',
      hidePassword: 'パスワードを隠す',
      continueBtn: '続ける'
    },
    lifeWeeksStep: {
      title: '残された週数を見てみましょう',
      statLine:
        '平均寿命は73.3歳（そのうち健康に過ごせる期間は約62.8年）と言われています。',
      question: 'あなたは何歳まで生きると思いますか？',
      sliderLabel: '目標寿命',
      yearsSuffix: '歳',
      fromAgeLabel: '起点',
      ageUnit: '歳',
      remainingUntil: '残り（〜',
      weeksUnit: '週',
      warningPrefix: 'これがあなたに残された週数です',
      warningSuffix: '！時間を無駄にしないでください。',
      cta: 'ゲームのルールを受け入れる →'
    },
    firstNoteIntro: {
      title: '最初のメモを追加しましょう',
      continueBtn: '続ける'
    },
    firstNoteStep: {
      title: 'メモ',
      subtitle: 'テキスト・スクショ・写真・音声',
      tagsHeader: 'フォルダを選択：',
      customTagsHint: 'カスタムフォルダ',
      tags: ['ビジネスアイデア', '抜き書き', '緊急', '学習', '健康'],
      addTagBtn: '+ 追加',
      newTagPlaceholder: 'フォルダ名...',
      photoChip: '+ 写真',
      placeholder: '気づき、大切な考え、計画やToDoリストを書き留めよう...',
      charsUnit: '文字',
      galleryBtn: 'ギャラリー',
      cameraBtn: '写真 / 動画',
      voiceBtn: '音声',
      submitBtn: 'アイデアを保存',
      pinnedBadge: 'ピン留め',
      emptyError: '保存するには何か少し入力してください',
      tourSkip: 'スキップ',
      tourNext: '次へ →',
      tourStepOf: 'ガイド',
      tourSteps: {
        tagsTitle: '1. メモのフォルダ',
        tagsDesc:
          'フォルダはメモを整理するために使います。いずれかのフォルダをタップして進みましょう。',
        toolbarTitle: '2. クイックアクションバー',
        toolbarDesc:
          'チェックボックス (☑)、リスト (≡)、見出し (H2)、時刻 (🕒)、ピン留め (📌) を追加できます。いずれかのアイコンをタップ！',
        editorTitle: '3. メモ入力エリア',
        editorDesc:
          '忘れたくない最初のアイデアや目標をここに書いてみましょう。',
        mediaTitle: '4. 写真・動画・音声',
        mediaDesc:
          'ギャラリーから添付したり、写真・動画や音声を録音できます。いずれかのボタンか「次へ」をタップ。',
        submitTitle: '5. メモを保存',
        submitDesc:
          '準備完了！「アイデアを保存」をタップして最初のメモを作成しましょう。'
      }
    },
    firstNoteReward: {
      title: '最初のアイデアを記録しました！',
      subtitle: 'あなたの時間資本が動き出しました。',
      levelLabel: 'レベル',
      levelValue: 'Lvl 1',
      xpLabel: '報酬',
      xpValue: '+100 XP',
      claimBtn: 'ポイントを受け取る'
    },
    streakStep: {
      dayStreak: '連続記録',
      title: 'おめでとうございます！炎が灯りました！',
      subtitle: '毎日ログインして連続記録を伸ばしましょう。お休みに備えてフリーズを購入することもできます。',
      weekHeader: '直近7日間の記録',
      weekdays: ['日', '月', '火', '水', '木', '金', '土'],
      continueBtn: '連続記録を続ける！'
    },
    timeRewardStep: {
      titlePrefix: 'スタートボーナス —',
      amount: '50 $TIME!',
      titleSuffix: '',
      desc: '$TIME を使うと、ストアでフリーズやテーマ、ボーナスなどのアイテムを購入できます。',
      continueBtn: '続ける'
    },
    widgetStep: {
      title: 'ホーム画面からそのまま連続記録をチェック！',
      widgetLabel: '連続記録',
      continueBtn: '続ける',
      laterBtn: 'あとで'
    },
    referralStep: {
      question: 'TIME CAPITAL をどこで知りましたか？',
      options: [
        { id: 'friends', label: '友達', icon: '👥' },
        { id: 'ads', label: '広告', icon: '📣' },
        { id: 'threads', label: 'Threads', icon: '🧵' },
        { id: 'instagram', label: 'Instagram', icon: '📸' },
        { id: 'custom', label: 'その他', icon: '✍️' }
      ],
      customPlaceholder: '回答を入力...',
      continueBtn: '続ける'
    },
    profileCreatedStep: {
      title: 'おめでとうございます！プロフィールが作成されました。',
      continueBtn: '続ける'
    }
  }
} as const;
