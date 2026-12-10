import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppLanguage, TRANSLATIONS } from './i18n';
import { getAppLanguage, setAppLanguage } from '../../src/utils/appLanguage';
import { OnboardingHeader } from './components/OnboardingHeader';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { AuthChoiceScreen } from './screens/AuthChoiceScreen';
import { HonestQuestionScreen } from './screens/HonestQuestionScreen';
import { BirthDateScreen } from './screens/BirthDateScreen';
import { NameScreen } from './screens/NameScreen';
import { EmailScreen } from './screens/EmailScreen';
import { PasswordScreen } from './screens/PasswordScreen';
import { LifeWeeksScreen } from './screens/LifeWeeksScreen';
import { FirstNoteDraft, FirstNoteScreen } from './screens/FirstNoteScreen';
import { FirstTaskScreen } from './screens/FirstTaskScreen';
import { FirstNoteRewardScreen } from './screens/FirstNoteRewardScreen';
import { StreakScreen } from './screens/StreakScreen';
import { TimeCurrencyRewardScreen } from './screens/TimeCurrencyRewardScreen';
import { WidgetPromptScreen } from './screens/WidgetPromptScreen';
import { ReferralSourceScreen } from './screens/ReferralSourceScreen';
import { ProfileCreatedScreen } from './screens/ProfileCreatedScreen';
import { LoginScreen } from './screens/LoginScreen';
import { RegistrationStartScreen } from './screens/RegistrationStartScreen';
import { LegalModal, type LegalTab } from '../../src/components/LegalModal';
import { isSupabaseConfigured, signInWithOAuthProvider } from '../../src/utils/supabaseClient';

type ScreenId =
  | 'welcome'
  | 'authChoice'
  | 'honestQuestion'
  | 'birthDate'
  | 'name'
  | 'email'
  | 'password'
  | 'lifeWeeks'
  | 'firstNote'
  | 'firstTask'
  | 'firstNoteReward'
  | 'streak'
  | 'timeReward'
  | 'widgetPrompt'
  | 'referral'
  | 'profileCreated'
  | 'login'
  | 'registration';

const LANG_STORAGE_KEY = 'tc3_lang';

function readInitialLang(): AppLanguage {
  try {
    const appLang = getAppLanguage();
    if (appLang === 'ja' || appLang === 'en' || appLang === 'uk') return appLang;
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ja' || saved === 'en' || saved === 'uk') return saved;
    return 'uk';
  } catch {
    return 'uk';
  }
}

const STEP_PROGRESS: Partial<Record<ScreenId, number>> = {
  honestQuestion: 8,
  birthDate: 15,
  name: 23,
  email: 31,
  password: 38,
  lifeWeeks: 46,
  firstNote: 54,
  firstTask: 62,
  firstNoteReward: 69,
  streak: 77,
  timeReward: 85,
  widgetPrompt: 92,
  referral: 100,
  registration: 100
};

export interface OnboardingResult {
  firstName: string;
  lastName: string;
  nickname: string;
  email: string;
  password?: string;
  xp: number;
  timeBalance: number;
  wantStreakWidget?: boolean;
}

export default function App({
  onFinishOnboarding
}: {
  onFinishOnboarding?: (result: OnboardingResult) => void;
} = {}) {
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [lang, setLang] = useState<AppLanguage>(readInitialLang);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const [birthDate, setBirthDate] = useState<string>(
    () => localStorage.getItem('tc3_birth_date') || '2003-02-02'
  );
  const updateBirthDate = (val: string) => {
    setBirthDate(val);
    try {
      localStorage.setItem('tc3_birth_date', val);
    } catch {
      // ignore
    }
  };
  const [lifeExpectancy, setLifeExpectancy] = useState<number>(73);
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [nickname, setNickname] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [authMethod, setAuthMethod] = useState<'email' | 'google'>('email');
  const [savedNotes, setSavedNotes] = useState<FirstNoteDraft[]>([]);
  const [xp, setXp] = useState<number>(0);
  const [timeBalance, setTimeBalance] = useState<number>(0);
  const [wantStreakWidget, setWantStreakWidget] = useState(false);
  const [referralSource, setReferralSource] = useState<string>('');
  const [showFirstNotePrompt, setShowFirstNotePrompt] = useState(false);

  const handleChangeLang = (next: AppLanguage) => {
    setLang(next);
    setAppLanguage(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        lang={lang}
        onChangeLang={handleChangeLang}
        onContinue={() => setScreen('authChoice')}
      />
    );
  }

  if (screen === 'authChoice') {
    return (
      <AuthChoiceScreen
        lang={lang}
        onBack={() => setScreen('welcome')}
        onLogin={() => setScreen('login')}
        onStartRegistration={() => setScreen('honestQuestion')}
      />
    );
  }

  if (screen === 'login') {
    return (
      <LoginScreen
        lang={lang}
        onBack={() => setScreen('authChoice')}
        onGoRegistration={() => setScreen('honestQuestion')}
        onQuickLogin={(loginEmail) => {
          onFinishOnboarding?.({
            firstName: firstName || 'Віктор',
            lastName: lastName || 'Малєєв',
            nickname: nickname || 'timecapital',
            email: loginEmail,
            xp: Math.max(xp, 100),
            timeBalance: Math.max(timeBalance, 50),
            wantStreakWidget: true
          });
        }}
      />
    );
  }

  // Persistent shell for all "First time in TIME CAPITAL" steps so the progress bar animates smoothly
  const progressPct = STEP_PROGRESS[screen] ?? 16;

  const handleStepBack = () => {
    switch (screen) {
      case 'honestQuestion':
        setScreen('authChoice');
        break;
      case 'birthDate':
        setScreen('honestQuestion');
        break;
      case 'name':
        setScreen('birthDate');
        break;
      case 'email':
        setScreen('name');
        break;
      case 'password':
        setScreen('email');
        break;
      case 'lifeWeeks':
        setScreen(authMethod === 'google' ? 'email' : 'password');
        break;
      case 'firstNote':
        setScreen('lifeWeeks');
        break;
      case 'firstTask':
        setScreen('firstNote');
        break;
      case 'firstNoteReward':
        setScreen('firstTask');
        break;
      case 'streak':
        setScreen('firstNoteReward');
        break;
      case 'timeReward':
        setScreen('streak');
        break;
      case 'widgetPrompt':
        setScreen('timeReward');
        break;
      case 'referral':
        setScreen('widgetPrompt');
        break;
      case 'profileCreated':
        setScreen('referral');
        break;
      case 'registration':
        setScreen('profileCreated');
        break;
    }
  };

  return (
    <main className="tc-screen">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {screen !== 'profileCreated' && (
        <OnboardingHeader
          onBack={handleStepBack}
          progressPct={progressPct}
          backLabel={TRANSLATIONS[lang].back}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-1 flex-col overflow-hidden"
        >
          {screen === 'honestQuestion' && (
            <HonestQuestionScreen
              lang={lang}
              onTakeControl={() => setScreen('birthDate')}
            />
          )}
          {screen === 'birthDate' && (
            <BirthDateScreen
              lang={lang}
              birthDate={birthDate}
              onChangeBirthDate={updateBirthDate}
              onContinue={() => setScreen('name')}
            />
          )}
          {screen === 'name' && (
            <NameScreen
              lang={lang}
              firstName={firstName}
              lastName={lastName}
              nickname={nickname}
              onChangeFirstName={setFirstName}
              onChangeLastName={setLastName}
              onChangeNickname={setNickname}
              onContinue={() => setScreen('email')}
            />
          )}
          {screen === 'email' && (
            <EmailScreen
              lang={lang}
              email={email}
              onChangeEmail={setEmail}
              onContinueWithEmail={() => {
                setAuthMethod('email');
                setScreen('password');
              }}
              onContinueWithGoogle={() => {
                setAuthMethod('google');
                if (isSupabaseConfigured) {
                  signInWithOAuthProvider('google').catch(() => {});
                }
                setScreen('lifeWeeks');
              }}
            />
          )}
          {screen === 'password' && (
            <PasswordScreen
              lang={lang}
              password={password}
              onChangePassword={setPassword}
              onContinue={() => setScreen('lifeWeeks')}
            />
          )}
          {screen === 'lifeWeeks' && (
            <LifeWeeksScreen
              lang={lang}
              birthDate={birthDate}
              lifeExpectancy={lifeExpectancy}
              onChangeLifeExpectancy={setLifeExpectancy}
              onContinue={() => setShowFirstNotePrompt(true)}
            />
          )}
          {screen === 'firstNote' && (
            <FirstNoteScreen
              lang={lang}
              onSaveNote={(note) => {
                setSavedNotes((prev) => [note, ...prev]);
                setScreen('firstTask');
              }}
            />
          )}
          {screen === 'firstTask' && (
            <FirstTaskScreen
              onCompleteTask={() => {
                setScreen('firstNoteReward');
              }}
            />
          )}
          {screen === 'firstNoteReward' && (
            <FirstNoteRewardScreen
              lang={lang}
              onClaim={() => {
                setXp((prev) => prev + 100);
                setScreen('streak');
              }}
            />
          )}
          {screen === 'streak' && (
            <StreakScreen
              lang={lang}
              onContinue={() => setScreen('timeReward')}
            />
          )}
          {screen === 'timeReward' && (
            <TimeCurrencyRewardScreen
              lang={lang}
              onContinue={() => {
                setTimeBalance((prev) => prev + 50);
                setScreen('widgetPrompt');
              }}
            />
          )}
          {screen === 'widgetPrompt' && (
            <WidgetPromptScreen
              lang={lang}
              onContinue={() => {
                setWantStreakWidget(true);
                setScreen('referral');
              }}
              onLater={() => {
                setWantStreakWidget(false);
                setScreen('referral');
              }}
            />
          )}
          {screen === 'referral' && (
            <ReferralSourceScreen
              lang={lang}
              onContinue={(source) => {
                setReferralSource(source);
                setScreen('profileCreated');
              }}
            />
          )}
          {screen === 'profileCreated' && (
            <ProfileCreatedScreen
              lang={lang}
              onContinue={() => {
                if (onFinishOnboarding) {
                  onFinishOnboarding({
                    firstName,
                    lastName,
                    nickname,
                    email,
                    password,
                    xp,
                    timeBalance,
                    wantStreakWidget
                  });
                } else {
                  setScreen('registration');
                }
              }}
            />
          )}
          {screen === 'registration' && (
            <RegistrationStartScreen lang={lang} />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Legal footer only on initial account-setup steps */}
      {(screen === 'honestQuestion' ||
        screen === 'birthDate' ||
        screen === 'name' ||
        screen === 'email' ||
        screen === 'password') && (
        <p className="relative z-10 shrink-0 px-6 pb-2 pt-1 text-center text-[0.68rem] leading-relaxed text-white/45">
          {TRANSLATIONS[lang].nameStep.legalPrefix}{' '}
          <button
            type="button"
            onClick={() => setLegalTab('terms')}
            className="cursor-pointer font-bold text-white/85 underline decoration-purple-400/60 underline-offset-2 hover:text-white"
          >
            {TRANSLATIONS[lang].nameStep.terms}
          </button>{' '}
          {TRANSLATIONS[lang].nameStep.and}{' '}
          <button
            type="button"
            onClick={() => setLegalTab('privacy')}
            className="cursor-pointer font-bold text-white/85 underline decoration-purple-400/60 underline-offset-2 hover:text-white"
          >
            {TRANSLATIONS[lang].nameStep.privacy}
          </button>
          .
        </p>
      )}

      {legalTab && (
        <LegalModal initialTab={legalTab} lang={lang} onClose={() => setLegalTab(null)} />
      )}

      {/* Mandatory prompt after accepting the rules */}
      <AnimatePresence>
        {showFirstNotePrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="tc-card w-full max-w-sm space-y-5 p-6 text-center shadow-[0_0_48px_rgba(139,92,246,0.35)]"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/20 text-2xl">
                ✍️
              </div>
              <h2 className="text-[1.25rem] font-extrabold leading-snug tracking-tight text-white">
                {TRANSLATIONS[lang].firstNoteIntro.title}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowFirstNotePrompt(false);
                  setScreen('firstNote');
                }}
                className="tc-btn-primary"
              >
                {TRANSLATIONS[lang].firstNoteIntro.continueBtn}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
