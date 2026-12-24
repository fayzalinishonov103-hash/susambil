import type { Listing, Unit } from './data/types.ts';

const ROOM = 2, CAR = 3;
/** Same rule as public.estimate() in supabase/schema.sql: what one line of a trip costs, in dollars. */
export function estimate(price: number | null, unit: Unit, qty: number, people: number): number | null {
  if (price === null) return null;
  const units: Record<Unit, number> = { night: qty * Math.ceil(people / ROOM), day: qty, person: people, car: Math.ceil(people / CAR) };
  return Math.round(price * units[unit] * 100) / 100;
}
/** Nights and days can be more than one; a ticket or a workshop is taken once. */
export const countable = (l: Pick<Listing, 'unit'>) => l.unit === 'night' || l.unit === 'day';

/** A package is three or more different kinds of service in one trip. */
export function packageTotal(lines: { kind: Listing['kind']; sum: number | null }[], discount: number) {
  const subtotal = lines.reduce((s, l) => s + (l.sum ?? 0), 0);
  const off = new Set(lines.map((l) => l.kind)).size >= 3 ? Math.round(subtotal * discount) / 100 : 0;
  return { subtotal, off, total: subtotal - off, open: lines.some((l) => l.sum === null) };
}
