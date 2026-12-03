import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Language } from '../data/profile.ts';
import { en } from '../i18n/en.ts';
import type { SiteTranslations } from '../i18n/types.ts';
import { uz } from '../i18n/uz.ts';

const LANG_STORAGE_KEY = 'site_lang';

const TRANSLATIONS: Record<Language, SiteTranslations> = {
  uz,
  en,
};

function readInitialLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'uz' || stored === 'en') {
      return stored;
    }
    const attr = document.documentElement.getAttribute('lang');
    if (attr === 'uz' || attr === 'en') {
      return attr;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'uz';
}

interface LanguageContextValue {
  readonly lang: Language;
  readonly t: SiteTranslations;
  readonly setLang: (lang: Language) => void;
  readonly toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { readonly children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    document.title = TRANSLATIONS[lang].meta.title;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'uz' ? 'en' : 'uz'));
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      t,
      setLang,
      toggleLang,
    }),
    [lang, t, setLang, toggleLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
