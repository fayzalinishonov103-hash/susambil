import { cityById } from '../content/cities.ts';
import { UI } from '../content/ui.ts';
import type { Lang } from './i18n.ts';
import type { Leg, Plan, PlanDay } from './plan.ts';

const name = (id: string, lang: Lang) => cityById(id)!.name[lang];

export const formatHours = (h: number, lang: Lang) => `~${h.toLocaleString(lang === 'en' ? 'en' : 'ru')}\u00a0${UI.hour[lang]}`;
export const legText = (leg: Leg, lang: Lang) => `${name(leg.from, lang)} → ${name(leg.to, lang)}, ${UI[leg.mode][lang]}, ${formatHours(leg.hours, lang)}`;
export const dayLabel = (n: number, lang: Lang) => (lang === 'en' ? `${UI.dayN.en} ${n}` : lang === 'uz' ? `${n}-${UI.dayN.uz}` : `${n}-й ${UI.dayN.ru}`);
export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const usdRange = (c: Plan['costs']) => `${usd(c.low)}–${usd(c.high).slice(1)}`;

export function dayText(day: PlanDay, lang: Lang): { title: string; text: string } {
  if (day.kind === 'return') return day.legs.length ? { title: UI.returnDay[lang], text: '' } : { title: UI.departDay[lang], text: UI.departText[lang] };
  if (!day.plan) return { title: `${name(day.city, lang)}: ${UI.freeDay[lang].toLowerCase()}`, text: UI.freeDayText[lang] };
  return { title: `${name(day.city, lang)}: ${day.plan.title[lang]}`, text: day.plan.text[lang] };
}

/** Built only from our own content, never from visitor input, so it is safe as HTML. */
export const daysHtml = (days: PlanDay[], lang: Lang) => days.map((day) => {
  const { title, text } = dayText(day, lang);
  const legs = day.legs.map((l) => `<p class="leg">${legText(l, lang)}</p>`).join('');
  return `<li><div class="n">${dayLabel(day.n, lang)}</div><div class="body">${legs}<h3>${title}</h3>${text ? `<p>${text}</p>` : ''}</div></li>`;
}).join('');

export const costsHtml = (plan: Plan, lang: Lang) => (['stay', 'transport', 'food', 'tickets', 'guide'] as const)
  .filter((key) => plan.costs[key] > 0)
  .map((key) => `<tr><th scope="row">${UI[key][lang]}</th><td>${usd(Math.round(plan.costs[key] / 10) * 10)}</td></tr>`).join('');
