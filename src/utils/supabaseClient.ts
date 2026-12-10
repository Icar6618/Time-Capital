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
