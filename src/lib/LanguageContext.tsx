'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { translations, Language } from './i18n';

type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('oshihost_lang') as Language;
    const next =
      savedLang === 'en' || savedLang === 'ja'
        ? savedLang
        : navigator.language.slice(0, 2) === 'ja'
          ? 'ja'
          : 'en';
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLanguageState((prev) => (prev === next ? prev : next));
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('oshihost_lang', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
