import test from 'node:test';
import assert from 'node:assert/strict';
import { TRAINS, minutes } from '../src/content/trains.ts';
import { countries, visaRule } from '../src/content/visa.ts';
import { buildPlan, decodeStops, encodeStops, route } from '../src/lib/plan.ts';
import { CITIES, CITY_IDS } from '../src/content/cities.ts';
import { TOURS } from '../src/content/tours.ts';
import { DEMO_LISTINGS } from '../src/content/listings.ts';
import type { Kind } from '../src/lib/data/types.ts';
import { packageTotal } from '../src/lib/price.ts';
import { servicesFor, suggest, type Interest } from '../src/lib/suggest.ts';
import { toIcs } from '../src/lib/calendar.ts';
import { money } from '../src/lib/money.ts';

const opts = { people: 2, level: 'mid', guide: false } as const;

test('every place can be reached from every other place', () => {
  for (const a of CITY_IDS) for (const b of CITY_IDS) if (a !== b) assert.ok(route(a, b, 2).length > 0);
});

test('a direct train is preferred to changing on the way', () => {
  assert.equal(route('khiva', 'tashkent', 1).length, 1);
  assert.equal(route('samarkand', 'khiva', 1).length, 1);
});

test('stops are put in travel order and the trip returns to Tashkent', () => {
  const plan = buildPlan([{ city: 'khiva', nights: 1 }, { city: 'samarkand', nights: 2 }], opts);
  assert.deepEqual(plan.stops.map((s) => s.city), ['samarkand', 'khiva']);
  assert.equal(plan.days.length, 4);
  assert.equal(plan.days.at(-1)!.legs.at(-1)!.to, 'tashkent');
});

test('hotel cost follows nights and rooms, not guests times price', () => {
  const stay = (people: number, nights: number) => buildPlan([{ city: 'bukhara', nights }], { ...opts, people }).costs.stay;
  assert.equal(stay(2, 1), 75);
  assert.equal(stay(2, 3), 225);
  assert.equal(stay(3, 1), 150);
});

test('costs add up and the range surrounds the total', () => {
  for (const tour of TOURS) {
    const { costs: c } = buildPlan(tour.stops.map(([city, nights]) => ({ city, nights })), { ...opts, guide: true });
    assert.ok(Math.abs(c.stay + c.transport + c.food + c.tickets + c.guide - c.total) < 1e-6);
    assert.ok(c.low < c.total && c.total < c.high);
  }
});

test('an empty selection costs nothing', () => {
  const plan = buildPlan([], opts);
  assert.equal(plan.days.length, 0);
  assert.equal(plan.costs.total, 0);
});

test('shared links survive a round trip and ignore bad input', () => {
  const stops = [{ city: 'samarkand', nights: 2 }, { city: 'khiva', nights: 3 }] as const;
  assert.deepEqual(decodeStops(encodeStops([...stops])), stops);
  assert.deepEqual(decodeStops('nowhere-2,khiva-999,khiva-1,bukhara'), [{ city: 'khiva', nights: 7 }, { city: 'bukhara', nights: 1 }]);
  assert.deepEqual(decodeStops(null), []);
});

test('all content is translated', () => {
  const walk = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    if ('uz' in value) for (const lang of ['uz', 'ru', 'en']) assert.ok((value as Record<string, string>)[lang]?.trim());
    Object.values(value).forEach(walk);
  };
  walk(CITIES);
  walk(TOURS);
});

test('money is shown in som or dollars', () => {
  const plain = (s: string) => s.replaceAll('\u00a0', ' ');
  assert.equal(plain(money('uz', 'UZS', 1280)), '15,4 mln so‘m');
  assert.equal(plain(money('uz', 'UZS', 15)), '180 000 so‘m');
  assert.equal(money('en', 'USD', 1280), '$1,280');
});

test('a suggestion keeps to the days and to the budget when it can', () => {
  for (const interests of [[], ['history'], ['nature', 'adventure'], ['craft', 'food']] as Interest[][]) for (let days = 2; days <= 14; days++) {
    const s = suggest({ days, interests, level: 'high', people: 2, guide: false, budget: null });
    assert.ok(s.stops.length > 0);
    assert.ok(s.plan.days.length <= days, `${interests} ${days}`);
  }
  const cheap = suggest({ days: 7, interests: ['history'], level: 'high', people: 2, guide: false, budget: 1000 });
  assert.equal(cheap.fits, cheap.plan.costs.total <= 1000);
  assert.notEqual(cheap.level, 'high');
  assert.equal(suggest({ days: 7, interests: ['history'], level: 'mid', people: 2, guide: false, budget: 50 }).fits, false);
  assert.ok(suggest({ days: 6, interests: ['nature', 'adventure'], level: 'mid', people: 2, guide: false, budget: null }).stops.some((x) => x.city === 'nurata'));
});

test('a plan finds a ride for every leg and a bed for every stop', () => {
  for (const tour of TOURS) {
    const plan = buildPlan(tour.stops.map(([city, nights]) => ({ city, nights })), { people: 2, level: 'mid', guide: true });
    const picks = servicesFor(plan, DEMO_LISTINGS, 'mid', true, ['history']);
    const legs = plan.days.flatMap((d) => d.legs).length;
    assert.equal(picks.filter((p) => p.listing.kind === 'transport').length, legs, tour.slug);
    assert.equal(picks.filter((p) => p.listing.kind === 'stay').length, plan.stops.length, tour.slug);
  }
});

test('the package discount needs three kinds of service', () => {
  const line = (kind: Kind, sum: number | null) => ({ kind, sum });
  assert.equal(packageTotal([line('stay', 100), line('guide', 50)], 10).off, 0);
  assert.deepEqual(packageTotal([line('stay', 100), line('guide', 50), line('transport', null)], 10), { subtotal: 150, off: 15, total: 135, open: true });
});

test('a route with its own days has one for every day before the return', () => {
  for (const r of TOURS) if (r.days) assert.equal(r.days.length, r.stops.reduce((n, [, nights]) => n + nights, 0), r.slug);
});

test('calendar files escape text, fold long lines and cover whole days', () => {
  const ics = toIcs([{ day: '2027-02-28', title: 'Samarqand: Registon, Go‘ri Amir', text: 'Poyezd; 2,2 soat\n' + 'uzun matn '.repeat(20) }], new Date('2026-12-24T10:00:00Z'));
  assert.match(ics, /DTSTART;VALUE=DATE:20270228\r\nDTEND;VALUE=DATE:20270301/);
  assert.match(ics, /SUMMARY:Samarqand: Registon\\, Go‘ri Amir/);
  assert.match(ics, /DTSTAMP:20261224T100000Z/);
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line);
});

test('train times read as real journeys', () => {
  for (const [route, list] of Object.entries(TRAINS)) for (const [from, to] of list!) assert.ok(minutes(from, to) > 60 && minutes(from, to) < 15 * 60, `${route} ${from}`);
  assert.equal(minutes('22:48', '12:47'), 839);
});

test('every passport country has one rule and a name in each language', () => {
  for (const lang of ['uz', 'ru', 'en'] as const) { const list = countries(lang); assert.equal(new Set(list.map(([c]) => c)).size, list.length); assert.ok(list.every(([c, n]) => n && visaRule(c))); }
  assert.equal(visaRule('US'), 'd30');
});
