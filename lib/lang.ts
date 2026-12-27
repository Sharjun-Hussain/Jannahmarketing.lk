/** Each language has its own address: /shop, /si/shop, /ta/shop. Search engines need that to list all three. */
export type Lang = 'en' | 'si' | 'ta';
export const LANGS: Lang[] = ['en', 'si', 'ta'];

const KEY = 'lang';
const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

/** '/ta/shop/' → { lang: 'ta', path: '/shop' } */
export const splitPath = (pathname: string): { lang: Lang; path: string } => {
  const [, prefix, rest] = pathname.match(/^\/(si|ta)(\/.*)?$/) ?? [];
  const path = ((prefix ? rest : pathname) || '/').replace(/(.)\/+$/, '$1');
  return { lang: (prefix as Lang) ?? 'en', path };
};

/** ('ta', '/shop') → '/ta/shop' */
export const withLang = (lang: Lang, path: string) => (lang === 'en' ? path : `/${lang}${path === '/' ? '' : path}`);

export const rememberLang = (lang: Lang) => {
  try { localStorage.setItem(KEY, lang); } catch { /* storage blocked: the address still holds the language */ }
};

/**
 * Runs once, before the first render. An address with a language in it is always respected.
 * On a plain address, an old ?lang=ta link wins, then the visitor's last choice, then the phone's own language.
 */
export const enterLang = () => {
  const url = new URL(window.location.href);
  const asked = url.searchParams.get('lang');
  const here = splitPath(url.pathname);
  let lang = here.lang;
  if (isLang(asked)) {
    lang = asked;
    rememberLang(asked);
    url.searchParams.delete('lang');
  } else if (here.lang === 'en') {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
    const device = navigator.language.slice(0, 2);
    lang = isLang(saved) ? saved : isLang(device) ? device : 'en';
  }
  url.pathname = withLang(lang, here.path);
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
};
