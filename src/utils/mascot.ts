import { getAppLanguage } from './appLanguage';

export type MascotKey =
  | 'hello'
  | 'time_to_act'
  | 'top'
  | 'at_100'
  | 'never_give_up'
  | 'investing'
  | 'reading'
  | 'all_under_control'
  | 'no_panic'
  | 'error_404'
  | 'coffee'
  | 'workout';

export function getMascotSrc(key: MascotKey, langOverride?: string): string {
  const lang = langOverride ?? getAppLanguage();
  const folder = lang === 'uk' ? 'uk' : 'en';
  return `./mascot/${folder}/${key}.jpg`;
}
