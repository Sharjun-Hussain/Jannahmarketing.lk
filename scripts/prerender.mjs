// Last step of `npm run build`: writes one real HTML file per page and language, plus sitemap.xml and 404.html.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { LANGS, PUBLIC_PATHS, fontLink, pageUrl, paths, render, withLang } from '../dist-ssr/entry-server.js';

const dist = path.resolve(import.meta.dirname, '../dist');
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const build = (lang, page) => {
  const { html, head } = render(lang, page);
  const font = fontLink(lang);
  const fill = (text, find, value) => {
    if (!text.includes(find)) throw new Error(`index.html no longer contains ${find}`);
    return text.replace(find, () => value);
  };
  let out = fill(template, '<html lang="en">', `<html lang="${lang}">`);
  out = fill(out, template.match(/<title>.*?<\/title>/)[0], head + (font ? `\n    <link id="${font.id}" rel="stylesheet" href="${font.href.replaceAll('&', '&amp;')}" />` : ''));
  return fill(out, '<div id="root"></div>', `<div id="root">${html}</div>`);
};

let count = 0;
for (const lang of LANGS) {
  for (const page of paths) {
    const file = path.join(dist, withLang(lang, page), 'index.html');
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, build(lang, page));
    count++;
  }
}
await writeFile(path.join(dist, '404.html'), build('en', '/not-found'));

const urls = PUBLIC_PATHS.flatMap((page) => {
  const links = [...LANGS.map((l) => [l, l]), ['x-default', 'en']]
    .map(([tag, l]) => `    <xhtml:link rel="alternate" hreflang="${tag}" href="${pageUrl(l, page)}"/>`).join('\n');
  return LANGS.map((l) => `  <url>\n    <loc>${pageUrl(l, page)}</loc>\n${links}\n  </url>`);
});
await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);

await rm(path.resolve(dist, '../dist-ssr'), { recursive: true, force: true });
console.log(`Wrote ${count} pages, 404.html and a sitemap with ${urls.length} addresses.`);
