import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './App.tsx';
import { LANGS, href, type Lang } from './lib/i18n.ts';
import { PAGES, headFor } from './meta.ts';

export { LANGS, PAGES, href };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export const render = (path: string, lang: Lang) => renderToString(<StrictMode><StaticRouter location={href(lang, path)}><App /></StaticRouter></StrictMode>);
export function head(path: string, lang: Lang, site: string) {
  const { title, description, index } = headFor(path, lang);
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    ...(index ? [
      `<link rel="canonical" href="${site}${href(lang, path)}" />`,
      ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${site}${href(l, path)}" />`),
      `<link rel="alternate" hreflang="x-default" href="${site}${path}" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(description)}" />`,
      `<meta property="og:url" content="${site}${href(lang, path)}" />`,
      `<meta property="og:image" content="${site}/og.png" />`,
      '<meta property="og:type" content="website" />',
    ] : ['<meta name="robots" content="noindex" />']),
  ].join('\n    ');
}
