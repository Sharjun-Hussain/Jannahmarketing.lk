import React from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { withLang } from '../lib/lang';

/** A link inside the site that stays in the language being read. */
const LangLink: React.FC<LinkProps & { to: string }> = ({ to, ...rest }) => {
  const { lang } = useLanguage();
  return <Link to={withLang(lang, to)} {...rest} />;
};

export default LangLink;
