import type { Listing } from './data/types.ts';

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (day: string, n: number) => { const d = new Date(`${day}T12:00`); d.setDate(d.getDate() + n); return iso(d); };

/** Whether any day of the stay is one the partner has closed. Same rule as request_bookings() in the database. */
export const isClosed = (l: Pick<Listing, 'closed' | 'unit'>, start: string | null, qty: number) =>
  Boolean(start) && Array.from({ length: l.unit === 'night' || l.unit === 'day' ? qty : 1 }, (_, i) => addDays(start!, i)).some((d) => l.closed.includes(d));
