import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  buildInviteUrl,
  claimWeeklyQuestReward,
  createSocialInvite,
  getLeagueTierDef,
  LEAGUE_TIERS,
  loadSocialState,
  markFeedRead,
  resolveWeeklyLeagueCycle,
  sendEventKudos,
  sendFriendNudge,
  sendQuestGiftBoost,
  SOCIAL_CHANGED_EVENT,
  type KudosSticker,
  type LeagueTransitionResult,
  type SocialState
} from '../utils/socialEngine';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';
import { AppIcon } from './AppIcon';
import {
  createCloudInvite,
  fetchLiveFriendStreaks,
  fetchLiveLeagueCohort,
  getCurrentCloudUser,
  isSupabaseConfigured,
  sendLiveFriendNudge,
  syncLiveArenaProfile,
  type LiveFriendStreakRow,
  type LiveLeagueRow
} from '../utils/supabaseClient';

type SocialTabId = 'friends' | 'quest' | 'league' | 'feed';

interface SocialHubModalProps {
  userName: string;
  userStreak: number;
  userXp: number;
  timeBalance: number;
  onSpendTime: (amount: number) => void;
  onEarnTime: (amount: number) => void;
  onStartFocusSession?: () => void;
  onClose: () => void;
}

const STICKERS: KudosSticker[] = ['👏', '🔥', '🚀', '❤️'];

function formatTimeAgo(ts: number): string {
  const mins = Math.max(1, Math.round((Date.now() - ts) / 60000));
  if (mins < 60) return `${mins} хв тому`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} год тому`;
  return `${Math.round(hrs / 24)} дн тому`;
}

export function SocialHubModal({
  userName,
  userStreak,
  userXp,
  timeBalance,
  onSpendTime,
  onEarnTime,
  onStartFocusSession,
  onClose
}: SocialHubModalProps) {
  const [activeTab, setActiveTab] = useState<SocialTabId>('friends');
  const [social, setSocial] = useState<SocialState>(() => loadSocialState(userName, userXp));
  const [inviteCopiedUrl, setInviteCopiedUrl] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [leagueCeremony, setLeagueCeremony] = useState<LeagueTransitionResult | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [livePlayers, setLivePlayers] = useState<LiveLeagueRow[]>([]);
  const [liveFriends, setLiveFriends] = useState<LiveFriendStreakRow[]>([]);
  const [cloudUserId, setCloudUserId] = useState<string | null>(null);
  const [contactsSynced, setContactsSynced] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('tc3_linked_contacts_v1');
      return v === 'true' || v === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    setSocial(loadSocialState(userName, userXp));
  }, [userName, userXp]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    (async () => {
      const user = await getCurrentCloudUser();
      if (cancelled) return;
      if (user) {
        setCloudUserId(user.id);
        await syncLiveArenaProfile({
          displayName: userName,
          xp: userXp,
          weeklyXp: userXp,
          timeBalance,
          streakDays: userStreak,
          leagueTier: social.league.leagueTier
        });
        const [rows, friends] = await Promise.all([
          fetchLiveLeagueCohort(social.league.leagueTier),
          fetchLiveFriendStreaks()
        ]);
        if (!cancelled) {
          setLivePlayers(rows);
          setLiveFriends(friends);
        }
      }
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userName, userXp, userStreak, timeBalance, social.league.leagueTier]);

  useEffect(() => {
    const onChanged = (e: Event) => {
      const next = (e as CustomEvent<SocialState>).detail;
      if (next) setSocial(next);
    };
    window.addEventListener(SOCIAL_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(SOCIAL_CHANGED_EVENT, onChanged);
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (activeTab === 'feed') {
      setSocial(markFeedRead());
    }
  }, [activeTab]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleInviteFriend = async () => {
    playAppSound('success');
    triggerHaptic('medium');
    const invite = createSocialInvite(userName, userStreak);
    createCloudInvite({
      inviteId: invite.inviteId,
      senderName: invite.senderName,
      senderStreak: invite.senderStreak,
      expiresAt: invite.expiresAt
    }).catch(() => {});
    const url = buildInviteUrl(invite);
    const shareText = `${userName || 'Твій друг'} кидає тобі виклик у TIME CAPITAL: тримаймо спільну серію разом! 🔥`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'TIME CAPITAL — Парний стрик', text: shareText, url });
        showToast('Запрошення надіслано! Діє 48 годин.');
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText}\n${url}`);
    } catch {
      // ignore
    }
    setInviteCopiedUrl(url);
    showToast('Посилання скопійовано! Діє 48 годин.');
  };

  const handleNudge = (friendId: string, friendName: string) => {
    const res = sendFriendNudge(friendId);
    if (!res.ok) {
      showToast('Нагадування вже надіслано (ліміт: 1 раз на 12 год)');
      return;
    }
    playAppSound('tap');
    triggerHaptic('light');
    setSocial(res.state);
    showToast(`Нагадування для ${friendName} надіслано ✓`);
  };

  const handleGiftBoost = () => {
    if (timeBalance < 20) {
      showToast('Потрібно 20 $TIME для подарунка x2 бусту');
      return;
    }
    const res = sendQuestGiftBoost();
    if (!res.ok) {
      showToast('Подарунок x2 вже надіслано сьогодні (ліміт: 1 раз на 24 год)');
      return;
    }
    onSpendTime(20);
    playAppSound('success');
    triggerHaptic('medium');
    setSocial(res.state);
    showToast(`Ти подарував ${res.state.weeklyQuest.partnerName} x2 буст на 15 хв! 🚀`);
  };

  const handleClaimQuest = () => {
    const res = claimWeeklyQuestReward();
    if (res.rewardTime > 0) {
      onEarnTime(res.rewardTime);
      playAppSound('success');
      triggerHaptic('medium');
      setSocial(res.state);
      showToast(`🎁 Скриню відкрито! +${res.rewardTime} $TIME`);
    }
  };

  const handleKudos = (eventId: string, sticker: KudosSticker = '👏') => {
    playAppSound('tap');
    triggerHaptic('light');
    setSocial(sendEventKudos(eventId, sticker));
  };

  const quest = social.weeklyQuest;
  const totalQuestPts = quest.userPoints + quest.partnerPoints;
  const userPct = Math.min(100, Math.round((quest.userPoints / quest.targetPoints) * 100));
  const partnerPct = Math.min(
    100 - userPct,
    Math.round((quest.partnerPoints / quest.targetPoints) * 100)
  );
  const boostLeftSec =
    quest.activeBoostUntil && quest.activeBoostUntil > nowMs
      ? Math.ceil((quest.activeBoostUntil - nowMs) / 1000)
      : 0;
  const boostOnCooldown =
    quest.lastBoostSentAt !== null && nowMs - quest.lastBoostSentAt < 24 * 3600 * 1000;

  const unreadFeedCount = social.feed.filter((e) => e.unread).length;
  const myRank = social.league.participants.findIndex((p) => p.isCurrentUser) + 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-[120] mx-auto flex w-full max-w-[412px] flex-col overflow-hidden bg-transparent text-white"
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 pb-3 pt-[max(env(safe-area-inset-top,0px),42px)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Назад"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/90 hover:bg-white/[0.1]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <h1 className="truncate text-[1.12rem] font-black tracking-tight text-white">
          Арена
        </h1>

        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 font-mono text-[0.78rem] font-black text-amber-200">
          <AppIcon id="shop" size="xs" className="!rounded-full" />
          {timeBalance}
        </span>
      </header>

      {/* Tabs */}
      <div className="grid shrink-0 grid-cols-4 gap-1.5 border-b border-white/8 px-3 py-2.5">
        {(
          [
            { id: 'friends', label: 'Друзі' },
            { id: 'quest', label: 'Квест' },
            { id: 'league', label: 'Ліга' },
            { id: 'feed', label: unreadFeedCount > 0 ? `Стрічка (${unreadFeedCount})` : 'Стрічка' }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              playAppSound('tap');
              setActiveTab(tab.id);
            }}
            className={`cursor-pointer rounded-xl py-2.5 text-[0.84rem] font-extrabold transition-all ${
              activeTab === tab.id
                ? 'bg-purple-600 text-white shadow-[0_0_16px_rgba(147,51,234,0.45)]'
                : 'border border-white/10 bg-white/[0.04] text-white/65 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Toast */}
      {toastMsg && (
        <div className="mx-4 mt-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-center text-[0.76rem] font-bold text-emerald-200">
          {toastMsg}
        </div>
      )}

      {/* Body */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-8 pt-3">
        {/* MODULE 1 & 2: FRIEND STREAKS + INVITE */}
        {activeTab === 'friends' && (
          <>
            {!contactsSynced && (
              <div className="tc-card flex items-center justify-between gap-3 border-purple-400/35 bg-purple-500/12 p-3.5">
                <div className="min-w-0">
                  <p className="text-[0.82rem] font-extrabold text-white">
                    Синхронізуй контакти
                  </p>
                  <p className="mt-0.5 text-[0.7rem] text-white/65">
                    Знайди знайомих, які вже користуються TIME CAPITAL
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.setItem('tc3_linked_contacts_v1', 'true');
                    } catch {
                      // ignore
                    }
                    setContactsSynced(true);
                    playAppSound('success');
                    triggerHaptic('medium');
                    showToast('Контакти синхронізовано ✓');
                  }}
                  className="shrink-0 cursor-pointer rounded-xl bg-purple-600 px-3 py-2 text-[0.72rem] font-extrabold text-white shadow-[0_0_14px_rgba(147,51,234,0.4)] transition active:scale-95"
                >
                  Синхронізувати
                </button>
              </div>
            )}

            {liveFriends.length > 0 && (
              <div className="space-y-2">
                <p className="px-1 text-[0.66rem] font-extrabold uppercase tracking-wider text-emerald-300">
                  ● Живі спільні відрізки ({liveFriends.length})
                </p>
                {liveFriends.map((lf) => {
                  const bothDone = lf.myDoneToday && lf.friendDoneToday;
                  const halfDone = lf.myDoneToday !== lf.friendDoneToday;
                  const canNudge = lf.myDoneToday && !lf.friendDoneToday;
                  return (
                    <div key={lf.id} className="tc-card space-y-2 border-emerald-400/30 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{lf.friendAvatar}</span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="text-[0.88rem] font-extrabold text-white">{lf.friendName}</p>
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[0.55rem] font-black text-emerald-300">
                                LIVE
                              </span>
                            </div>
                            <p className="text-[0.68rem] text-white/60">
                              {bothDone
                                ? 'Обидва виконали норму сьогодні!'
                                : halfDone
                                  ? lf.myDoneToday
                                    ? 'Ти виконав — чекаємо друга'
                                    : `${lf.friendName} вже виконав — твоя черга!`
                                  : 'Сьогодні ще ніхто не почав'}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-xl border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 font-mono text-[0.8rem] font-black text-amber-200">
                          {bothDone ? '🔥' : halfDone ? '🌗' : '⚪'} {lf.daysCount} дн.
                        </span>
                      </div>

                      {lf.nudgedMeRecently && !lf.myDoneToday && (
                        <div className="rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-[0.72rem] font-bold text-amber-100">
                          👋 {lf.friendName} нагадує: час зажегти спільний вогник!
                        </div>
                      )}

                      {canNudge && (
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await sendLiveFriendNudge(lf.id);
                            if (ok) {
                              playAppSound('success');
                              triggerHaptic('light');
                              showToast(`Нагадування надіслано ${lf.friendName} ✓`);
                            }
                          }}
                          className="w-full cursor-pointer rounded-xl border border-purple-400/35 bg-purple-600/20 py-2 text-[0.74rem] font-extrabold text-purple-100 hover:bg-purple-600/35"
                        >
                          Нагадати другу
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="tc-card space-y-2.5 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[0.86rem] font-extrabold text-white">
                    Парний режим ({social.friendStreaks.length}/5 слотів)
                  </p>
                  <p className="text-[0.72rem] text-white/55">
                    Тримай спільну серію з друзями — не дай вогнику згаснути!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleInviteFriend}
                disabled={social.friendStreaks.length >= 5}
                className="tc-btn-primary py-3 text-[0.82rem] disabled:opacity-50"
              >
                🔗 Почати парний режим (запросити друга)
              </button>
              {inviteCopiedUrl && (
                <p className="break-all rounded-xl border border-white/10 bg-black/40 px-2.5 py-1.5 font-mono text-[0.66rem] text-purple-200">
                  {inviteCopiedUrl}
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              {social.friendStreaks.map((fs) => {
                const nudgeOnCooldown =
                  fs.lastNudgeSentAt !== null && nowMs - fs.lastNudgeSentAt < 12 * 3600 * 1000;
                const statusBadge =
                  fs.state === 'BOTH_DONE'
                    ? { text: 'Обидва виконали ✓', cls: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200' }
                    : fs.state === 'AT_RISK'
                      ? { text: '⚠️ Ризик згоряння', cls: 'border-rose-400/40 bg-rose-500/15 text-rose-200' }
                      : fs.state === 'FROZEN'
                        ? { text: '❄️ Заморожено', cls: 'border-sky-400/35 bg-sky-500/15 text-sky-200' }
                        : fs.state === 'HALF_DONE'
                          ? { text: '50% • Половина вогника', cls: 'border-amber-400/35 bg-amber-500/15 text-amber-200' }
                          : { text: 'Очікуємо 1-шу дію', cls: 'border-white/15 bg-white/[0.06] text-white/60' };

                return (
                  <div key={fs.id} className="tc-card space-y-2.5 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.06] text-xl">
                          {fs.friendAvatar}
                        </div>
                        <div>
                          <p className="text-[0.88rem] font-extrabold text-white">{fs.friendName}</p>
                          <p className="text-[0.68rem] text-white/50">{fs.friendHandle}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-mono text-[1rem] font-black text-amber-300">
                          {fs.state === 'BOTH_DONE' ? '🔥' : fs.state === 'HALF_DONE' ? '🌓' : '⚪'} {fs.daysCount} дн.
                        </p>
                        <span className={`inline-block rounded-full border px-2 py-0.5 text-[0.62rem] font-bold ${statusBadge.cls}`}>
                          {statusBadge.text}
                        </span>
                      </div>
                    </div>

                    {/* Action row based on State Machine */}
                    {fs.userDoneToday && !fs.friendDoneToday && (
                      <button
                        type="button"
                        disabled={nudgeOnCooldown}
                        onClick={() => handleNudge(fs.id, fs.friendName)}
                        className={`w-full cursor-pointer rounded-xl border py-2 text-[0.76rem] font-extrabold transition-colors ${
                          nudgeOnCooldown
                            ? 'border-white/10 bg-white/[0.04] text-white/45'
                            : 'border-purple-400/45 bg-purple-600/25 text-purple-100 hover:bg-purple-600/40'
                        }`}
                      >
                        {nudgeOnCooldown ? 'Нагадування надіслано ✓' : `🔔 Нагадати ${fs.friendName}`}
                      </button>
                    )}

                    {!fs.userDoneToday && fs.friendDoneToday && (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2">
                        <p className="text-[0.72rem] font-semibold text-amber-100">
                          {fs.friendName} вже виконав(ла) норму! Твоя черга запалити {fs.daysCount + 1}-й день.
                        </p>
                        {onStartFocusSession && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onStartFocusSession();
                            }}
                            className="shrink-0 cursor-pointer rounded-lg bg-amber-400 px-2.5 py-1.5 text-[0.7rem] font-black text-black"
                          >
                            Старт →
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* MODULE 3: WEEKLY FRIEND QUEST */}
        {activeTab === 'quest' && (
          <div className="space-y-3">
            <div className="tc-card space-y-3.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 text-[0.66rem] font-black uppercase text-purple-200">
                  Тижневий кооп-квест
                </span>
                <span className="font-mono text-[0.72rem] text-white/55">
                  🎁 +{quest.rewardTime} $TIME
                </span>
              </div>

              <div>
                <h2 className="text-[1rem] font-black text-white">{quest.title}</h2>
                <p className="mt-0.5 text-[0.74rem] text-white/60">
                  Партнер цього тижня: <strong className="text-white">{quest.partnerAvatar} {quest.partnerName}</strong>
                </p>
              </div>

              {/* Dual-color progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-[0.76rem] font-bold">
                  <span className="text-sky-300">Ти: {quest.userPoints} XP</span>
                  <span className="text-white">{totalQuestPts} / {quest.targetPoints}</span>
                  <span className="text-emerald-300">{quest.partnerName}: {quest.partnerPoints} XP</span>
                </div>
                <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${userPct}%` }}
                    className="h-full bg-gradient-to-r from-sky-500 to-blue-400 transition-all duration-500"
                  />
                  <div
                    style={{ width: `${partnerPct}%` }}
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                  />
                </div>
              </div>

              {boostLeftSec > 0 && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-center font-mono text-[0.76rem] font-extrabold text-amber-200">
                  ⚡ Активний x2 буст: {Math.floor(boostLeftSec / 60)}:{String(boostLeftSec % 60).padStart(2, '0')}
                </div>
              )}

              {quest.completed && !quest.rewardClaimed ? (
                <button
                  type="button"
                  onClick={handleClaimQuest}
                  className="tc-btn-primary py-3 text-[0.84rem]"
                >
                  🎁 Забрати скриню (+{quest.rewardTime} $TIME)
                </button>
              ) : (
                <button
                  type="button"
                  disabled={boostOnCooldown}
                  onClick={handleGiftBoost}
                  className={`w-full cursor-pointer rounded-2xl border py-3 text-[0.8rem] font-extrabold transition-all ${
                    boostOnCooldown
                      ? 'border-white/10 bg-white/[0.04] text-white/45'
                      : 'border-amber-400/45 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25'
                  }`}
                >
                  {boostOnCooldown
                    ? 'Подарунок x2 вже надіслано сьогодні ✓'
                    : `⚡ Подарувати ${quest.partnerName} x2 буст на 15 хв (20 $TIME)`}
                </button>
              )}
            </div>

            <div className="tc-card flex items-center justify-between px-4 py-3">
              <span className="text-[0.78rem] text-white/70">Виконано спільних квестів</span>
              <span className="font-mono text-[0.94rem] font-black text-purple-300">
                {social.completedQuestsCount}
              </span>
            </div>
          </div>
        )}

        {/* MODULE 4: MICRO-LEAGUES (15 TIERS + 30 COHORT) */}
        {activeTab === 'league' && (() => {
          const curTier = getLeagueTierDef(social.league.leagueTier);
          const msLeft = Math.max(0, social.league.weekEndsAt - nowMs);
          const daysLeft = Math.floor(msLeft / (24 * 3600 * 1000));
          const hrsLeft = Math.floor((msLeft % (24 * 3600 * 1000)) / (3600 * 1000));

          return (
            <div className="space-y-3">
              {/* 15-League Horizontal Ladder */}
              <div className="tc-card space-y-2.5 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[0.68rem] font-extrabold uppercase tracking-wider text-purple-200/80">
                    Шлях ліг ({curTier.tier} / 15)
                  </span>
                  <span className="font-mono text-[0.68rem] text-white/55">
                    ⏳ {daysLeft}д {hrsLeft}г
                  </span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-1">
                  {LEAGUE_TIERS.map((lt) => {
                    const isCurrent = lt.tier === curTier.tier;
                    const isPassed = lt.tier < curTier.tier;
                    const isHiddenMystery = lt.tier > curTier.tier + 2;
                    return (
                      <div
                        key={lt.tier}
                        className={`flex shrink-0 flex-col items-center gap-1 rounded-2xl border px-2 py-1.5 transition-all ${
                          isCurrent
                            ? 'scale-105 border-purple-400/75 bg-purple-600/25 shadow-[0_0_16px_rgba(168,85,247,0.45)]'
                            : isPassed
                              ? 'border-emerald-400/30 bg-emerald-500/10'
                              : 'border-white/8 bg-white/[0.03] opacity-60'
                        }`}
                      >
                        <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-black/45">
                          {isHiddenMystery ? (
                            <span className="font-mono text-lg font-black text-white/35">?</span>
                          ) : (
                            <>
                              <img
                                src={lt.icon}
                                alt={lt.name}
                                loading="lazy"
                                decoding="async"
                                className={`h-full w-full object-cover ${!isCurrent && !isPassed ? 'grayscale opacity-75' : ''}`}
                              />
                              {isPassed && (
                                <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center rounded-tl-lg bg-emerald-500 text-[0.58rem] font-black text-black">
                                  ✓
                                </span>
                              )}
                              {!isCurrent && !isPassed && (
                                <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-xs">
                                  🔒
                                </span>
                              )}
                            </>
                          )}
                        </div>
                        <span className="max-w-[58px] truncate text-[0.58rem] font-bold text-white/85">
                          {isHiddenMystery ? `${lt.tier}. ???` : `${lt.tier}. ${lt.name.replace(' ліга', '')}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Current League Header Card */}
              <div className="tc-card space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={curTier.icon}
                      alt={curTier.name}
                      className="h-14 w-14 shrink-0 rounded-2xl border border-purple-400/45 object-cover shadow-[0_0_20px_rgba(168,85,247,0.35)]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-[1rem] font-black text-white">{curTier.name}</h2>
                        {cloudUserId && (
                          <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[0.58rem] font-extrabold text-emerald-200">
                            ● LIVE ({livePlayers.length})
                          </span>
                        )}
                      </div>
                      <p className="text-[0.7rem] text-white/55">
                        7 днів • Топ-3 переходять вище • 26–30 зона вильоту
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl border border-purple-400/35 bg-purple-500/20 px-3 py-1 font-mono text-[0.84rem] font-black text-purple-200">
                    #{myRank} / 30
                  </span>
                </div>

                {social.league.overtakeAlert && (
                  <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-[0.72rem] font-bold text-rose-200">
                    🚨 {social.league.overtakeAlert}
                  </div>
                )}
              </div>

              <div className="tc-card divide-y divide-white/6 overflow-hidden">
                {(() => {
                  const otherLive = livePlayers
                    .filter((lp) => lp.id !== cloudUserId)
                    .map((lp) => ({
                      id: `live_${lp.id}`,
                      name: lp.display_name || 'Гравець',
                      avatar: lp.avatar || '⚡',
                      xp: lp.weekly_xp || 0,
                      isCurrentUser: false,
                      isLive: true
                    }));
                  const baseList = social.league.participants.map((p) => ({
                    ...p,
                    isLive: Boolean(p.isCurrentUser && cloudUserId)
                  }));
                  const botsNeeded = Math.max(0, 30 - otherLive.length);
                  const trimmedBase = [
                    ...baseList.filter((p) => p.isCurrentUser),
                    ...baseList.filter((p) => !p.isCurrentUser).slice(0, Math.max(0, botsNeeded - 1))
                  ];
                  const merged = [...trimmedBase, ...otherLive].sort((a, b) => b.xp - a.xp);
                  return merged;
                })().map((p, idx) => {
                  const rank = idx + 1;
                  const isPromo = rank <= 3;
                  const isDemo = rank >= 26;
                  const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

                  return (
                    <div key={p.id}>
                      {rank === 1 && (
                        <div className="bg-emerald-500/12 px-3.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-wider text-emerald-300">
                          ▲ Зона підвищення (Топ-3)
                        </div>
                      )}
                      {rank === 4 && (
                        <div className="bg-white/[0.04] px-3.5 py-1 text-[0.62rem] font-bold uppercase tracking-wider text-white/45">
                          — Нейтральна зона —
                        </div>
                      )}
                      {rank === 26 && (
                        <div className="bg-rose-500/12 px-3.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-wider text-rose-300">
                          ▼ Зона вильоту (26–30)
                        </div>
                      )}
                      <div
                        className={`flex items-center justify-between px-3.5 py-2.5 ${
                          p.isCurrentUser ? 'bg-purple-600/25' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-7 font-mono text-[0.76rem] font-black ${
                              isPromo ? 'text-emerald-300' : isDemo ? 'text-rose-300' : 'text-white/55'
                            }`}
                          >
                            {medal}
                          </span>
                          <span className="text-base">{p.avatar}</span>
                          <span className={`text-[0.82rem] font-bold ${p.isCurrentUser ? 'text-white' : 'text-white/85'}`}>
                            {p.name} {p.isCurrentUser && p.name !== 'Ти' ? '(Ти)' : ''}
                          </span>
                          {p.isLive && (
                            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[0.55rem] font-black text-emerald-300">
                              LIVE
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[0.78rem] font-extrabold text-amber-300">
                          {p.xp} XP
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* MODULE 5: ACTIVITY FEED & SINGLE-TAP KUDOS */}
        {activeTab === 'feed' && (
          <div className="space-y-3.5">
            {social.feed.map((ev) => {
              const meta =
                ev.type === 'STREAK_MILESTONE'
                  ? {
                      badge: '🔥 Серія',
                      heroIcon: '🔥',
                      grad: 'from-amber-500/20 via-orange-600/10 to-transparent border-amber-400/25',
                      badgeCls: 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                    }
                  : ev.type === 'LEAGUE_TOP_3'
                    ? {
                        badge: '🏆 Ліга',
                        heroIcon: '🏆',
                        grad: 'from-purple-500/25 via-fuchsia-600/10 to-transparent border-purple-400/30',
                        badgeCls: 'border-purple-400/35 bg-purple-500/20 text-purple-200'
                      }
                    : ev.type === 'QUEST_WON'
                      ? {
                          badge: '🎯 Квест',
                          heroIcon: '🎁',
                          grad: 'from-emerald-500/20 via-teal-600/10 to-transparent border-emerald-400/25',
                          badgeCls: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                        }
                      : ev.type === 'RECIPE_SHARED'
                        ? {
                            badge: 'Рецепт',
                            heroIcon: '🍽️',
                            grad: 'from-sky-500/20 via-purple-600/15 to-transparent border-sky-400/30',
                            badgeCls: 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                          }
                        : {
                            badge: '⭐ Етап',
                            heroIcon: '⚡',
                            grad: 'from-sky-500/20 via-indigo-600/10 to-transparent border-sky-400/25',
                            badgeCls: 'border-sky-400/35 bg-sky-500/15 text-sky-200'
                          };

              return (
                <article
                  key={ev.id}
                  className="overflow-hidden rounded-[22px] border border-white/10 bg-[#120922]/90 shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
                >
                  {/* Post Header */}
                  <div className="flex items-center justify-between gap-2.5 px-4 pb-2.5 pt-3.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-purple-400/35 bg-gradient-to-br from-purple-600/30 to-indigo-900/50 text-lg">
                        {ev.actorAvatar}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[0.86rem] font-extrabold text-white">
                          {ev.actorName}
                        </p>
                        <p className="text-[0.68rem] text-white/45">
                          {formatTimeAgo(ev.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[0.64rem] font-extrabold ${meta.badgeCls}`}
                    >
                      {meta.badge}
                    </span>
                  </div>

                  {/* Post Visual Milestone Banner */}
                  <div className="px-3.5 pb-3">
                    <div
                      className={`flex items-center gap-3.5 rounded-2xl border bg-gradient-to-br p-3.5 ${meta.grad}`}
                    >
                      {ev.recipePayload?.image ? (
                        <img
                          src={ev.recipePayload.image}
                          alt={ev.title}
                          className="h-12 w-12 shrink-0 rounded-2xl border border-white/15 object-cover shadow-inner"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-black/35 text-2xl shadow-inner">
                          {meta.heroIcon}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-[0.92rem] font-black leading-snug text-white">
                          {ev.title}
                        </p>
                        <p className="mt-0.5 text-[0.74rem] leading-snug text-white/65">
                          {ev.subtitle}
                        </p>
                      </div>
                    </div>
                    {ev.recipePayload &&
                      !ev.isOwnPost &&
                      ev.actorName !== 'Ти' &&
                      ev.actorName !== userName && (
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            const key = 'tc3_saved_other_recipes_v1';
                            const raw = localStorage.getItem(key);
                            const list = raw ? JSON.parse(raw) : [];
                            const rec = ev.recipePayload!;
                            list.unshift({
                              id: `saved_recipe_${Date.now()}`,
                              source: 'user',
                              title: rec.title,
                              teaser: `Від ${ev.actorName}`,
                              image: rec.image,
                              emoji: '🍽️',
                              gradient: 'from-sky-950/90 via-indigo-950/80 to-[#140824]',
                              tags: ['Чужий рецепт'],
                              priceTime: 0,
                              prepTimeMinutes: rec.prepTimeMinutes,
                              servings: rec.servings,
                              ingredients: rec.ingredients || [],
                              instructions: rec.instructions || ''
                            });
                            localStorage.setItem(key, JSON.stringify(list));
                            playAppSound('success');
                            triggerHaptic('success');
                            showToast(`Рецепт «${rec.title}» збережено в «Чужі» ✓`);
                          } catch {
                            showToast('Не вдалося зберегти рецепт');
                          }
                        }}
                        className="mt-2 w-full cursor-pointer rounded-xl border border-sky-400/35 bg-sky-500/15 py-2 text-[0.74rem] font-extrabold text-sky-100 transition hover:bg-sky-500/25"
                      >
                        + Зберегти рецепт у «Чужі»
                      </button>
                    )}
                  </div>

                  {/* Social Proof Row */}
                  <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#120922] bg-purple-900/90 text-[0.62rem]">
                          🦊
                        </span>
                        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#120922] bg-indigo-900/90 text-[0.62rem]">
                          🦋
                        </span>
                        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#120922] bg-amber-900/90 text-[0.62rem]">
                          ⚡
                        </span>
                      </div>
                      <span className="text-[0.7rem] font-semibold text-white/55">
                        {ev.userSticker
                          ? `Ти та ще ${Math.max(0, ev.kudosCount - 1)} привітали`
                          : `${ev.kudosCount} друзів привітали`}
                      </span>
                    </div>
                    {ev.userSticker && (
                      <span className="text-[0.68rem] font-extrabold text-emerald-300">
                        ✓ Привітано
                      </span>
                    )}
                  </div>

                  {/* 1-Tap Reaction Bar */}
                  <div className="grid grid-cols-4 gap-1.5 border-t border-white/[0.06] bg-black/25 px-3 py-2">
                    {STICKERS.map((st) => {
                      const active = ev.userSticker === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleKudos(ev.id, st)}
                          className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl border py-1.5 text-[0.82rem] font-bold transition-all active:scale-95 ${
                            active
                              ? 'border-purple-400/60 bg-purple-600/30 text-white shadow-[0_0_12px_rgba(147,51,234,0.35)]'
                              : 'border-white/[0.06] bg-white/[0.03] text-white/75 hover:bg-white/[0.08]'
                          }`}
                        >
                          <span>{st}</span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* League Transition Ceremony Modal */}
      {leagueCeremony && (
        <div className="fixed inset-0 z-[190] mx-auto flex max-w-[430px] items-center justify-center bg-black/80 p-5 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="tc-card w-full space-y-4 border border-purple-400/50 p-5 text-center"
          >
            <div className="flex items-center justify-center gap-3">
              <img
                src={leagueCeremony.oldTier.icon}
                alt={leagueCeremony.oldTier.name}
                className="h-14 w-14 rounded-2xl border border-white/15 object-cover opacity-65"
              />
              <span className="text-xl font-black text-purple-300">→</span>
              <img
                src={leagueCeremony.newTier.icon}
                alt={leagueCeremony.newTier.name}
                className="h-20 w-20 rounded-2xl border-2 border-amber-400/70 object-cover shadow-[0_0_32px_rgba(251,191,36,0.45)]"
              />
            </div>

            <div className="space-y-1">
              <p className="text-[0.7rem] font-extrabold uppercase tracking-widest text-purple-300">
                Підсумок тижня • Місце #{leagueCeremony.rank}
              </p>
              <h2 className="text-[1.15rem] font-black text-white">
                {leagueCeremony.outcome === 'promoted'
                  ? `🎉 Підвищення: ${leagueCeremony.newTier.name}!`
                  : leagueCeremony.outcome === 'demoted'
                    ? `Пониження: ${leagueCeremony.newTier.name}`
                    : `Ти залишився у ${leagueCeremony.newTier.name}`}
              </h2>
              {leagueCeremony.rewardTime > 0 && (
                <p className="font-mono text-[0.92rem] font-black text-amber-300">
                  🎁 Нагорода: +{leagueCeremony.rewardTime} $TIME
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLeagueCeremony(null)}
              className="tc-btn-primary py-3 text-[0.86rem]"
            >
              Продовжити
            </button>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
