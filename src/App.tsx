import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TopBar } from './components/TopBar';
import { BottomNav, MainTabId } from './components/BottomNav';
import { DayBalanceCard } from './components/DayBalanceCard';
import { ScheduleView } from './components/ScheduleView';
import { MoreView } from './components/MoreView';
import { ChallengesView } from './components/ChallengesView';
import { ProfileModal } from './components/ProfileModal';
import { SettingsModal } from './components/SettingsModal';
import { CompleteProfileModal } from './components/CompleteProfileModal';
import { StreakDetailsModal } from './components/StreakDetailsModal';
import { NoteTagItem, QuickNoteItem, QuickNoteModal } from './components/QuickNoteModal';
import { NotesListModal } from './components/NotesListModal';
import { LifeCalendarModal } from './components/LifeCalendarModal';

const TAB_TITLES: Record<MainTabId, string> = {
  home: 'Головна',
  schedule: 'Розклад',
  ai: 'AI Чат',
  missions: 'Виклики',
  more: 'Ще'
};

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTabId>('home');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isStreakOpen, setIsStreakOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCompleteProfileOpen, setIsCompleteProfileOpen] = useState(false);
  const [isProfileCompleted, setIsProfileCompleted] = useState(false);
  const [isQuickNoteOpen, setIsQuickNoteOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<QuickNoteItem | null>(null);
  const [isNotesListOpen, setIsNotesListOpen] = useState(false);
  const [isLifeCalendarOpen, setIsLifeCalendarOpen] = useState(false);
  const [noteTags, setNoteTags] = useState<NoteTagItem[]>([
    { name: 'Бізнес ідеї', color: '#3b82f6', icon: '💼' },
    { name: 'Виписки', color: '#8b5cf6', icon: '📝' },
    { name: 'Терміново', color: '#ef4444', icon: '🔥' },
    { name: 'Навчання', color: '#10b981', icon: '📚' },
    { name: 'Здоровʼя', color: '#f59e0b', icon: '💪' }
  ]);
  const [notes, setNotes] = useState<QuickNoteItem[]>([
    {
      id: 'seed-1',
      title: 'План фокусу на тиждень',
      tag: 'Виписки',
      text: 'Виділити перші 3 години ранку на головний проєкт без месенджерів і соцмереж.',
      isPinned: false,
      createdAt: '2026-12-05T06:33:00.000Z'
    },
    {
      id: 'seed-2',
      title: 'Термінові справи',
      tag: 'Терміново',
      text: '1) Перевірити головні дедлайни місяця\n2) Оновити розклад глибокого фокусу',
      isPinned: false,
      createdAt: '2026-11-26T14:20:00.000Z'
    },
    {
      id: 'seed-3',
      title: 'AI автоматизація рутини',
      tag: 'Бізнес ідеї',
      text: 'Зібрати шаблони промптів для швидкого планування тижня, аналізу витрат часу та підбиття підсумків дня.',
      isPinned: false,
      createdAt: '2026-02-05T11:10:00.000Z'
    },
    {
      id: 'seed-4',
      title: 'Саунд-дизайн для фокусу',
      tag: 'Навчання',
      text: 'Підібрати binaural beats 40 Hz для глибокої роботи у вечірні сесії.',
      isPinned: false,
      createdAt: '2026-02-04T19:05:00.000Z'
    },
    {
      id: 'seed-5',
      title: 'Контент-план TIME CAPITAL',
      tag: 'Бізнес ідеї',
      text: 'Серія коротких відео про капітал часу\n\nЧекліст запуску в Instagram і Threads.',
      isPinned: false,
      createdAt: '2026-01-31T16:40:00.000Z'
    },
    {
      id: 'seed-6',
      title: 'Договір і партнерство',
      tag: 'Бізнес ідеї',
      text: 'Узгодити умови рекламної кампанії, KPI та локальні інтеграції на наступний квартал.',
      isPinned: false,
      createdAt: '2026-01-23T10:15:00.000Z'
    }
  ]);
  const [firstName, setFirstName] = useState('Віктор');
  const [lastName, setLastName] = useState('Малєєв');
  const [nickname, setNickname] = useState('timecapital');
  const [email, setEmail] = useState('user@timecapital.app');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const fullName = `${firstName} ${lastName}`.trim() || 'Віктор Малєєв';
  const [xp, setXp] = useState(100);
  const [level, setLevel] = useState(1);
  const [levelUpReward, setLevelUpReward] = useState<{
    newLevel: number;
    bonusTime: number;
    extraPerk?: 'freeze' | 'xp2x';
  } | null>(null);
  const [timeBalance, setTimeBalance] = useState(50);
  const [freezes, setFreezes] = useState(2);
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
          bonusTime: nextLevel * 45,
          extraPerk: 'freeze'
        });
      } else if (roll < 0.75) {
        setLevelUpReward({
          newLevel: nextLevel,
          bonusTime: nextLevel * 45,
          extraPerk: 'xp2x'
        });
      } else {
        setLevelUpReward({ newLevel: nextLevel, bonusTime: nextLevel * 75 });
      }
    }
  }, [xp, level, freezes]);

  return (
    <main className="tc-screen">
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-3xl" />

      {activeTab === 'home' && (
        <TopBar
          streakDays={1}
          avatarUrl={avatarUrl}
          profileTitle={fullName}
          onProfileClick={() => setIsProfileOpen(true)}
          onStreakClick={() => setIsStreakOpen(true)}
          onQuickNoteClick={() => setIsQuickNoteOpen(true)}
        />
      )}

      <section
        className={`relative flex flex-1 min-h-0 flex-col overflow-y-auto px-4 pb-28 ${
          activeTab === 'home' ? 'pt-1' : 'pt-3'
        }`}
      >
        {activeTab === 'home' ? (
          <DayBalanceCard />
        ) : activeTab === 'schedule' ? (
          <ScheduleView onQuickNoteClick={() => setIsQuickNoteOpen(true)} />
        ) : activeTab === 'missions' ? (
          <ChallengesView
            onClaimReward={(addXp, addTime) => {
              const mult = xp2xRemainingSec > 0 ? 2 : 1;
              setXp((p) => p + addXp * mult);
              setTimeBalance((p) => p + addTime);
            }}
          />
        ) : activeTab === 'more' ? (
          <MoreView
            xp={xp}
            onOpenItem={(id) => {
              if (id === 'notes') setIsNotesListOpen(true);
              if (id === 'life-calendar') setIsLifeCalendarOpen(true);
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

      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />

      <AnimatePresence>
        {isProfileOpen && (
          <ProfileModal
            name={fullName}
            nickname={nickname}
            avatarUrl={avatarUrl}
            bannerUrl={bannerUrl}
            streakDays={1}
            xp={xp}
            xp2xRemainingSec={xp2xRemainingSec}
            timeBalance={timeBalance}
            level={level}
            isProfileCompleted={isProfileCompleted}
            onChangeAvatar={setAvatarUrl}
            onChangeBanner={setBannerUrl}
            onClose={() => setIsProfileOpen(false)}
            onSettingsClick={() => setIsSettingsOpen(true)}
            onCompleteProfileClick={() => setIsCompleteProfileOpen(true)}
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
        {isLifeCalendarOpen && (
          <LifeCalendarModal onClose={() => setIsLifeCalendarOpen(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isNotesListOpen && (
          <NotesListModal
            notes={notes}
            tags={noteTags}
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
                  prev.map((n) => (n.tag === oldName ? { ...n, tag: updated.name } : n))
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
        {isStreakOpen && (
          <StreakDetailsModal
            streakDays={1}
            freezes={freezes}
            onClose={() => setIsStreakOpen(false)}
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
    </main>
  );
}
