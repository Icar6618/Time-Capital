export type FriendStreakState =
  | 'NONE_DONE'
  | 'HALF_DONE'
  | 'BOTH_DONE'
  | 'AT_RISK'
  | 'FROZEN'
  | 'BROKEN';

export type KudosSticker = '👏' | '🔥' | '🚀' | '❤️';

export type FeedEventType =
  | 'STREAK_MILESTONE'
  | 'LEAGUE_TOP_3'
  | 'STAGE_COMPLETED'
  | 'QUEST_WON'
  | 'RECIPE_SHARED';

export interface SocialInvite {
  inviteId: string;
  senderName: string;
  senderAvatar: string;
  senderStreak: number;
  createdAt: number;
  expiresAt: number; // createdAt + 48h
}

export interface FriendStreak {
  id: string;
  friendName: string;
  friendHandle: string;
  friendAvatar: string;
  daysCount: number;
  userDoneToday: boolean;
  friendDoneToday: boolean;
  state: FriendStreakState;
  lastNudgeSentAt: number | null; // 12h cooldown
  frozenToday?: boolean;
  brokenAt?: number | null; // 24h restore window
}

export interface WeeklyFriendQuest {
  id: string;
  title: string;
  partnerName: string;
  partnerAvatar: string;
  targetPoints: number;
  userPoints: number;
  partnerPoints: number;
  rewardTime: number;
  completed: boolean;
  rewardClaimed: boolean;
  lastBoostSentAt: number | null; // 24h cooldown
  activeBoostUntil: number | null; // 15 min x2
  weekEndsAt: number;
}

export interface LeagueTierDef {
  tier: number; // 1..15
  name: string;
  icon: string; // ./leagues/league_01.jpg
  accent: string;
}

export const LEAGUE_TIERS: LeagueTierDef[] = [
  { tier: 1, name: 'Бронзова ліга', icon: './leagues/league_01.jpg', accent: '#cd7f32' },
  { tier: 2, name: 'Мідна ліга', icon: './leagues/league_02.jpg', accent: '#d97706' },
  { tier: 3, name: 'Залізна ліга', icon: './leagues/league_03.jpg', accent: '#94a3b8' },
  { tier: 4, name: 'Срібна ліга', icon: './leagues/league_04.jpg', accent: '#cbd5e1' },
  { tier: 5, name: 'Титанова ліга', icon: './leagues/league_05.jpg', accent: '#64748b' },
  { tier: 6, name: 'Золота ліга', icon: './leagues/league_06.jpg', accent: '#facc15' },
  { tier: 7, name: 'Смарагдова ліга', icon: './leagues/league_07.jpg', accent: '#10b981' },
  { tier: 8, name: 'Сапфірова ліга', icon: './leagues/league_08.jpg', accent: '#3b82f6' },
  { tier: 9, name: 'Рубінова ліга', icon: './leagues/league_09.jpg', accent: '#ef4444' },
  { tier: 10, name: 'Аметистова ліга', icon: './leagues/league_10.jpg', accent: '#a855f7' },
  { tier: 11, name: 'Платинова ліга', icon: './leagues/league_11.jpg', accent: '#38bdf8' },
  { tier: 12, name: 'Діамантова ліга', icon: './leagues/league_12.jpg', accent: '#67e8f9' },
  { tier: 13, name: 'Обсидіанова ліга', icon: './leagues/league_13.jpg', accent: '#9333ea' },
  { tier: 14, name: 'Міфічна ліга', icon: './leagues/league_14.jpg', accent: '#e879f9' },
  { tier: 15, name: 'Хранитель Часу', icon: './leagues/league_15.jpg', accent: '#fbbf24' }
];

export function getLeagueTierDef(tier: number): LeagueTierDef {
  const clamped = Math.max(1, Math.min(15, Math.round(tier || 1)));
  return LEAGUE_TIERS[clamped - 1];
}

export interface LeagueParticipant {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  isCurrentUser?: boolean;
}

export interface LeagueState {
  leagueName: string;
  leagueTier: number; // 1..5
  participants: LeagueParticipant[];
  previousRank: number;
  overtakeAlert: string | null;
  weekEndsAt: number;
}

export interface SharedRecipePayload {
  title: string;
  prepTimeMinutes: number;
  servings: number;
  image?: string;
  ingredients: { name: string; amount: string }[];
  instructions?: string;
}

export interface FeedEvent {
  id: string;
  type: FeedEventType;
  actorName: string;
  actorAvatar: string;
  title: string;
  subtitle: string;
  createdAt: number;
  kudosCount: number;
  userSticker: KudosSticker | null;
  unread: boolean;
  isOwnPost?: boolean;
  recipePayload?: SharedRecipePayload;
}

export interface SocialState {
  invites: SocialInvite[];
  friendStreaks: FriendStreak[];
  weeklyQuest: WeeklyFriendQuest;
  league: LeagueState;
  feed: FeedEvent[];
  completedQuestsCount: number;
  lastUpdatedDateKey: string;
}

const STORAGE_KEY = 'tc3_social_state_v1';
export const SOCIAL_CHANGED_EVENT = 'tc3-social-changed';

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getEndOfWeekMs(): number {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const daysUntilSun = day === 0 ? 0 : 7 - day;
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSun, 23, 59, 59, 999);
  return end.getTime();
}

export function computeStreakState(fs: FriendStreak): FriendStreakState {
  if (fs.frozenToday) return 'FROZEN';
  if (fs.brokenAt) return 'BROKEN';
  if (fs.userDoneToday && fs.friendDoneToday) return 'BOTH_DONE';
  const hour = new Date().getHours();
  if (hour >= 20) return 'AT_RISK';
  if (fs.userDoneToday || fs.friendDoneToday) return 'HALF_DONE';
  return 'NONE_DONE';
}

function buildInitialLeague(userName: string, userXp: number): LeagueState {
  const names = [
    ['Олександр К.', '🦊'], ['Анна М.', '🦋'], ['Дмитро В.', '🐺'], ['Софія Т.', '🌙'],
    ['Максим Р.', '⚡'], ['Кенто С.', '🐉'], ['Юлія П.', '🌸'], ['Артем Л.', '🔥'],
    ['Марія Г.', '✨'], ['Іван Б.', '🦅'], ['Хана Т.', '🎋'], ['Богдан С.', '🛡️'],
    ['Олена Д.', '💎'], ['Тарас Н.', '🏔️'], ['Катерина З.', '🌊'], ['Рен К.', '⚔️'],
    ['Владислав О.', '🚀'], ['Дарина Ч.', '🌿'], ['Микита Ф.', '🎯'], ['Аліна К.', '🌟'],
    ['Степан Ш.', '🦁'], ['Вікторія Р.', '🔮'], ['Роман М.', '🧭'], ['Наталія Я.', '🌺'],
    ['Юрій П.', '⚙️'], ['Поліна В.', '🎨'], ['Єгор Т.', '♟️'], ['Ірина Л.', '☀️'],
    ['Денис К.', '🛸']
  ];

  const baseXp = Math.max(120, userXp);
  const participants: LeagueParticipant[] = names.map(([name, avatar], idx) => {
    const spread = Math.round((29 - idx) * 28 + (idx % 3) * 15);
    return {
      id: `bot_${idx + 1}`,
      name,
      avatar,
      xp: Math.max(40, spread + Math.round(baseXp * 0.4))
    };
  });

  participants.push({
    id: 'current_user',
    name: userName || 'Ти',
    avatar: '👑',
    xp: baseXp,
    isCurrentUser: true
  });

  participants.sort((a, b) => b.xp - a.xp);
  const rank = participants.findIndex((p) => p.isCurrentUser) + 1;

  return {
    leagueName: 'Срібна ліга',
    leagueTier: 2,
    participants,
    previousRank: rank,
    overtakeAlert:
      rank > 7
        ? 'Максим Р. щойно обігнав тебе і вибив із зони підвищення! Поверни 7-ме місце.'
        : null,
    weekEndsAt: getEndOfWeekMs()
  };
}

function buildInitialState(userName = 'Ти', userXp = 240): SocialState {
  const now = Date.now();
  const streaks: FriendStreak[] = [
    {
      id: 'fs_1',
      friendName: 'Анна М.',
      friendHandle: '@anna_focus',
      friendAvatar: '🦋',
      daysCount: 12,
      userDoneToday: false,
      friendDoneToday: true,
      state: 'HALF_DONE',
      lastNudgeSentAt: null
    },
    {
      id: 'fs_2',
      friendName: 'Максим Р.',
      friendHandle: '@max_build',
      friendAvatar: '⚡',
      daysCount: 5,
      userDoneToday: true,
      friendDoneToday: false,
      state: 'HALF_DONE',
      lastNudgeSentAt: null
    },
    {
      id: 'fs_3',
      friendName: 'Кенто С.',
      friendHandle: '@kento_jp',
      friendAvatar: '🐉',
      daysCount: 21,
      userDoneToday: true,
      friendDoneToday: true,
      state: 'BOTH_DONE',
      lastNudgeSentAt: null
    }
  ];

  streaks.forEach((s) => {
    s.state = computeStreakState(s);
  });

  return {
    invites: [],
    friendStreaks: streaks,
    weeklyQuest: {
      id: `quest_${getTodayKey()}`,
      title: 'Набрати 500 XP разом за тиждень',
      partnerName: 'Анна М.',
      partnerAvatar: '🦋',
      targetPoints: 500,
      userPoints: 210,
      partnerPoints: 165,
      rewardTime: 100,
      completed: false,
      rewardClaimed: false,
      lastBoostSentAt: null,
      activeBoostUntil: null,
      weekEndsAt: getEndOfWeekMs()
    },
    league: buildInitialLeague(userName, userXp),
    feed: [
      {
        id: 'ev_1',
        type: 'STREAK_MILESTONE',
        actorName: 'Кенто С.',
        actorAvatar: '🐉',
        title: 'Досяг 30 днів серії!',
        subtitle: 'Без жодного пропуску цього місяця',
        createdAt: now - 1000 * 60 * 35,
        kudosCount: 4,
        userSticker: null,
        unread: true
      },
      {
        id: 'ev_2',
        type: 'LEAGUE_TOP_3',
        actorName: 'Анна М.',
        actorAvatar: '🦋',
        title: 'Посіла 2-ге місце у Срібній лізі',
        subtitle: 'Переходить до Золотої ліги в понеділок',
        createdAt: now - 1000 * 60 * 140,
        kudosCount: 6,
        userSticker: null,
        unread: true
      },
      {
        id: 'ev_3',
        type: 'QUEST_WON',
        actorName: 'Максим Р.',
        actorAvatar: '⚡',
        title: 'Закрив тижневий квест на 100%',
        subtitle: 'Отримав скриню +100 $TIME',
        createdAt: now - 1000 * 60 * 320,
        kudosCount: 3,
        userSticker: '🔥',
        unread: false
      }
    ],
    completedQuestsCount: 2,
    lastUpdatedDateKey: getTodayKey()
  };
}

export function loadSocialState(userName = 'Ти', userXp?: number): SocialState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SocialState;
      if (parsed && Array.isArray(parsed.friendStreaks) && parsed.league) {
        parsed.friendStreaks = parsed.friendStreaks.map((fs) => ({
          ...fs,
          state: computeStreakState(fs)
        }));
        const me = parsed.league.participants.find((p) => p.isCurrentUser);
        if (me) {
          let dirty = false;
          if (userName && userName !== 'Ти' && me.name !== userName) {
            me.name = userName;
            dirty = true;
          }
          if (typeof userXp === 'number' && Number.isFinite(userXp) && me.xp !== userXp) {
            me.xp = userXp;
            dirty = true;
          }
          if (dirty) {
            parsed.league.participants.sort((a, b) => b.xp - a.xp);
            const rank = parsed.league.participants.findIndex((p) => p.isCurrentUser) + 1;
            parsed.league.previousRank = rank;
            if (rank <= 7) parsed.league.overtakeAlert = null;
            saveSocialState(parsed);
          }
        }
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  const initial = buildInitialState(userName, userXp ?? 0);
  saveSocialState(initial);
  return initial;
}

export function saveSocialState(state: SocialState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SOCIAL_CHANGED_EVENT, { detail: state }));
  }
}

export function getUnreadSocialCount(state: SocialState): number {
  return state.feed.filter((e) => e.unread).length;
}

/** Module 1: Create 48h deep-link invite */
export function createSocialInvite(senderName: string, senderStreak: number): SocialInvite {
  const token = `inv_${Math.random().toString(36).slice(2, 8)}`;
  const now = Date.now();
  const invite: SocialInvite = {
    inviteId: token,
    senderName: senderName || 'Твій друг',
    senderAvatar: '🔥',
    senderStreak,
    createdAt: now,
    expiresAt: now + 48 * 3600 * 1000
  };
  const state = loadSocialState(senderName);
  state.invites = [invite, ...state.invites].slice(0, 10);
  saveSocialState(state);
  return invite;
}

export function buildInviteUrl(invite: SocialInvite): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin + window.location.pathname
      : 'https://icar6618.github.io/Time-Capital/';
  const params = new URLSearchParams({
    invite: invite.inviteId,
    from: invite.senderName,
    streak: String(invite.senderStreak)
  });
  return `${origin}?${params.toString()}`;
}

export function parseIncomingInviteFromUrl(): SocialInvite | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const inviteId = params.get('invite');
  if (!inviteId) return null;
  const now = Date.now();
  return {
    inviteId,
    senderName: params.get('from') || 'Твій друг',
    senderAvatar: '🔥',
    senderStreak: Math.max(1, Number(params.get('streak')) || 7),
    createdAt: now,
    expiresAt: now + 48 * 3600 * 1000
  };
}

export function acceptIncomingInvite(invite: SocialInvite): SocialState {
  const state = loadSocialState();
  const exists = state.friendStreaks.some((s) => s.friendName === invite.senderName);
  if (!exists && state.friendStreaks.length < 5) {
    state.friendStreaks.unshift({
      id: `fs_${invite.inviteId}`,
      friendName: invite.senderName,
      friendHandle: `@${invite.senderName.toLowerCase().replace(/\s+/g, '_')}`,
      friendAvatar: invite.senderAvatar || '🔥',
      daysCount: 0,
      userDoneToday: false,
      friendDoneToday: true,
      state: 'HALF_DONE',
      lastNudgeSentAt: null
    });
    state.feed.unshift({
      id: `ev_${Date.now()}`,
      type: 'STAGE_COMPLETED',
      actorName: invite.senderName,
      actorAvatar: invite.senderAvatar || '🔥',
      title: 'Спільний стрик розпочато!',
      subtitle: 'Виконай 1 дію сьогодні, щоб запалити 1-й день',
      createdAt: Date.now(),
      kudosCount: 1,
      userSticker: null,
      unread: true
    });
    saveSocialState(state);
  }
  return state;
}

/** Module 2 + 3 + 4: Called whenever user completes a task / focus session */
export function recordSocialActivity(xpDelta: number, userName = 'Ти'): {
  state: SocialState;
  newlyCompletedPairs: string[];
  questJustCompleted: boolean;
} {
  const state = loadSocialState(userName);
  const now = Date.now();
  const newlyCompletedPairs: string[] = [];

  // Module 2: Advance Friend Streaks
  state.friendStreaks = state.friendStreaks.map((fs) => {
    if (fs.userDoneToday) return fs;
    const updated: FriendStreak = { ...fs, userDoneToday: true, brokenAt: null };
    if (updated.friendDoneToday) {
      updated.daysCount += 1;
      newlyCompletedPairs.push(updated.friendName);
    }
    updated.state = computeStreakState(updated);
    return updated;
  });

  // Module 3: Advance Weekly Quest (with x2 Boost if active)
  const boostActive =
    state.weeklyQuest.activeBoostUntil !== null && state.weeklyQuest.activeBoostUntil > now;
  const effectiveXp = boostActive ? xpDelta * 2 : xpDelta;
  let questJustCompleted = false;

  if (!state.weeklyQuest.completed) {
    state.weeklyQuest.userPoints += effectiveXp;
    const total = state.weeklyQuest.userPoints + state.weeklyQuest.partnerPoints;
    if (total >= state.weeklyQuest.targetPoints) {
      state.weeklyQuest.completed = true;
      questJustCompleted = true;
      state.feed.unshift({
        id: `ev_q_${now}`,
        type: 'QUEST_WON',
        actorName: userName || 'Ти',
        actorAvatar: '👑',
        title: `Квест із ${state.weeklyQuest.partnerName} виконано!`,
        subtitle: `Набрано ${total} / ${state.weeklyQuest.targetPoints} XP разом`,
        createdAt: now,
        kudosCount: 1,
        userSticker: null,
        unread: true
      });
    }
  }

  // Module 4: Update Micro-League XP & Rank
  const me = state.league.participants.find((p) => p.isCurrentUser);
  if (me) {
    me.xp += effectiveXp;
    if (userName) me.name = userName;
  }
  state.league.participants.sort((a, b) => b.xp - a.xp);
  const newRank = state.league.participants.findIndex((p) => p.isCurrentUser) + 1;
  if (newRank <= 3) {
    state.league.overtakeAlert = null;
  }
  state.league.previousRank = newRank;

  saveSocialState(state);
  import('./supabaseClient')
    .then((m) => m.markMyLiveFriendStreaksDoneToday())
    .catch(() => {});
  return { state, newlyCompletedPairs, questJustCompleted };
}

/** Module 2: Send Nudge (12h cooldown per friend) */
export function sendFriendNudge(friendId: string): { ok: boolean; state: SocialState } {
  const state = loadSocialState();
  const now = Date.now();
  const target = state.friendStreaks.find((f) => f.id === friendId);
  if (!target) return { ok: false, state };
  if (target.lastNudgeSentAt && now - target.lastNudgeSentAt < 12 * 3600 * 1000) {
    return { ok: false, state };
  }
  target.lastNudgeSentAt = now;
  saveSocialState(state);
  return { ok: true, state };
}

/** Module 3: Send Gift x2 Boost (20 $TIME, 24h cooldown) */
export function sendQuestGiftBoost(): { ok: boolean; state: SocialState } {
  const state = loadSocialState();
  const now = Date.now();
  if (state.weeklyQuest.lastBoostSentAt && now - state.weeklyQuest.lastBoostSentAt < 24 * 3600 * 1000) {
    return { ok: false, state };
  }
  state.weeklyQuest.lastBoostSentAt = now;
  // Also grant mutual 15-min x2 boost & partner response points
  state.weeklyQuest.activeBoostUntil = now + 15 * 60 * 1000;
  state.weeklyQuest.partnerPoints += 35;
  saveSocialState(state);
  return { ok: true, state };
}

export function claimWeeklyQuestReward(): { rewardTime: number; state: SocialState } {
  const state = loadSocialState();
  if (!state.weeklyQuest.completed || state.weeklyQuest.rewardClaimed) {
    return { rewardTime: 0, state };
  }
  state.weeklyQuest.rewardClaimed = true;
  state.completedQuestsCount += 1;
  saveSocialState(state);
  return { rewardTime: state.weeklyQuest.rewardTime, state };
}

/** Module 5: Single-Tap Kudos / Long-Press Sticker */
export function sendEventKudos(eventId: string, sticker: KudosSticker = '👏'): SocialState {
  const state = loadSocialState();
  const ev = state.feed.find((e) => e.id === eventId);
  if (ev) {
    if (!ev.userSticker) ev.kudosCount += 1;
    ev.userSticker = sticker;
    ev.unread = false;
    saveSocialState(state);
  }
  return state;
}

export interface LeagueTransitionResult {
  outcome: 'promoted' | 'stayed' | 'demoted';
  rank: number;
  oldTier: LeagueTierDef;
  newTier: LeagueTierDef;
  rewardTime: number;
  state: SocialState;
}

export function resolveWeeklyLeagueCycle(userName = 'Ти', userXp = 300): LeagueTransitionResult {
  const state = loadSocialState(userName, userXp);
  const rank = state.league.participants.findIndex((p) => p.isCurrentUser) + 1;
  const oldTier = getLeagueTierDef(state.league.leagueTier);

  let outcome: 'promoted' | 'stayed' | 'demoted' = 'stayed';
  let nextTierNum = oldTier.tier;
  let rewardTime = 0;

  if (rank <= 3) {
    outcome = 'promoted';
    nextTierNum = Math.min(15, oldTier.tier + 1);
    rewardTime = rank === 1 ? 150 : rank === 2 ? 100 : 60;
  } else if (rank >= 26 && oldTier.tier > 1) {
    outcome = 'demoted';
    nextTierNum = Math.max(1, oldTier.tier - 1);
  }

  const newTier = getLeagueTierDef(nextTierNum);
  state.league = {
    ...buildInitialLeague(userName, userXp),
    leagueTier: newTier.tier,
    leagueName: newTier.name
  };

  if (rank <= 3) {
    state.feed.unshift({
      id: `ev_lg_${Date.now()}`,
      type: 'LEAGUE_TOP_3',
      actorName: userName || 'Ти',
      actorAvatar: '👑',
      title: `Посів(ла) #${rank} місце та перейшов у ${newTier.name}!`,
      subtitle: `Нагорода: +${rewardTime} $TIME`,
      createdAt: Date.now(),
      kudosCount: 1,
      userSticker: null,
      unread: true
    });
  }

  saveSocialState(state);
  return { outcome, rank, oldTier, newTier, rewardTime, state };
}

export function markFeedRead(): SocialState {
  const state = loadSocialState();
  let changed = false;
  state.feed.forEach((e) => {
    if (e.unread) {
      e.unread = false;
      changed = true;
    }
  });
  if (changed) saveSocialState(state);
  return state;
}

export function shareRecipeToFeed(
  recipe: SharedRecipePayload,
  actorName?: string
): SocialState {
  const state = loadSocialState();
  const displayName =
    actorName?.trim() ||
    (() => {
      try {
        const raw = localStorage.getItem('time_capital_onboarding_profile_v1');
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed?.name || 'Ти';
      } catch {
        return 'Ти';
      }
    })();

  state.feed.unshift({
    id: `ev_rec_${Date.now()}`,
    type: 'RECIPE_SHARED',
    actorName: displayName,
    actorAvatar: '🍽️',
    title: recipe.title,
    subtitle: `${recipe.prepTimeMinutes} хв · ${recipe.servings} порц. · ${recipe.ingredients.length} інгр.`,
    createdAt: Date.now(),
    kudosCount: 1,
    userSticker: null,
    unread: true,
    isOwnPost: true,
    recipePayload: recipe
  });
  saveSocialState(state);
  return state;
}
