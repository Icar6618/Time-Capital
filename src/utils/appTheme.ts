import type React from 'react';

export type AppThemeId = 'purple';
export type AppBgPreset = 'default' | 'chrono-nebula' | 'neuro-matrix' | 'cyber-grid' | 'custom';

export interface AppThemeSettings {
  themeId: AppThemeId;
  bgPreset: AppBgPreset;
  customImage: string | null;
  customBlur: number; // 0..20 px
  customDim: number; // 0..85 %
}

export const APP_THEME_STORAGE_KEY = 'tc3_app_theme_v1';
export const APP_THEME_CHANGED_EVENT = 'tc3_app_theme_changed';

export const DEFAULT_APP_THEME: AppThemeSettings = {
  themeId: 'purple',
  bgPreset: 'default',
  customImage: null,
  customBlur: 4,
  customDim: 45
};

export interface ThemePaletteMeta {
  id: AppThemeId;
  nameUk: string;
  nameEn: string;
  descUk: string;
  descEn: string;
  emoji: string;
  accent: string;
  accentStrong: string;
  accentDark: string;
  bg: string;
  bgTop: string;
  bgMid: string;
  primaryRgb: string;
  gridRgb: string;
}

export const THEME_PALETTES: ThemePaletteMeta[] = [
  {
    id: 'purple',
    nameUk: 'Космічний Фіолет',
    nameEn: 'Cosmic Purple',
    descUk: 'Фірмовий неоновий стиль TIME CAPITAL',
    descEn: 'Signature TIME CAPITAL neon violet',
    emoji: '✨',
    accent: '#8b5cf6',
    accentStrong: '#7c3aed',
    accentDark: '#5b21b6',
    bg: '#05040b',
    bgTop: '#160150',
    bgMid: '#400072',
    primaryRgb: '96, 0, 149',
    gridRgb: '139, 92, 246'
  }
];

export function getThemeMeta(id: AppThemeId): ThemePaletteMeta {
  return THEME_PALETTES.find((p) => p.id === id) ?? THEME_PALETTES[0];
}

export function readAppThemeSettings(): AppThemeSettings {
  try {
    const raw = localStorage.getItem(APP_THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_THEME;
    const parsed = JSON.parse(raw) as Partial<AppThemeSettings>;
    const validTheme = THEME_PALETTES.some((p) => p.id === parsed.themeId)
      ? (parsed.themeId as AppThemeId)
      : 'purple';
    const validPreset: AppBgPreset =
      parsed.bgPreset === 'chrono-nebula' ||
      parsed.bgPreset === 'neuro-matrix' ||
      parsed.bgPreset === 'cyber-grid' ||
      parsed.bgPreset === 'custom'
        ? parsed.bgPreset
        : 'default';
    return {
      themeId: validTheme,
      bgPreset: validPreset,
      customImage: typeof parsed.customImage === 'string' ? parsed.customImage : null,
      customBlur:
        typeof parsed.customBlur === 'number'
          ? Math.max(0, Math.min(20, parsed.customBlur))
          : 4,
      customDim:
        typeof parsed.customDim === 'number'
          ? Math.max(0, Math.min(85, parsed.customDim))
          : 45
    };
  } catch {
    return DEFAULT_APP_THEME;
  }
}

export function applyAppTheme(settings: AppThemeSettings): void {
  const meta = getThemeMeta(settings.themeId);
  const root = document.documentElement;
  root.setAttribute('data-theme', meta.id);
  if (settings.bgPreset !== 'default') {
    root.setAttribute('data-custom-bg', '1');
  } else {
    root.removeAttribute('data-custom-bg');
  }
  root.style.setProperty('--tc-bg', meta.bg);
  root.style.setProperty('--tc-bg-top', meta.bgTop);
  root.style.setProperty('--tc-bg-mid', meta.bgMid);
  root.style.setProperty('--tc-accent', meta.accent);
  root.style.setProperty('--tc-accent-strong', meta.accentStrong);
  root.style.setProperty('--tc-accent-dark', meta.accentDark);
  root.style.setProperty('--tc-primary-rgb', meta.primaryRgb);
  root.style.setProperty('--tc-grid-rgb', meta.gridRgb);
}

export function saveAppThemeSettings(settings: AppThemeSettings): void {
  try {
    localStorage.setItem(APP_THEME_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
  applyAppTheme(settings);
  window.dispatchEvent(new CustomEvent(APP_THEME_CHANGED_EVENT, { detail: settings }));
}

export function getPresetBackgroundStyle(
  preset: AppBgPreset,
  themeId: AppThemeId
): React.CSSProperties {
  const meta = getThemeMeta(themeId);
  const p = meta.primaryRgb;
  const g = meta.gridRgb;

  switch (preset) {
    case 'chrono-nebula':
      // Crisp geometric dot matrix ("Точки")
      return {
        backgroundImage: `radial-gradient(circle at 50% 0%, rgba(${p}, 0.22) 0%, transparent 55%), radial-gradient(rgba(${g}, 0.28) 1.35px, transparent 1.35px)`,
        backgroundSize: '100% 100%, 20px 20px',
        backgroundColor: meta.bg
      };
    case 'neuro-matrix':
      // Diamond lattice guilloché ("Ромби")
      return {
        backgroundImage: `radial-gradient(circle at 50% 0%, rgba(${p}, 0.22) 0%, transparent 55%), repeating-linear-gradient(45deg, rgba(${g}, 0.14) 0px, rgba(${g}, 0.14) 1px, transparent 1px, transparent 22px), repeating-linear-gradient(-45deg, rgba(${g}, 0.14) 0px, rgba(${g}, 0.14) 1px, transparent 1px, transparent 22px)`,
        backgroundSize: '100% 100%, 100% 100%, 100% 100%',
        backgroundColor: meta.bg
      };
    case 'cyber-grid':
      // Architectural millimeter grid ("Сітка")
      return {
        backgroundImage: `radial-gradient(circle at 50% 0%, rgba(${p}, 0.22) 0%, transparent 55%), linear-gradient(rgba(${g}, 0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(${g}, 0.16) 1px, transparent 1px)`,
        backgroundSize: '100% 100%, 26px 26px, 26px 26px',
        backgroundColor: meta.bg
      };
    case 'default':
    default:
      return {
        backgroundImage: `radial-gradient(120% 70% at 50% 0%, rgba(${p}, 0.52) 0%, rgba(${g}, 0.16) 42%, transparent 100%), linear-gradient(180deg, ${meta.bgTop} 0%, ${meta.bg} 100%)`,
        backgroundColor: meta.bg
      };
  }
}

export async function compressBackgroundImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1080;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } else {
          resolve(String(reader.result || ''));
        }
      };
      img.onerror = () => resolve(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}
