import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LANGUAGES, useLanguage } from '../context/LanguageContext';
import { rememberLang, splitPath, withLang } from '../lib/lang';

/** Row of languages, each written in its own script. `short` fits the top bar. */
const LanguageSwitch: React.FC<{ short?: boolean }> = ({ short }) => {
  const { lang, t } = useLanguage();
  const { pathname, hash } = useLocation();
  const { path } = splitPath(pathname);
  return (
    <div className={`langs ${short ? 'langs-short' : ''}`} role="group" aria-label={t.nav.language}>
      {LANGUAGES.map((l) => (
        <Link key={l.code} to={withLang(l.code, path) + hash} replace lang={l.code} hrefLang={l.code} aria-current={lang === l.code ? 'true' : undefined} aria-label={l.name} onClick={() => rememberLang(l.code)}>
          {short ? l.short : l.name}
        </Link>
      ))}
    </div>
  );
};

export default LanguageSwitch;
