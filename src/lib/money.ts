import type { Lang } from './i18n.ts';
import { UZS_PER_USD } from './plan.ts';

export type Currency = 'UZS' | 'USD';
export const defaultCurrency = (lang: Lang): Currency => (lang === 'uz' ? 'UZS' : 'USD');
export const UZS_LABEL: Record<Lang, string> = { uz: 'so‘m', ru: 'сум', en: 'som' };

/** Takes dollars. Sums in som are rounded: they come from estimates, not from a till. */
export function money(lang: Lang, currency: Currency, usd: number): string {
  if (currency === 'USD') return `$${Math.round(usd).toLocaleString('en-US')}`;
  const uzs = usd * UZS_PER_USD;
  const locale = lang === 'en' ? 'en-US' : 'ru-RU';
  if (uzs >= 1e6) return `${(uzs / 1e6).toLocaleString(locale, { maximumFractionDigits: 1 })}\u00a0${{ uz: 'mln', ru: 'млн', en: 'million' }[lang]}\u00a0${UZS_LABEL[lang]}`;
  return `${(Math.round(uzs / 1e3) * 1e3).toLocaleString(locale)}\u00a0${UZS_LABEL[lang]}`;
}
