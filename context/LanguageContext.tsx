import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import en, { type Dict } from '../locales/en';
import Loader from '../components/Loader';
import { splitPath, type Lang } from '../lib/lang';

export const LANGUAGES: { code: Lang; name: string; short: string }[] = [
  { code: 'en', name: 'English', short: 'EN' },
  { code: 'si', name: 'සිංහල', short: 'සිං' },
  { code: 'ta', name: 'தமிழ்', short: 'தமி' },
];

// Sinhala and Tamil load only when someone picks them: the words and the fonts together.
const LOAD: Record<Lang, () => Promise<Dict>> = {
  en: async () => en,
  si: async () => (await import('../locales/si')).default,
  ta: async () => (await import('../locales/ta')).default,
};
const FONTS: Partial<Record<Lang, string>> = {
  si: 'family=Noto+Sans+Sinhala:wght@400..900',
  ta: 'family=Baloo+Thambi+2:wght@800&family=Noto+Sans+Tamil:wght@400..800',
};

export const fontLink = (lang: Lang) => {
  const family = FONTS[lang];
  return family ? { id: `font-${lang}`, href: `https://fonts.googleapis.com/css2?${family}&display=swap` } : null;
};

const loadFonts = (lang: Lang) => {
  const font = fontLink(lang);
  if (!font || document.getElementById(font.id)) return;
  document.head.append(Object.assign(document.createElement('link'), { ...font, rel: 'stylesheet' }));
};

export interface Words { lang: Lang; t: Dict }
const LanguageContext = createContext<Words | null>(null);

/** The language comes from the address. `words` hands them over ready, for writing pages at build time. */
export const LanguageProvider: React.FC<{ children: React.ReactNode; words?: Words }> = ({ children, words }) => {
  const wanted = splitPath(useLocation().pathname).lang;
  const [active, setActive] = useState<Words | null>(() => words ?? (wanted === 'en' ? { lang: 'en', t: en } : null));

  useEffect(() => {
    let current = true;
    loadFonts(wanted);
    LOAD[wanted]()
      .then((t) => {
        if (!current) return;
        document.documentElement.lang = wanted;
        setActive({ lang: wanted, t });
      })
      // Offline or a failed download: stay readable instead of blank
      .catch(() => current && setActive((prev) => prev ?? { lang: 'en', t: en }));
    return () => { current = false; };
  }, [wanted]);

  if (!active) return <Loader />;
  return <LanguageContext.Provider value={active}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used within a LanguageProvider');
  return value;
};

/** The words for the current language */
export const useT = () => useLanguage().t;
