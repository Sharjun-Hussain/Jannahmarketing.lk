import type { Lang } from './lang';
import { withLang } from './lang';
import { EMAIL, FACEBOOK } from './contact';
import { FLAVOURS, SIZES, packImage, productName, type Flavour } from '../data/flavours';
import { SIZE_PRICES } from '../data/prices';

/** The address the site really opens on; without www it redirects here */
export const SITE = 'https://www.jannahmarketing.lk';
export const pageUrl = (lang: Lang, path: string) => SITE + withLang(lang, path);

/** Every address search engines should know about */
export const PUBLIC_PATHS = ['/', '/shop', ...FLAVOURS.map((f) => `/flavours/${f.id}`), '/distributors', '/about', '/contact'];
/** Real pages, but not for search results */
export const HIDDEN_PATHS = ['/checkout', '/privacy-policy', '/terms-of-service'];

// ---- Facts for search engines (schema.org)
const ORG = `${SITE}/#organization`;

export const organisation = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG,
      name: 'Jannah Marketing (Pvt) Ltd',
      alternateName: 'Sunstar',
      url: `${SITE}/`,
      logo: `${SITE}/icon-512.png`,
      foundingDate: '2023',
      email: EMAIL,
      telephone: '+94779077134',
      address: { '@type': 'PostalAddress', streetAddress: 'B293 Boliverian Village', addressLocality: 'Sainthamaruthu', addressRegion: 'Eastern Province', addressCountry: 'LK' },
      brand: { '@type': 'Brand', name: 'Sunstar' },
      sameAs: [FACEBOOK],
    },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Sunstar', alternateName: 'Jannah Marketing', publisher: { '@id': ORG }, inLanguage: ['en', 'si', 'ta'] },
  ],
};

export const productData = (f: Flavour, lang: Lang, description: string, shopName: string) => {
  const url = pageUrl(lang, `/flavours/${f.id}`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: productName(f),
        description,
        image: SIZES.map((s) => SITE + packImage(f, s).src),
        brand: { '@type': 'Brand', name: 'Sunstar' },
        manufacturer: { '@id': ORG },
        category: 'Soft drink',
        url,
        offers: SIZES.map((s) => ({ '@type': 'Offer', name: `${productName(f)} ${s}`, price: SIZE_PRICES[s], priceCurrency: 'LKR', availability: 'https://schema.org/InStock', url })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: shopName, item: pageUrl(lang, '/shop') },
          { '@type': 'ListItem', position: 2, name: f.name.join(' '), item: url },
        ],
      },
    ],
  };
};
