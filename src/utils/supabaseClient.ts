import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
);

let _client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured || !SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  if (!_client) {
    _client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
  }
  return _client;
}

export async function getCurrentCloudUser(): Promise<User | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}

export async function signInWithOAuthProvider(provider: 'google' | 'apple'): Promise<{ error?: string }> {
  const sb = getSupabase();
  if (!sb) {
    return { error: 'Supabase ще не підключено (додай ключі у .env).' };
  }
  const { error } = await sb.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined
    }
  });
  return error ? { error: error.message } : {};
}

export async function signOutCloud(): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.auth.signOut();
}

function collectLocalStateSnapshot(): Record<string, string> {
  const snapshot: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('tc3_')) {
        const val = localStorage.getItem(k);
        if (val !== null) snapshot[k] = val;
      }
    }
  } catch {
    // ignore
  }
  return snapshot;
}

export async function pushCloudSnapshot(): Promise<{ ok: boolean; message: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, message: 'Supabase не налаштовано' };
  const user = await getCurrentCloudUser();
  if (!user) return { ok: false, message: 'Спочатку увійди в акаунт' };

  const payload = collectLocalStateSnapshot();
  const { error } = await sb.from('user_cloud_snapshots').upsert({
    user_id: user.id,
    payload,
    updated_at: new Date().toISOString()
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true, message: `Збережено в хмару (${Object.keys(payload).length} модулів)` };
}

export async function pullCloudSnapshot(): Promise<{ ok: boolean; message: string; restoredKeys?: number }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, message: 'Supabase не налаштовано' };
  const user = await getCurrentCloudUser();
  if (!user) return { ok: false, message: 'Спочатку увійди в акаунт' };

  const { data, error } = await sb
    .from('user_cloud_snapshots')
    .select('payload')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) return { ok: false, message: error.message };
  if (!data?.payload || typeof data.payload !== 'object') {
    return { ok: false, message: 'У хмарі ще немає збереженої копії' };
  }

  let count = 0;
  for (const [k, v] of Object.entries(data.payload as Record<string, unknown>)) {
    if (k.startsWith('tc3_') && typeof v === 'string') {
      try {
        localStorage.setItem(k, v);
        count++;
      } catch {
        // ignore quota errors
      }
    }
  }
  return { ok: true, message: `Відновлено ${count} модулів із хмари`, restoredKeys: count };
}

export interface LiveLeagueRow {
  id: string;
  display_name: string;
  avatar: string;
  weekly_xp: number;
  streak_days: number;
}

export async function syncLiveArenaProfile(params: {
  displayName: string;
  xp: number;
  weeklyXp: number;
  timeBalance: number;
  streakDays: number;
  leagueTier: number;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  const user = await getCurrentCloudUser();
  if (!user) return;

  await sb.from('profiles').upsert({
    id: user.id,
    display_name: params.displayName || 'Гравець',
    xp: params.xp,
    weekly_xp: params.weeklyXp,
    time_balance: params.timeBalance,
    streak_days: params.streakDays,
    league_tier: Math.min(15, Math.max(1, params.leagueTier)),
    updated_at: new Date().toISOString()
  });
}

export async function fetchLiveLeagueCohort(leagueTier: number): Promise<LiveLeagueRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('profiles')
    .select('id, display_name, avatar, weekly_xp, streak_days')
    .eq('league_tier', leagueTier)
    .order('weekly_xp', { ascending: false })
    .limit(30);

  if (error || !data) return [];
  return data as LiveLeagueRow[];
}

export interface LiveFriendStreakRow {
  id: string;
  friendId: string;
  friendName: string;
  friendAvatar: string;
  daysCount: number;
  myDoneToday: boolean;
  friendDoneToday: boolean;
  lastNudgeAt: number | null;
  nudgedMeRecently: boolean;
}

function todayIsoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function createCloudInvite(params: {
  inviteId: string;
  senderName: string;
  senderStreak: number;
  expiresAt: number;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  const user = await getCurrentCloudUser();
  if (!user) return;
  await sb.from('arena_invites').upsert({
    invite_id: params.inviteId,
    sender_id: user.id,
    sender_name: params.senderName || 'Гравець',
    sender_streak: params.senderStreak,
    expires_at: new Date(params.expiresAt).toISOString()
  });
}

export async function acceptCloudInvite(inviteId: string): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const user = await getCurrentCloudUser();
  if (!user) return false;

  const { data: inv } = await sb
    .from('arena_invites')
    .select('invite_id, sender_id, accepted_by')
    .eq('invite_id', inviteId)
    .maybeSingle();

  if (!inv || !inv.sender_id || inv.sender_id === user.id) return false;

  await sb
    .from('arena_invites')
    .update({ accepted_by: user.id })
    .eq('invite_id', inviteId);

  const [uA, uB] = inv.sender_id < user.id ? [inv.sender_id, user.id] : [user.id, inv.sender_id];
  await sb.from('friend_streaks').upsert(
    { user_a: uA, user_b: uB, days_count: 0 },
    { onConflict: 'user_a,user_b' }
  );
  return true;
}

export async function fetchLiveFriendStreaks(): Promise<LiveFriendStreakRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const user = await getCurrentCloudUser();
  if (!user) return [];

  const { data: rows, error } = await sb
    .from('friend_streaks')
    .select('id, user_a, user_b, days_count, last_done_a, last_done_b, last_nudge_at, last_nudge_by')
    .or(`user_a.eq.${user.id},user_b.eq.${user.id}`);

  if (error || !rows || rows.length === 0) return [];

  const friendIds = rows.map((r) => (r.user_a === user.id ? r.user_b : r.user_a));
  const { data: profs } = await sb
    .from('profiles')
    .select('id, display_name, avatar')
    .in('id', friendIds);

  const profMap = new Map<string, { display_name: string; avatar: string }>();
  for (const p of profs || []) {
    profMap.set(p.id, { display_name: p.display_name, avatar: p.avatar });
  }

  const today = todayIsoDate();
  const twelveHrsAgo = Date.now() - 12 * 60 * 60 * 1000;

  return rows.map((r) => {
    const isA = r.user_a === user.id;
    const friendId = isA ? r.user_b : r.user_a;
    const prof = profMap.get(friendId);
    const myDoneToday = (isA ? r.last_done_a : r.last_done_b) === today;
    const friendDoneToday = (isA ? r.last_done_b : r.last_done_a) === today;
    const nudgeMs = r.last_nudge_at ? new Date(r.last_nudge_at).getTime() : null;
    const nudgedMeRecently = Boolean(
      nudgeMs && nudgeMs > twelveHrsAgo && r.last_nudge_by && r.last_nudge_by !== user.id
    );
    return {
      id: r.id,
      friendId,
      friendName: prof?.display_name || 'Друг',
      friendAvatar: prof?.avatar || '🔥',
      daysCount: r.days_count || 0,
      myDoneToday,
      friendDoneToday,
      lastNudgeAt: nudgeMs,
      nudgedMeRecently
    };
  });
}

export async function markMyLiveFriendStreaksDoneToday(): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  const user = await getCurrentCloudUser();
  if (!user) return;

  const today = todayIsoDate();
  const { data: rows } = await sb
    .from('friend_streaks')
    .select('id, user_a, user_b, days_count, last_done_a, last_done_b')
    .or(`user_a.eq.${user.id},user_b.eq.${user.id}`);

  for (const r of rows || []) {
    const isA = r.user_a === user.id;
    const alreadyDone = (isA ? r.last_done_a : r.last_done_b) === today;
    if (alreadyDone) continue;
    const otherDone = (isA ? r.last_done_b : r.last_done_a) === today;
    const nextDays = otherDone ? (r.days_count || 0) + 1 : r.days_count || 0;
    await sb
      .from('friend_streaks')
      .update(
        isA
          ? { last_done_a: today, days_count: nextDays }
          : { last_done_b: today, days_count: nextDays }
      )
      .eq('id', r.id);
  }
}

export async function sendLiveFriendNudge(streakId: string): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const user = await getCurrentCloudUser();
  if (!user) return false;

  const { error } = await sb
    .from('friend_streaks')
    .update({
      last_nudge_at: new Date().toISOString(),
      last_nudge_by: user.id
    })
    .eq('id', streakId);

  return !error;
}

