import { CITIES, CITY_IDS, cityById, type CityId, type DayPlan } from '../content/cities.ts';

/** Checked in October–November 2026. */
export const UZS_PER_USD = 12000;

export type Level = 'budget' | 'mid' | 'high';
export type Mode = 'train' | 'car';
interface Edge { a: CityId; b: CityId; mode: Mode; hours: number; fareUzs?: number; km?: number }

/** Train fares are one-way economy seats, per person. Cars are priced per vehicle by distance. */
export const EDGES: Edge[] = [
  { a: 'tashkent', b: 'samarkand', mode: 'train', hours: 2.2, fareUzs: 311000 },
  { a: 'samarkand', b: 'bukhara', mode: 'train', hours: 1.7, fareUzs: 225000 },
  { a: 'tashkent', b: 'bukhara', mode: 'train', hours: 3.8, fareUzs: 509000 },
  { a: 'bukhara', b: 'khiva', mode: 'train', hours: 3.5, fareUzs: 332000 },
  { a: 'samarkand', b: 'khiva', mode: 'train', hours: 5.5, fareUzs: 518000 },
  { a: 'tashkent', b: 'khiva', mode: 'train', hours: 7.7, fareUzs: 780000 },
  { a: 'tashkent', b: 'fergana', mode: 'train', hours: 3.7, fareUzs: 249840 },
  { a: 'tashkent', b: 'zaamin', mode: 'car', hours: 4, km: 230 },
  { a: 'zaamin', b: 'samarkand', mode: 'car', hours: 3, km: 160 },
  { a: 'samarkand', b: 'nurata', mode: 'car', hours: 4, km: 230 },
  { a: 'nurata', b: 'bukhara', mode: 'car', hours: 4, km: 220 },
  { a: 'khiva', b: 'muynak', mode: 'car', hours: 5.5, km: 370 },
];

const CHANGE_HOURS = 1; // what a change costs the traveller, so a direct train beats two short ones
const CAR_USD_PER_KM = 0.3;
const CAR_SEATS = 3;
const ROOM: Record<Level, number> = { budget: 35, mid: 75, high: 120 }; // double room per night
const FOOD: Record<Level, number> = { budget: 12, mid: 25, high: 40 }; // per person per day
const LOCAL_TRANSPORT = 4; // per person per day
const GUIDE_DAY = 80; // per group

export interface Leg { from: CityId; to: CityId; mode: Mode; hours: number; usdPerGroup: number }
export interface Stop { city: CityId; nights: number }
export interface Options { people: number; level: Level; guide: boolean }
export interface PlanDay { n: number; city: CityId; legs: Leg[]; plan: DayPlan | null; kind: 'stay' | 'free' | 'return' }
export interface Costs { stay: number; transport: number; food: number; tickets: number; guide: number; total: number; low: number; high: number }
export interface Plan { stops: Stop[]; days: PlanDay[]; costs: Costs; nights: number }

/** Fastest chain of legs between two places. */
export function route(from: CityId, to: CityId, people: number): Leg[] {
  if (from === to) return [];
  const dist = new Map<CityId, number>([[from, 0]]);
  const prev = new Map<CityId, { at: CityId; edge: Edge }>();
  const left = new Set<CityId>(CITY_IDS);
  while (left.size) {
    let at: CityId | undefined;
    for (const id of left) if (dist.has(id) && (at === undefined || dist.get(id)! < dist.get(at)!)) at = id;
    if (at === undefined || at === to) break;
    left.delete(at);
    for (const edge of EDGES) {
      const next = edge.a === at ? edge.b : edge.b === at ? edge.a : undefined;
      if (!next || !left.has(next)) continue;
      const d = dist.get(at)! + edge.hours + CHANGE_HOURS;
      if (d < (dist.get(next) ?? Infinity)) { dist.set(next, d); prev.set(next, { at, edge }); }
    }
  }
  const legs: Leg[] = [];
  for (let at = to; at !== from; ) {
    const step = prev.get(at);
    if (!step) throw new Error(`No route ${from} → ${to}`);
    const { edge } = step;
    const usdPerGroup = edge.mode === 'train'
      ? (edge.fareUzs! / UZS_PER_USD) * people
      : edge.km! * CAR_USD_PER_KM * Math.ceil(people / CAR_SEATS);
    legs.unshift({ from: step.at, to: at, mode: edge.mode, hours: edge.hours, usdPerGroup });
    at = step.at;
  }
  return legs;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n) || lo));

/** Trips start and end in Tashkent. Stops are always put in travel order. */
export function buildPlan(input: Stop[], opts: Options): Plan {
  const people = clamp(opts.people, 1, 20);
  const stops = CITIES
    .map((c) => input.find((s) => s.city === c.id))
    .filter((s): s is Stop => Boolean(s))
    .map((s) => ({ city: s.city, nights: clamp(s.nights, 1, 7) }));

  const days: PlanDay[] = [];
  let at: CityId = 'tashkent';
  let transport = 0;
  for (const stop of stops) {
    const legs = route(at, stop.city, people);
    transport += legs.reduce((sum, l) => sum + l.usdPerGroup, 0);
    const plans = cityById(stop.city)!.days;
    for (let i = 0; i < stop.nights; i++) {
      days.push({ n: days.length + 1, city: stop.city, legs: i === 0 ? legs : [], plan: plans[i] ?? null, kind: plans[i] ? 'stay' : 'free' });
    }
    at = stop.city;
  }
  if (stops.length) {
    const legs = route(at, 'tashkent', people);
    transport += legs.reduce((sum, l) => sum + l.usdPerGroup, 0);
    days.push({ n: days.length + 1, city: at, legs, plan: null, kind: 'return' });
  }

  const nights = stops.reduce((sum, s) => sum + s.nights, 0);
  const stay = nights * ROOM[opts.level] * Math.ceil(people / 2);
  const food = days.length * FOOD[opts.level] * people;
  transport += days.length * LOCAL_TRANSPORT * people;
  const tickets = stops.reduce((sum, s) => sum + cityById(s.city)!.tickets, 0) * people;
  const guide = opts.guide ? nights * GUIDE_DAY : 0;
  const total = stay + food + transport + tickets + guide;
  const round = (n: number) => Math.round(n / 10) * 10;
  return { stops, days, nights, costs: { stay, transport, food, tickets, guide, total, low: round(total * 0.9), high: round(total * 1.15) } };
}

/** "samarkand-2,bukhara-2" in the address bar, so a plan can be shared as a link. */
export const encodeStops = (stops: Stop[]) => stops.map((s) => `${s.city}-${s.nights}`).join(',');
export function decodeStops(text: string | null): Stop[] {
  const seen = new Set<string>();
  return (text ?? '').split(',').flatMap((part) => {
    const [id, n] = part.split('-');
    const city = cityById(id);
    if (!city || seen.has(id)) return [];
    seen.add(id);
    return [{ city: city.id, nights: clamp(Number(n), 1, 7) }];
  });
}
