'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Lang, translations, LANGUAGES } from './translations';

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr');

  useEffect(() => {
    const saved = window.localStorage.getItem('twiza-locale') as Lang | null;
    if (saved && (saved === 'fr' || saved === 'en' || saved === 'ar')) {
      setLangState(saved);
    }
  }, []);

  function setLang(newLang: Lang) {
    setLangState(newLang);
    window.localStorage.setItem('twiza-locale', newLang);
  }

  const currentLangInfo = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
  const dir = currentLangInfo.dir;

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
  }, [dir, lang]);

  function t(key: string): string {
    return translations[lang][key] ?? translations.fr[key] ?? key;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}