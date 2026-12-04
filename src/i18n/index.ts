import { LOCALES_A } from './localesA';
import { LOCALES_B } from './localesB';
import type { TranslationDictionary, TranslationsMap } from './types';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../utils/seo';

export const TRANSLATIONS: TranslationsMap = {
  ...LOCALES_A,
  ...LOCALES_B,
};

export type { TranslationDictionary };

export function detectInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';

  // 1. Check URL ?lang=xx query param
  const urlParams = new URLSearchParams(window.location.search);
  const queryLang = urlParams.get('lang')?.toLowerCase().slice(0, 2);
  if (queryLang && (SUPPORTED_LANGUAGES as readonly string[]).includes(queryLang)) {
    return queryLang as LanguageCode;
  }

  // 2. Check hash #p=...&l=xx
  if (window.location.hash.startsWith('#p=')) {
    try {
      const raw = decodeURIComponent(window.location.hash.slice(3));
      const hashParams = new URLSearchParams(raw);
      const hashLang = hashParams.get('l')?.toLowerCase().slice(0, 2);
      if (hashLang && (SUPPORTED_LANGUAGES as readonly string[]).includes(hashLang)) {
        return hashLang as LanguageCode;
      }
    } catch {
      // ignore malformed hash
    }
  }

  // 3. Check saved preference in localStorage
  try {
    const saved = window.localStorage.getItem('stripecue_lang')?.toLowerCase().slice(0, 2);
    if (saved && (SUPPORTED_LANGUAGES as readonly string[]).includes(saved)) {
      return saved as LanguageCode;
    }
  } catch {
    // ignore storage restriction
  }

  // 4. Default to English ('en') or detect navigator.language only if matched cleanly?
  // Note: User prompt states "con inglés (en) como idioma principal por defecto y detección automática (navigator.language, parámetro ?lang=xx y preferencia guardada)"
  const navLang = navigator.language?.toLowerCase().slice(0, 2);
  if (navLang && (SUPPORTED_LANGUAGES as readonly string[]).includes(navLang)) {
    return navLang as LanguageCode;
  }

  return 'en';
}
