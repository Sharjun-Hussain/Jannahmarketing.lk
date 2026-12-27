import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../context/LanguageContext';
import { LANGS } from '../lib/lang';
import { SITE, pageUrl } from '../lib/site';

const LOCALE = { en: 'en_US', si: 'si_LK', ta: 'ta_LK' } as const;

interface Props {
  title: string;
  desc?: string;
  /** Address without the language, e.g. /about */
  path: string;
  /** Picture shown when the link is shared, from public/og */
  image?: string;
  /** Keep this page out of search results */
  hidden?: boolean;
  data?: object;
}

const Seo: React.FC<Props> = ({ title, desc, path, image = 'home', hidden, data }) => {
  const { lang } = useLanguage();
  const url = pageUrl(lang, path);
  const picture = `${SITE}/og/${image}.jpg`;
  return (
    // defer waits for an animation frame, which a background tab never gets
    <Helmet defer={false}>
      <title>{title}</title>
      {desc && <meta name="description" content={desc} />}
      {hidden && <meta name="robots" content="noindex" />}
      {!hidden && <link rel="canonical" href={url} />}
      {!hidden && LANGS.map((l) => <link key={l} rel="alternate" hrefLang={l} href={pageUrl(l, path)} />)}
      {!hidden && <link rel="alternate" hrefLang="x-default" href={pageUrl('en', path)} />}
      <meta property="og:title" content={title} />
      {desc && <meta property="og:description" content={desc} />}
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Sunstar" />
      <meta property="og:locale" content={LOCALE[lang]} />
      <meta property="og:image" content={picture} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      {data && <script type="application/ld+json">{JSON.stringify(data)}</script>}
    </Helmet>
  );
};

export default Seo;
