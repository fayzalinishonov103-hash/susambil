import { getApi } from './data/index.ts';
import type { OpenBooking, User } from './data/types.ts';

/** Requests sent without an account. The number and the phone open them, so both stay in this browser. */
export interface Kept { code: string; phone: string }
const KEPT = 'susambil.requests', SEEN = 'susambil.seen';
const read = <V,>(key: string, fallback: V): V => { try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; } catch { return fallback; } };
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage is off */ } };

export const kept = () => read<Kept[]>(KEPT, []);
export const keep = (k: Kept) => write(KEPT, [k, ...kept().filter((x) => x.code !== k.code)].slice(0, 20));
export const forget = (code: string) => write(KEPT, kept().filter((x) => x.code !== code));

export async function sentRequests(user: User | null): Promise<OpenBooking[]> {
  const api = await getApi();
  if (user) return api.bookings('mine');
  return (await Promise.all(kept().map((k) => api.requestStatus(k.code, k.phone)))).flat();
}

const answered = (b: OpenBooking) => b.status !== 'pending' && b.status !== 'completed';
/** Answers the visitor has not looked at yet. */
export const unseen = (rows: OpenBooking[]) => { const seen = read<Record<string, string>>(SEEN, {}); return rows.filter((b) => answered(b) && seen[b.id] !== b.status).length; };
export const markSeen = (rows: OpenBooking[]) => write(SEEN, { ...read(SEEN, {}), ...Object.fromEntries(rows.filter(answered).map((b) => [b.id, b.status])) });
