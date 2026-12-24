import type { Lang } from './i18n.ts';
import { UZS_PER_USD } from './plan.ts';

export const CURRENCIES = ['UZS', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];
const KEY = 'susambil.currency';

export const defaultCurrency = (lang: Lang): Currency => (lang === 'uz' ? 'UZS' : 'USD');
export const CURRENCY_LABEL: Record<Currency, Record<Lang, string>> = {
  UZS: { uz: 'so‘m', ru: 'сум', en: 'som' },
  USD: { uz: '$', ru: '$', en: '$' },
};
const MILLION: Record<Lang, string> = { uz: 'mln', ru: 'млн', en: 'million' };

/** Takes dollars. Estimates are rounded on purpose, so sums show as "15,5 mln so‘m". */
export function money(lang: Lang, currency: Currency, low: number, high = low): string {
  const locale = lang === 'en' ? 'en-US' : 'ru-RU';
  const join = (f: (n: number) => string, a: number, b: number) => (f(a) === f(b) ? f(a) : `${f(a)}–${f(b)}`);
  if (currency === 'USD') return `$${join((n) => (Math.round(n / 10) * 10).toLocaleString('en-US'), low, high)}`;
  const a = low * UZS_PER_USD, b = high * UZS_PER_USD, unit = CURRENCY_LABEL.UZS[lang];
  if (a >= 1e6) return `${join((n) => (n / 1e6).toLocaleString(locale, { maximumFractionDigits: 1 }), a, b)}\u00a0${MILLION[lang]}\u00a0${unit}`;
  return `${join((n) => (Math.round(n / 1e4) * 1e4).toLocaleString(locale), a, b)}\u00a0${unit}`;
}

/** An amount the header's currency switch can redraw. */
export const moneyHtml = (lang: Lang, currency: Currency, low: number, high = low) =>
  `<span data-usd="${low},${high}">${money(lang, currency, low, high)}</span>`;

export function savedCurrency(lang: Lang): Currency {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'UZS' || saved === 'USD') return saved;
  } catch { /* storage is off */ }
  return defaultCurrency(lang);
}

export function showCurrency(lang: Lang, currency: Currency) {
  for (const el of document.querySelectorAll<HTMLElement>('[data-usd]')) {
    const [low, high] = el.dataset.usd!.split(',').map(Number);
    el.textContent = money(lang, currency, low, high);
  }
}
export function saveCurrency(currency: Currency) { try { localStorage.setItem(KEY, currency); } catch { /* storage is off */ } }
