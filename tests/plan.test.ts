import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan, decodeStops, encodeStops, route } from '../src/lib/plan.ts';
import { CITIES, CITY_IDS } from '../src/content/cities.ts';
import { TOURS } from '../src/content/tours.ts';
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
  assert.equal(plain(money('uz', 'UZS', 1280, 1640)), '15,4–19,7 mln so‘m');
  assert.equal(plain(money('uz', 'UZS', 15)), '180 000 so‘m');
  assert.equal(money('en', 'USD', 1280, 1640), '$1,280–1,640');
});
