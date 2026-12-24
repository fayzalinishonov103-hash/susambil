import type { CityId } from '../content/cities.ts';
import type { Listing, Sub } from './data/types.ts';
import type { L } from './i18n.ts';

/**
 * Where live services will plug in. Each provider runs behind a server function (for example a Supabase Edge Function)
 * so its secret key never reaches the browser. Nothing here is connected yet, and the site says so wherever it matters.
 */
export interface TransportQuery { from: CityId; to: CityId; date: string | null; people: number }
export interface Offer { listing: Listing; live: boolean; departs: string | null; seats: number | null }
export interface TransportProvider { id: string; modes: Sub[]; search(q: TransportQuery): Promise<Offer[]> }
export interface PaymentProvider { id: string; start(booking_code: string, amount_usd: number): Promise<{ redirect: string }> }

export const transportProviders: TransportProvider[] = [];
export const paymentProviders: PaymentProvider[] = [];

export const PLANNED: { id: string; name: L; note: L }[] = [
  { id: 'rail', name: { uz: 'Temir yo‘l', ru: 'Железная дорога', en: 'Railway' }, note: { uz: 'Jadval, bo‘sh joy va chipta', ru: 'Расписание, места и билеты', en: 'Timetable, seats and tickets' } },
  { id: 'air', name: { uz: 'Aviakompaniyalar', ru: 'Авиакомпании', en: 'Airlines' }, note: { uz: 'Reyslar va narxlar', ru: 'Рейсы и цены', en: 'Flights and fares' } },
  { id: 'bus', name: { uz: 'Avtobuslar', ru: 'Автобусы', en: 'Buses' }, note: { uz: 'Shaharlararo qatnovlar', ru: 'Междугородние рейсы', en: 'Intercity services' } },
  { id: 'pay', name: { uz: 'To‘lov', ru: 'Оплата', en: 'Payments' }, note: { uz: 'Humo, Uzcard, Payme, Click, Visa, Mastercard', ru: 'Humo, Uzcard, Payme, Click, Visa, Mastercard', en: 'Humo, Uzcard, Payme, Click, Visa, Mastercard' } },
];
export const OFFICIAL: Partial<Record<Sub, string>> = { train: 'https://eticket.uzrailpass.uz', flight: 'https://www.uzairways.com', bus: 'https://avtoticket.uz' };

/** Live offers first when a provider is connected, then routes from our own catalogue in either direction. */
export async function searchTransport(q: TransportQuery, listings: Listing[]): Promise<Offer[]> {
  const live = (await Promise.allSettled(transportProviders.map((p) => p.search(q)))).flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
  const covered = new Set(transportProviders.flatMap((p) => p.modes));
  const own = listings.filter((l) => l.kind === 'transport' && !covered.has(l.sub) && ((l.city === q.from && l.to === q.to) || (l.city === q.to && l.to === q.from)));
  return [...live, ...own.map((listing) => ({ listing, live: false, departs: null, seats: null }))];
}
