import React from 'react';
import { LANGUAGES, useLanguage } from '../context/LanguageContext';

/** Row of languages, each written in its own script. `short` fits the top bar. */
const LanguageSwitch: React.FC<{ short?: boolean }> = ({ short }) => {
  const { lang, t, setLang } = useLanguage();
  return (
    <div className={`langs ${short ? 'langs-short' : ''}`} role="group" aria-label={t.nav.language}>
      {LANGUAGES.map((l) => (
        <button key={l.code} type="button" lang={l.code} aria-pressed={lang === l.code} aria-label={l.name} onClick={() => setLang(l.code)}>
          {short ? l.short : l.name}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitch;
