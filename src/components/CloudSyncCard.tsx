import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  getCurrentCloudUser,
  getSupabase,
  isSupabaseConfigured,
  pullCloudSnapshot,
  pushCloudSnapshot,
  signInWithOAuthProvider,
  signOutCloud
} from '../utils/supabaseClient';
import { playAppSound, triggerHaptic } from '../utils/userPrefs';

export function CloudSyncCard() {
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    getCurrentCloudUser().then(setUser).catch(() => {});
    const sb = getSupabase();
    if (!sb) return;
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setBusy(true);
    setStatusMsg(null);
    playAppSound('tap');
    const res = await signInWithOAuthProvider(provider);
    if (res.error) setStatusMsg(res.error);
    setBusy(false);
  };

  const handlePush = async () => {
    setBusy(true);
    setStatusMsg(null);
    const res = await pushCloudSnapshot();
    setStatusMsg(res.message);
    playAppSound(res.ok ? 'success' : 'tap');
    triggerHaptic('medium');
    setBusy(false);
  };

  const handlePull = async () => {
    setBusy(true);
    setStatusMsg(null);
    const res = await pullCloudSnapshot();
    setStatusMsg(res.message);
    playAppSound(res.ok ? 'success' : 'tap');
    triggerHaptic('medium');
    setBusy(false);
    if (res.ok && res.restoredKeys && res.restoredKeys > 0) {
      window.setTimeout(() => window.location.reload(), 900);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    await signOutCloud();
    setUser(null);
    setStatusMsg('Вийшов із хмарного акаунту');
    setBusy(false);
  };

  return (
    <div className="tc-card space-y-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-purple-300">
            ☁️ Хмара та Жива Арена (Supabase)
          </p>
          <p className="mt-0.5 text-[0.88rem] font-extrabold text-white">
            {user ? user.email || 'Акаунт підключено' : 'Синхронізація між пристроями'}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-[0.62rem] font-extrabold ${
            user
              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
              : isSupabaseConfigured
                ? 'border-purple-400/35 bg-purple-500/15 text-purple-200'
                : 'border-amber-400/35 bg-amber-500/15 text-amber-200'
          }`}
        >
          {user ? '● Online' : isSupabaseConfigured ? 'Готово' : 'Потрібен .env'}
        </span>
      </div>

      {!isSupabaseConfigured ? (
        <p className="rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-[0.72rem] leading-relaxed text-amber-100">
          Бекенд-код готовий! Щоб увімкнути Google/Apple вхід і живу Арену, додай{' '}
          <code className="font-mono text-amber-200">VITE_SUPABASE_URL</code> та{' '}
          <code className="font-mono text-amber-200">VITE_SUPABASE_ANON_KEY</code> у{' '}
          <code className="font-mono text-amber-200">.env</code> і виконай{' '}
          <code className="font-mono text-amber-200">supabase/schema.sql</code>.
        </p>
      ) : user ? (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handlePush}
              className="cursor-pointer rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 py-2.5 text-[0.76rem] font-extrabold text-white disabled:opacity-50"
            >
              ⬆️ Зберегти в хмару
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handlePull}
              className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.07] py-2.5 text-[0.76rem] font-extrabold text-white disabled:opacity-50"
            >
              ⬇️ Відновити
            </button>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSignOut}
            className="w-full cursor-pointer py-1 text-center text-[0.72rem] font-bold text-white/50 hover:text-rose-300"
          >
            Вийти з акаунту
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => handleOAuth('google')}
          className="w-full cursor-pointer rounded-xl border border-white/20 bg-white/[0.08] py-2.5 text-[0.8rem] font-extrabold text-white transition hover:bg-white/[0.14] disabled:opacity-50"
        >
          G Увійти через Google
        </button>
      )}

      {statusMsg && (
        <p className="rounded-xl border border-purple-400/25 bg-purple-500/15 px-3 py-1.5 text-center text-[0.72rem] font-bold text-purple-100">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
