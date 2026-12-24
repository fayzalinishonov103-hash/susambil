import { CITIES, type CityId } from '../content/cities.ts';
import type { Listing, Sub } from './data/types.ts';
import { buildPlan, type Level, type Plan, type Stop } from './plan.ts';

export type Interest = 'history' | 'food' | 'craft' | 'nature' | 'adventure';
export const INTERESTS: Interest[] = ['history', 'food', 'craft', 'nature', 'adventure'];

/** How well each place answers an interest, 0 to 3. */
const FIT: Record<CityId, Record<Interest, number>> = {
  tashkent: { history: 1, food: 3, craft: 2, nature: 1, adventure: 0 },
  fergana: { history: 1, food: 2, craft: 3, nature: 1, adventure: 0 },
  zaamin: { history: 0, food: 1, craft: 0, nature: 3, adventure: 2 },
  samarkand: { history: 3, food: 3, craft: 2, nature: 0, adventure: 0 },
  nurata: { history: 0, food: 1, craft: 0, nature: 3, adventure: 3 },
  bukhara: { history: 3, food: 2, craft: 3, nature: 0, adventure: 0 },
  khiva: { history: 3, food: 1, craft: 2, nature: 0, adventure: 1 },
  muynak: { history: 1, food: 0, craft: 0, nature: 1, adventure: 3 },
};
const EXPERIENCE: Record<Interest, Sub> = { history: 'culture', food: 'food', craft: 'workshop', nature: 'eco', adventure: 'adventure' };

export interface Wish { days: number; interests: Interest[]; level: Level; people: number; guide: boolean; budget: number | null }
export interface Suggestion { stops: Stop[]; level: Level; plan: Plan; fits: boolean }

function stopsFor(days: number, interests: Interest[]): Stop[] {
  const wanted = interests.length ? interests : (['history', 'food'] as Interest[]);
  // Samarkand is two hours away and suits nearly everyone, so it gets a small head start.
  const score = (id: CityId) => wanted.reduce((s, i) => s + FIT[id][i], 0) / wanted.length + (id === 'samarkand' ? 0.6 : 0) - (id === 'muynak' ? 0.8 : 0);
  const ranked = [...CITIES].sort((a, b) => score(b.id) - score(a.id));
  let left = days - 1; // the last day is the road back
  const stops: Stop[] = [];
  for (const c of ranked) {
    if (score(c.id) < 1 || left < 1) break;
    if (c.nights > left && stops.length) continue;
    const nights = Math.min(c.nights, left);
    stops.push({ city: c.id, nights });
    left -= nights;
  }
  for (const s of stops) { if (left < 1) break; s.nights++; left--; }
  return stops;
}

/** Picks places by interest, then steps comfort down until the estimate fits the budget. */
export function suggest(w: Wish): Suggestion {
  const stops = stopsFor(Math.min(21, Math.max(2, w.days)), w.interests);
  const order: Level[] = ['high', 'mid', 'budget'];
  let best: Suggestion | undefined;
  for (const level of order.slice(order.indexOf(w.level))) {
    const plan = buildPlan(stops, { people: w.people, level, guide: w.guide });
    best = { stops: plan.stops, level, plan, fits: w.budget === null || plan.costs.total <= w.budget };
    if (best.fits) break;
  }
  return best!;
}

export interface Pick { listing: Listing; qty: number; day: number }
/** Services that match a plan: transport for each leg, one stay per place, and guides or experiences if wanted. */
export function servicesFor(plan: Plan, listings: Listing[], level: Level, guide: boolean, interests: Interest[]): Pick[] {
  const picks: Pick[] = [];
  const seen = new Set<CityId>();
  for (const day of plan.days) {
    for (const leg of day.legs) {
      const ride = listings.find((l) => l.kind === 'transport' && (leg.mode === 'train' ? l.sub === 'train' : l.sub === 'transfer') && ((l.city === leg.from && l.to === leg.to) || (l.city === leg.to && l.to === leg.from)));
      if (ride) picks.push({ listing: ride, qty: 1, day: day.n });
    }
    if (day.kind === 'return' || seen.has(day.city)) continue;
    seen.add(day.city);
    const nights = plan.stops.find((s) => s.city === day.city)!.nights;
    const stays = listings.filter((l) => l.kind === 'stay' && l.city === day.city && l.price !== null).sort((a, b) => a.price! - b.price!);
    const stay = level === 'budget' ? stays[0] : level === 'high' ? stays.at(-1) : stays[Math.floor(stays.length / 2)];
    if (stay) picks.push({ listing: stay, qty: nights, day: day.n });
    if (guide) {
      const g = listings.find((l) => l.kind === 'guide' && l.city === day.city);
      if (g) picks.push({ listing: g, qty: nights, day: day.n });
    }
    const subs = interests.map((i) => EXPERIENCE[i]);
    const exp = listings.find((l) => l.kind === 'experience' && l.city === day.city && subs.includes(l.sub));
    if (exp) picks.push({ listing: exp, qty: 1, day: day.n });
  }
  return picks;
}
