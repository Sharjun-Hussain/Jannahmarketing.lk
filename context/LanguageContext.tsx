import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en, { type Dict } from '../locales/en';
import Loader from '../components/Loader';

export type Lang = 'en' | 'si' | 'ta';

export const LANGUAGES: { code: Lang; name: string; short: string }[] = [
  { code: 'en', name: 'English', short: 'EN' },
  { code: 'si', name: 'සිංහල', short: 'සිං' },
  { code: 'ta', name: 'தமிழ்', short: 'தமி' },
];

const KEY = 'lang';
const isLang = (v: unknown): v is Lang => v === 'en' || v === 'si' || v === 'ta';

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

const loadFonts = (lang: Lang) => {
  const family = FONTS[lang];
  const id = `font-${lang}`;
  if (!family || document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${family}&display=swap`;
  document.head.append(link);
};

/** ?lang=ta in a shared link wins, then the last choice, then the phone's own language. */
const firstLang = (): Lang => {
  try {
    const url = new URL(window.location.href);
    const asked = url.searchParams.get('lang');
    if (isLang(asked)) {
      // Remember it and tidy the address, so switching language later sticks
      localStorage.setItem(KEY, asked);
      url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url);
    }
    const saved = localStorage.getItem(KEY);
    if (isLang(saved)) return saved;
  } catch { /* storage blocked: fall through */ }
  const device = navigator.language.slice(0, 2);
  return isLang(device) ? device : 'en';
};

interface LanguageValue { lang: Lang; t: Dict; setLang: (lang: Lang) => void }
const LanguageContext = createContext<LanguageValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wanted, setWanted] = useState<Lang>(firstLang);
  const [active, setActive] = useState<{ lang: Lang; t: Dict } | null>(() => (wanted === 'en' ? { lang: 'en', t: en } : null));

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

  const setLang = useCallback((lang: Lang) => {
    try { localStorage.setItem(KEY, lang); } catch { /* choice lasts for this visit only */ }
    setWanted(lang);
  }, []);

  const value = useMemo(() => active && { ...active, setLang }, [active, setLang]);
  if (!value) return <Loader />;
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used within a LanguageProvider');
  return value;
};

/** The words for the current language */
export const useT = () => useLanguage().t;
