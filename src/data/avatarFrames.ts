export type FrameRarity = 'basic' | 'medium' | 'rare' | 'mythic';
export type FrameAnimationTier = 'none' | 'basic' | 'cool' | 'super';

export interface AvatarFrameDef {
  id: string;
  index: number;
  name: string;
  rarity: FrameRarity;
  price: number;
  ringStyle: string;
  glowStyle: string;
  badgeEmoji?: string;
  animated?: boolean;
  animationTier?: FrameAnimationTier;
}

export const FRAME_RARITY_META: Record<
  FrameRarity,
  { label: string; pillCls: string }
> = {
  basic: {
    label: 'Базова',
    pillCls: 'border-white/20 bg-white/10 text-white/80'
  },
  medium: {
    label: 'Середня',
    pillCls: 'border-purple-400/50 bg-purple-500/20 text-purple-200'
  },
  rare: {
    label: 'Рідкісна',
    pillCls: 'border-amber-400/60 bg-amber-500/20 text-amber-200'
  },
  mythic: {
    label: 'Супер-рідкісна',
    pillCls: 'border-rose-400/75 bg-gradient-to-r from-amber-500/30 via-fuchsia-500/30 to-rose-500/30 text-amber-100'
  }
};

export const AVATAR_FRAMES: AvatarFrameDef[] = [
  // ==================== 20 БАЗОВИХ (100 -> 480 $TIME, крок +20) ====================
  { id: 'f-01', index: 1, name: 'Графіт', rarity: 'basic', price: 100, ringStyle: 'linear-gradient(135deg, #64748b, #334155)', glowStyle: '0 0 10px rgba(100,116,139,0.4)' },
  { id: 'f-02', index: 2, name: 'Срібло', rarity: 'basic', price: 120, ringStyle: 'linear-gradient(135deg, #e2e8f0, #94a3b8)', glowStyle: '0 0 10px rgba(226,232,240,0.4)' },
  { id: 'f-03', index: 3, name: 'Бронза', rarity: 'basic', price: 140, ringStyle: 'linear-gradient(135deg, #d97706, #78350f)', glowStyle: '0 0 10px rgba(217,119,6,0.4)' },
  { id: 'f-04', index: 4, name: 'Мідь', rarity: 'basic', price: 160, ringStyle: 'linear-gradient(135deg, #ea580c, #9a3412)', glowStyle: '0 0 10px rgba(234,88,12,0.4)' },
  { id: 'f-05', index: 5, name: 'Лаванда', rarity: 'basic', price: 180, ringStyle: 'linear-gradient(135deg, #c084fc, #7e22ce)', glowStyle: '0 0 12px rgba(192,132,252,0.45)' },
  { id: 'f-06', index: 6, name: 'Фіалка', rarity: 'basic', price: 200, ringStyle: 'linear-gradient(135deg, #a855f7, #581c87)', glowStyle: '0 0 12px rgba(168,85,247,0.45)' },
  { id: 'f-07', index: 7, name: 'Слива', rarity: 'basic', price: 220, ringStyle: 'linear-gradient(135deg, #d946ef, #701a75)', glowStyle: '0 0 12px rgba(217,70,239,0.45)' },
  { id: 'f-08', index: 8, name: 'Троянда', rarity: 'basic', price: 240, ringStyle: 'linear-gradient(135deg, #fb7185, #be123c)', glowStyle: '0 0 12px rgba(251,113,133,0.45)' },
  { id: 'f-09', index: 9, name: 'Рубін', rarity: 'basic', price: 260, ringStyle: 'linear-gradient(135deg, #ef4444, #991b1b)', glowStyle: '0 0 12px rgba(239,68,68,0.45)' },
  { id: 'f-10', index: 10, name: 'Бурштин', rarity: 'basic', price: 280, ringStyle: 'linear-gradient(135deg, #f59e0b, #b45309)', glowStyle: '0 0 12px rgba(245,158,11,0.45)' },
  { id: 'f-11', index: 11, name: 'Мед', rarity: 'basic', price: 300, ringStyle: 'linear-gradient(135deg, #fbbf24, #d97706)', glowStyle: '0 0 12px rgba(251,191,36,0.45)' },
  { id: 'f-12', index: 12, name: 'Лайм', rarity: 'basic', price: 320, ringStyle: 'linear-gradient(135deg, #a3e635, #4d7c0f)', glowStyle: '0 0 12px rgba(163,230,53,0.4)' },
  { id: 'f-13', index: 13, name: 'Смарагд', rarity: 'basic', price: 340, ringStyle: 'linear-gradient(135deg, #34d399, #047857)', glowStyle: '0 0 12px rgba(52,211,153,0.45)' },
  { id: 'f-14', index: 14, name: 'Нефрит', rarity: 'basic', price: 360, ringStyle: 'linear-gradient(135deg, #2dd4bf, #0f766e)', glowStyle: '0 0 12px rgba(45,212,191,0.45)' },
  { id: 'f-15', index: 15, name: 'Індиго', rarity: 'basic', price: 380, ringStyle: 'linear-gradient(135deg, #818cf8, #3730a3)', glowStyle: '0 0 12px rgba(129,140,248,0.45)' },
  { id: 'f-16', index: 16, name: 'Обсидіан', rarity: 'basic', price: 400, ringStyle: 'linear-gradient(135deg, #4c1d95, #1e1b4b, #9333ea)', glowStyle: '0 0 14px rgba(147,51,234,0.5)' },
  { id: 'f-17', index: 17, name: 'Перлина', rarity: 'basic', price: 420, ringStyle: 'linear-gradient(135deg, #fdf4ff, #e9d5ff, #c084fc)', glowStyle: '0 0 14px rgba(233,213,255,0.5)' },
  { id: 'f-18', index: 18, name: 'Корал', rarity: 'basic', price: 440, ringStyle: 'linear-gradient(135deg, #fb923c, #f43f5e)', glowStyle: '0 0 14px rgba(244,63,94,0.45)' },
  { id: 'f-19', index: 19, name: 'Шампань', rarity: 'basic', price: 460, ringStyle: 'linear-gradient(135deg, #fef3c7, #f59e0b, #fde68a)', glowStyle: '0 0 14px rgba(251,191,36,0.5)' },
  { id: 'f-20', index: 20, name: 'Аметист', rarity: 'basic', price: 480, ringStyle: 'linear-gradient(135deg, #e879f9, #7c3aed, #c084fc)', glowStyle: '0 0 15px rgba(192,132,252,0.55)' },

  // ==================== 10 СЕРЕДНІХ (600 -> 1500 $TIME, крок +100) ====================
  { id: 'f-21', index: 21, name: 'Неон-Іскра', rarity: 'medium', price: 600, ringStyle: 'linear-gradient(135deg, #c026d3, #7c3aed, #f472b6)', glowStyle: '0 0 18px rgba(192,38,211,0.65)', badgeEmoji: '⚡' },
  { id: 'f-22', index: 22, name: 'Сонячний спалах', rarity: 'medium', price: 700, ringStyle: 'linear-gradient(135deg, #fde047, #f97316, #dc2626)', glowStyle: '0 0 18px rgba(249,115,22,0.65)', badgeEmoji: '☀️' },
  { id: 'f-23', index: 23, name: 'Лісова магія', rarity: 'medium', price: 800, ringStyle: 'linear-gradient(135deg, #4ade80, #059669, #a3e635)', glowStyle: '0 0 18px rgba(16,185,129,0.65)', badgeEmoji: '🌿' },
  { id: 'f-24', index: 24, name: 'Кривавий місяць', rarity: 'medium', price: 900, ringStyle: 'linear-gradient(135deg, #f43f5e, #881337, #fb7185)', glowStyle: '0 0 18px rgba(244,63,94,0.65)', badgeEmoji: '🌙' },
  { id: 'f-25', index: 25, name: 'Золото інків', rarity: 'medium', price: 1000, ringStyle: 'linear-gradient(135deg, #fef08a, #ca8a04, #f59e0b)', glowStyle: '0 0 20px rgba(234,179,8,0.65)', badgeEmoji: '✨' },
  { id: 'f-26', index: 26, name: 'Ультрафіолет', rarity: 'medium', price: 1100, ringStyle: 'linear-gradient(135deg, #a855f7, #4f46e5, #e879f9)', glowStyle: '0 0 20px rgba(168,85,247,0.7)', badgeEmoji: '🔮', animated: true, animationTier: 'basic' },
  { id: 'f-27', index: 27, name: 'Лавовий потік', rarity: 'medium', price: 1200, ringStyle: 'linear-gradient(135deg, #fb923c, #ef4444, #7f1d1d)', glowStyle: '0 0 20px rgba(239,68,68,0.7)', badgeEmoji: '🔥', animated: true, animationTier: 'basic' },
  { id: 'f-28', index: 28, name: 'Королівський оксамит', rarity: 'medium', price: 1300, ringStyle: 'linear-gradient(135deg, #9333ea, #be185d, #f59e0b)', glowStyle: '0 0 20px rgba(190,24,93,0.65)', badgeEmoji: '💎', animated: true, animationTier: 'basic' },
  { id: 'f-29', index: 29, name: 'Зоряний пил', rarity: 'medium', price: 1400, ringStyle: 'linear-gradient(135deg, #f5d0fe, #8b5cf6, #fde68a)', glowStyle: '0 0 20px rgba(139,92,246,0.7)', badgeEmoji: '🌟', animated: true, animationTier: 'basic' },
  { id: 'f-30', index: 30, name: 'Імператорський нефрит', rarity: 'medium', price: 1500, ringStyle: 'linear-gradient(135deg, #10b981, #fbbf24, #047857)', glowStyle: '0 0 20px rgba(16,185,129,0.7)', badgeEmoji: '🐉', animated: true, animationTier: 'basic' },

  // ==================== 5 РІДКІСНИХ (2000 -> 4000 $TIME, крок +500 · крута анімація) ====================
  { id: 'f-31', index: 31, name: 'Фенікс відродження', rarity: 'rare', price: 2000, ringStyle: 'conic-gradient(from 0deg, #f59e0b, #ef4444, #f97316, #fde047, #f59e0b)', glowStyle: '0 0 24px rgba(249,115,22,0.85)', badgeEmoji: '🔥', animated: true, animationTier: 'cool' },
  { id: 'f-32', index: 32, name: 'Галактичний вихор', rarity: 'rare', price: 2500, ringStyle: 'conic-gradient(from 0deg, #a855f7, #ec4899, #6366f1, #e879f9, #a855f7)', glowStyle: '0 0 24px rgba(168,85,247,0.85)', badgeEmoji: '🌌', animated: true, animationTier: 'cool' },
  { id: 'f-33', index: 33, name: 'Алхімія часу', rarity: 'rare', price: 3000, ringStyle: 'conic-gradient(from 0deg, #fbbf24, #7c3aed, #fde047, #9333ea, #fbbf24)', glowStyle: '0 0 26px rgba(251,191,36,0.85)', badgeEmoji: '⏳', animated: true, animationTier: 'cool' },
  { id: 'f-34', index: 34, name: 'Смарагдова буря', rarity: 'rare', price: 3500, ringStyle: 'conic-gradient(from 0deg, #34d399, #10b981, #fde047, #059669, #34d399)', glowStyle: '0 0 26px rgba(52,211,153,0.85)', badgeEmoji: '⚡', animated: true, animationTier: 'cool' },
  { id: 'f-35', index: 35, name: 'Багряна корона', rarity: 'rare', price: 4000, ringStyle: 'conic-gradient(from 0deg, #f43f5e, #fbbf24, #be123c, #fda4af, #f43f5e)', glowStyle: '0 0 28px rgba(244,63,94,0.85)', badgeEmoji: '👑', animated: true, animationTier: 'cool' },

  // ==================== 1 СУПЕР-РІДКІСНА (7500 $TIME · супер-анімація) ====================
  {
    id: 'f-36',
    index: 36,
    name: 'Корона Вічності',
    rarity: 'mythic',
    price: 7500,
    ringStyle: 'conic-gradient(from 0deg, #fde047, #f43f5e, #a855f7, #ec4899, #f59e0b, #fde047)',
    glowStyle: '0 0 34px rgba(251,191,36,0.95), 0 0 18px rgba(168,85,247,0.85)',
    badgeEmoji: '👑',
    animated: true,
    animationTier: 'super'
  }
];

export const OWNED_FRAMES_KEY = 'tc3_owned_frames_v1';
export const EQUIPPED_FRAME_KEY = 'tc3_equipped_frame_v1';
export const FRAME_CHANGED_EVENT = 'tc3-frame-changed';

export const OWNED_BANNER_FRAMES_KEY = 'tc3_owned_banner_frames_v1';
export const EQUIPPED_BANNER_FRAME_KEY = 'tc3_equipped_banner_frame_v1';
export const BANNER_FRAME_CHANGED_EVENT = 'tc3-banner-frame-changed';

export function getOwnedBannerFrameIds(): string[] {
  try {
    const raw = localStorage.getItem(OWNED_BANNER_FRAMES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getEquippedBannerFrameId(): string | null {
  try {
    return localStorage.getItem(EQUIPPED_BANNER_FRAME_KEY);
  } catch {
    return null;
  }
}

export function saveOwnedBannerFrameIds(ids: string[]) {
  try {
    localStorage.setItem(OWNED_BANNER_FRAMES_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function setEquippedBannerFrameId(id: string | null) {
  try {
    if (id) localStorage.setItem(EQUIPPED_BANNER_FRAME_KEY, id);
    else localStorage.removeItem(EQUIPPED_BANNER_FRAME_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(BANNER_FRAME_CHANGED_EVENT, { detail: id }));
}

export function getOwnedFrameIds(): string[] {
  try {
    const raw = localStorage.getItem(OWNED_FRAMES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getEquippedFrameId(): string | null {
  try {
    return localStorage.getItem(EQUIPPED_FRAME_KEY);
  } catch {
    return null;
  }
}

export function getEquippedFrame(): AvatarFrameDef | null {
  const id = getEquippedFrameId();
  if (!id) return null;
  return AVATAR_FRAMES.find((f) => f.id === id) || null;
}

export function saveOwnedFrameIds(ids: string[]) {
  try {
    localStorage.setItem(OWNED_FRAMES_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function setEquippedFrameId(id: string | null) {
  try {
    if (id) localStorage.setItem(EQUIPPED_FRAME_KEY, id);
    else localStorage.removeItem(EQUIPPED_FRAME_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(FRAME_CHANGED_EVENT, { detail: id }));
}
