export const PREFS_STORAGE_KEY = 'tc3_user_prefs_v1';
export const PREFS_CHANGED_EVENT = 'tc3-prefs-changed';

export type ClickSoundStyle = 'taptic' | 'bubble' | 'typewriter' | 'crystal' | 'chronos';

export interface ClickSoundOption {
  id: ClickSoundStyle;
  title: string;
  desc: string;
  icon: string;
}

export const CLICK_SOUND_OPTIONS: ClickSoundOption[] = [
  { id: 'taptic', title: 'iOS Taptic', desc: 'Чіткий фірмовий клік iPhone', icon: '📱' },
  { id: 'bubble', title: 'Водяна крапля', desc: 'М’який плавний звук краплі води', icon: '💧' },
  { id: 'typewriter', title: 'Механічна клавіша', desc: 'Тактильне клацання світча клавіатури', icon: '⌨️' }
];

export interface UserPrefs {
  soundEffects: boolean;
  clickSound: ClickSoundStyle;
  buttonVolume: number; // 0..100
  alertVolume: number; // 0..100
  vibration: boolean;
  animations: boolean;
  motivationalMessages: boolean;
  teamStreaks: boolean;
}

export const DEFAULT_PREFS: UserPrefs = {
  soundEffects: true,
  clickSound: 'taptic',
  buttonVolume: 85,
  alertVolume: 85,
  vibration: false,
  animations: false,
  motivationalMessages: false,
  teamStreaks: false
};

export function getUserPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveUserPrefs(next: UserPrefs): void {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  applyMotionPreference(next.animations);
  window.dispatchEvent(new CustomEvent(PREFS_CHANGED_EVENT, { detail: next }));
}

export function applyMotionPreference(animationsEnabled: boolean): void {
  if (typeof document === 'undefined') return;
  if (animationsEnabled) {
    document.documentElement.removeAttribute('data-reduce-motion');
  } else {
    document.documentElement.setAttribute('data-reduce-motion', '1');
  }
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

let lastClickSoundAt = 0;

export function playClickSound(overrideStyle?: ClickSoundStyle): void {
  const prefs = getUserPrefs();
  if (!prefs.soundEffects && !overrideStyle) return;
  const nowMs = Date.now();
  if (nowMs - lastClickSoundAt < 180) return;
  lastClickSoundAt = nowMs;
  const ctx = getAudioContext();
  if (!ctx) return;

  const style = overrideStyle ?? prefs.clickSound ?? 'taptic';
  const volRatio = Math.max(0, Math.min(1, (prefs.buttonVolume ?? 85) / 100));
  if (volRatio <= 0.005 && !overrideStyle) return;
  const boost = Math.max(0.05, volRatio) * 3.8;
  const now = ctx.currentTime;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (style === 'taptic') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.022);
      gain.gain.setValueAtTime(Math.min(0.45, 0.095 * boost), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (style === 'bubble') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.045);
      gain.gain.setValueAtTime(Math.min(0.4, 0.075 * boost), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (style === 'typewriter') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(1250, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.018);
      gain.gain.setValueAtTime(Math.min(0.32, 0.055 * boost), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      osc.start(now);
      osc.stop(now + 0.025);
    } else if (style === 'crystal') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, now);
      osc.frequency.exponentialRampToValueAtTime(2093, now + 0.06);
      gain.gain.setValueAtTime(Math.min(0.32, 0.055 * boost), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.start(now);
      osc.stop(now + 0.09);
    } else {
      // chronos
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(2200, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.014);
      gain.gain.setValueAtTime(Math.min(0.4, 0.085 * boost), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      osc.start(now);
      osc.stop(now + 0.022);
    }
  } catch {
    // ignore audio errors
  }
}

export function playAppSound(kind: 'tap' | 'success' | 'celebrate' = 'tap'): void {
  if (kind === 'tap') {
    playClickSound();
    return;
  }
  const prefs = getUserPrefs();
  if (!prefs.soundEffects) return;
  const alertRatio = Math.max(0, Math.min(1, (prefs.alertVolume ?? 85) / 100));
  if (alertRatio <= 0.005) return;
  const peakGain = Math.min(0.4, 0.32 * alertRatio);
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes =
      kind === 'celebrate'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'success'
          ? [587.33, 880]
          : [440];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + idx * 0.065 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.2);
    });
  } catch {
    // ignore audio context errors
  }
}

export function triggerHaptic(kind: 'light' | 'medium' | 'success' = 'light'): void {
  const prefs = getUserPrefs();
  if (!prefs.vibration) return;
  try {
    const bridge = (
      window as unknown as {
        TimeCapitalBridge?: {
          vibrateMode?: (style: string) => void;
          vibrateClick?: () => void;
        };
      }
    ).TimeCapitalBridge;
    if (bridge?.vibrateMode) {
      const style = kind === 'success' ? 'double' : kind === 'medium' ? 'crisp' : 'soft';
      bridge.vibrateMode(style);
      return;
    }
    if (bridge?.vibrateClick) {
      bridge.vibrateClick();
      return;
    }
  } catch {
    // fallback to web vibrate
  }
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    if (kind === 'success') {
      navigator.vibrate([25, 45, 35]);
    } else if (kind === 'medium') {
      navigator.vibrate(30);
    } else {
      navigator.vibrate(18);
    }
  } catch {
    // ignore
  }
}

export const MOTIVATIONAL_QUOTES = [
  'Кожна година фокусу сьогодні — це капітал твоєї свободи завтра.',
  'Дисципліна будує те, про що мотивація лише мріє.',
  'Маленькі щоденні кроки створюють нестримний імпульс.',
  'Твій час — найцінніший актив. Інвестуй його свідомо.',
  'Ще один виконаний крок — і ти вже попереду вчорашнього себе.'
];

export function getDailyMotivation(): string {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % MOTIVATIONAL_QUOTES.length;
  return MOTIVATIONAL_QUOTES[dayIndex];
}
