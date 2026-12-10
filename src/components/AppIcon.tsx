export type AppIconId =
  | 'home'
  | 'schedule'
  | 'ai'
  | 'missions'
  | 'social'
  | 'analytics'
  | 'habits'
  | 'notes'
  | 'timers'
  | 'finance'
  | 'startup-calc'
  | 'shop'
  | 'recipe-vault'
  | 'cook-vs-buy'
  | 'travel-gear'
  | 'strategy-5x5'
  | 'history'
  | 'time-capsule'
  | 'slots'
  | 'frames'
  | 'themes'
  | 'quest'
  | 'league'
  | 'freeze';

export const APP_ICON_MAP: Record<AppIconId, string> = {
  home: './app-icons/icon_01.jpg',
  schedule: './app-icons/icon_02.jpg',
  ai: './app-icons/icon_03.jpg',
  missions: './app-icons/icon_04.jpg',
  social: './app-icons/icon_05.jpg',
  analytics: './app-icons/icon_06.jpg',
  habits: './app-icons/icon_07.jpg',
  notes: './app-icons/icon_08.jpg',
  timers: './app-icons/icon_09.jpg',
  finance: './app-icons/icon_10.jpg',
  'startup-calc': './app-icons/icon_11.jpg',
  shop: './app-icons/icon_12.jpg',
  'recipe-vault': './app-icons/icon_13.jpg',
  'cook-vs-buy': './app-icons/icon_14.jpg',
  'travel-gear': './app-icons/icon_15.jpg',
  'strategy-5x5': './app-icons/icon_16.jpg',
  history: './app-icons/icon_17.jpg',
  'time-capsule': './app-icons/icon_18.jpg',
  slots: './app-icons/icon_19.jpg',
  frames: './app-icons/icon_20.jpg',
  themes: './app-icons/icon_21.jpg',
  quest: './app-icons/icon_22.jpg',
  league: './app-icons/icon_23.jpg',
  freeze: './app-icons/icon_24.jpg'
};

interface AppIconProps {
  id: AppIconId | string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AppIconProps['size']>, string> = {
  xs: 'h-4.5 w-4.5 rounded-md',
  sm: 'h-6 w-6 rounded-lg',
  md: 'h-10 w-10 rounded-2xl',
  lg: 'h-12 w-12 rounded-2xl'
};

export function AppIcon({ id, size = 'md', className = '' }: AppIconProps) {
  const src = APP_ICON_MAP[id as AppIconId];
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`shrink-0 object-cover ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
