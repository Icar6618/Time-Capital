export type SupportedLangCode =
  | 'en'
  | 'uk'
  | 'es'
  | 'fr'
  | 'de'
  | 'nl'
  | 'sv'
  | 'da'
  | 'no'
  | 'ja'
  | 'ko'
  | 'zh'
  | 'pl'
  | 'lt'
  | 'lv'
  | 'et';

export interface LanguageOption {
  code: SupportedLangCode;
  nativeName: string;
  englishName: string;
  flag: string;
  region: string;
}

export const LANGUAGE_REGIONS: { id: string; title: string; codes: SupportedLangCode[] }[] = [
  { id: 'na', title: 'North America', codes: ['en', 'fr', 'es'] },
  { id: 'weu', title: 'Western & Northern Europe', codes: ['de', 'nl', 'sv', 'da', 'no'] },
  { id: 'ea', title: 'East Asia', codes: ['ja', 'ko', 'zh'] },
  { id: 'eeu', title: 'Eastern Europe & Baltics', codes: ['uk', 'pl', 'lt', 'lv', 'et'] }
];

export const ALL_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English (US / UK / CA / AU / NZ / SG)', flag: '🇺🇸', region: 'North America' },
  { code: 'fr', nativeName: 'Français', englishName: 'French (Canada / Europe)', flag: '🇨🇦', region: 'North America' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish (US / Global)', flag: '🇪🇸', region: 'North America' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', flag: '🇩🇪', region: 'Western & Northern Europe' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', flag: '🇳🇱', region: 'Western & Northern Europe' },
  { code: 'sv', nativeName: 'Svenska', englishName: 'Swedish', flag: '🇸🇪', region: 'Western & Northern Europe' },
  { code: 'da', nativeName: 'Dansk', englishName: 'Danish', flag: '🇩🇰', region: 'Western & Northern Europe' },
  { code: 'no', nativeName: 'Norsk', englishName: 'Norwegian', flag: '🇳🇴', region: 'Western & Northern Europe' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', flag: '🇯🇵', region: 'East Asia' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', flag: '🇰🇷', region: 'East Asia' },
  { code: 'zh', nativeName: '中文 (简体)', englishName: 'Chinese (Mandarin)', flag: '🇨🇳', region: 'East Asia' },
  { code: 'uk', nativeName: 'Українська', englishName: 'Ukrainian', flag: '🇺🇦', region: 'Eastern Europe & Baltics' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish', flag: '🇵🇱', region: 'Eastern Europe & Baltics' },
  { code: 'lt', nativeName: 'Lietuvių', englishName: 'Lithuanian', flag: '🇱🇹', region: 'Eastern Europe & Baltics' },
  { code: 'lv', nativeName: 'Latviešu', englishName: 'Latvian', flag: '🇱🇻', region: 'Eastern Europe & Baltics' },
  { code: 'et', nativeName: 'Eesti', englishName: 'Estonian', flag: '🇪🇪', region: 'Eastern Europe & Baltics' }
];

export const APP_LANG_KEY = 'tc3_app_lang_v1';
export const APP_LANG_CHOSEN_KEY = 'tc3_app_lang_chosen_v1';
export const APP_LANG_CHANGED_EVENT = 'tc3-lang-changed';

export function getAppLanguage(): SupportedLangCode {
  try {
    const raw = localStorage.getItem(APP_LANG_KEY) as SupportedLangCode | null;
    if (raw && ALL_LANGUAGES.some((l) => l.code === raw)) return raw;
  } catch {
    // ignore
  }
  return 'uk';
}

export function isAppLanguageChosen(): boolean {
  try {
    return localStorage.getItem(APP_LANG_CHOSEN_KEY) === '1';
  } catch {
    return true;
  }
}

export function setAppLanguage(code: SupportedLangCode): void {
  try {
    localStorage.setItem(APP_LANG_KEY, code);
    localStorage.setItem(APP_LANG_CHOSEN_KEY, '1');
  } catch {
    // ignore
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = code;
  }
  window.dispatchEvent(new CustomEvent(APP_LANG_CHANGED_EVENT, { detail: code }));
}

export function getLanguageMeta(code: SupportedLangCode): LanguageOption {
  return ALL_LANGUAGES.find((l) => l.code === code) ?? ALL_LANGUAGES[0];
}
