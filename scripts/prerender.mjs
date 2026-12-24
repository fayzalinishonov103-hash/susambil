// Turns each page into plain HTML, so it opens fast and search engines can read it.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { LANGS, PAGES, head, href, render } from '../.ssr/entry-server.js';

const SITE = (process.env.SITE_URL || 'https://susambil-travel.onrender.com').replace(/\/$/, '');
const shell = readFileSync('dist/index.html', 'utf8');
const fill = (path, lang, body) => shell
  .replace('<html lang="uz">', `<html lang="${lang}">`)
  .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head(path, lang, SITE))
  .replace('<!--app-->', () => body);

const urls = [];
for (const path of Object.keys(PAGES)) for (const lang of LANGS) {
  const url = href(lang, path);
  mkdirSync(`dist${url}`, { recursive: true });
  writeFileSync(`dist${url}index.html`, fill(path, lang, render(path, lang)));
  if (PAGES[path].index) urls.push(url);
}
writeFileSync('dist/404.html', fill('', 'uz', '')); // the browser fills this one in
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
rmSync('.ssr', { recursive: true });
console.log(`${Object.keys(PAGES).length * LANGS.length} pages`);
