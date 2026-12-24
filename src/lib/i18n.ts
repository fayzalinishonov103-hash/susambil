export const LANGS = ['uz', 'ru', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export type L = Record<Lang, string>;

export const LANG_NAMES: L = { uz: 'O‘zbekcha', ru: 'Русский', en: 'English' };

/** Uzbek lives at the root; other languages get a prefix. */
export const href = (lang: Lang, path: string) => (lang === 'uz' ? path : `/${lang}${path}`);

/** "/ru/hotels/" → ['ru', '/hotels/'] */
export function splitPath(pathname: string): [Lang, string] {
  const m = pathname.match(/^\/(ru|en)(\/.*|$)/);
  return m ? [m[1] as Lang, m[2] || '/'] : ['uz', pathname];
}

export function plural(lang: Lang, n: number, forms: { uz: string; ru: [string, string, string]; en: [string, string] }) {
  if (lang === 'uz') return `${n} ${forms.uz}`;
  if (lang === 'en') return `${n} ${n === 1 ? forms.en[0] : forms.en[1]}`;
  const a = n % 10, b = n % 100;
  const i = a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 1 : 2;
  return `${n} ${forms.ru[i]}`;
}
export const days = (l: Lang, n: number) => plural(l, n, { uz: 'kun', ru: ['день', 'дня', 'дней'], en: ['day', 'days'] });
export const nights = (l: Lang, n: number) => plural(l, n, { uz: 'kecha', ru: ['ночь', 'ночи', 'ночей'], en: ['night', 'nights'] });
export const people = (l: Lang, n: number) => plural(l, n, { uz: 'kishi', ru: ['человек', 'человека', 'человек'], en: ['person', 'people'] });
export const results = (l: Lang, n: number) => plural(l, n, { uz: 'ta variant', ru: ['вариант', 'варианта', 'вариантов'], en: ['option', 'options'] });
export const hours = (l: Lang, h: number) => `~${h.toLocaleString(l === 'en' ? 'en' : 'ru')}\u00a0${{ uz: 'soat', ru: 'ч', en: 'h' }[l]}`;

const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
/** Browsers do not all know Uzbek month names, so those are written out here. */
export const dayMonth = (l: Lang, d: Date) => (l === 'uz' ? `${d.getDate()}-${UZ_MONTHS[d.getMonth()]}` : d.toLocaleDateString(l === 'ru' ? 'ru' : 'en-GB', { day: 'numeric', month: 'long' }));
