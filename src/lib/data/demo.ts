import { DEMO_LISTINGS } from '../../content/listings.ts';
import { isClosed } from '../dates.ts';
import { estimate } from '../price.ts';
import {
  AppError, DEFAULT_SETTINGS,
  type Api, type Booking, type Itinerary, type Listing, type Message, type Partner, type Review, type Role, type Scope, type Settings, type User,
} from './types.ts';

type Account = User & { password: string };
interface Db {
  accounts: Account[]; session: string | null; listings: Listing[]; bookings: Booking[]; favorites: Record<string, string[]>;
  itineraries: (Itinerary & { user_id: string })[]; partners: Partner[]; reviews: Review[]; messages: Message[]; settings: Settings;
}
const KEY = 'susambil.demo.3';
export const DEMO_ACCOUNTS: { login: string; password: string; role: Role }[] = [
  { login: 'mehmon', password: 'mehmon123', role: 'traveller' },
  { login: 'hamkor', password: 'hamkor123', role: 'partner' },
  { login: 'admin', password: 'admin123', role: 'admin' },
];
const NAMES: Record<Role, string> = { traveller: 'Namuna Mehmon', partner: 'Namuna Hamkor', admin: 'Administrator' };

const fresh = (): Db => ({
  accounts: DEMO_ACCOUNTS.map((a) => ({ id: `demo-${a.login}`, email: a.login, password: a.password, full_name: NAMES[a.role], phone: '', role: a.role })),
  session: null,
  listings: DEMO_LISTINGS.map((l) => ({ ...l, partner_id: l.kind === 'transport' ? null : 'demo-hamkor' })),
  bookings: [], favorites: {}, itineraries: [],
  partners: [{ id: 'demo-hamkor', company: 'Namuna Travel', kind: 'stay', phone: '', about: '', status: 'approved', created_at: new Date(0).toISOString() }],
  reviews: [], messages: [], settings: DEFAULT_SETTINGS,
});

let memory: string | null = null; // used once the browser refuses storage or runs out of it
const read = () => { try { return memory ?? localStorage.getItem(KEY); } catch { return null; } };
const write = (text: string) => { try { localStorage.setItem(KEY, text); memory = null; } catch { memory = text; } };
const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');

const digits = (s: string) => s.replace(/\D/g, '');
const samePhone = (a: string, b: string) => digits(b).length >= 7 && digits(a).slice(-9) === digits(b).slice(-9);

/** Demo mode: the whole platform works, but every record stays in this browser. */
export function demoApi(): Api {
  const load = (): Db => {
    const text = read();
    if (!text) return fresh();
    try { return JSON.parse(text) as Db; } catch { return fresh(); }
  };
  const change = <T,>(fn: (db: Db) => T): T => { const db = load(); const out = fn(db); write(JSON.stringify(db)); return out; };
  const open = ({ password: _, ...user }: Account): User => user;
  const me = (db: Db): Account => {
    const user = db.accounts.find((a) => a.id === db.session);
    if (!user) throw new AppError('auth');
    return user;
  };
  const need = (db: Db, ...roles: Role[]) => { const u = me(db); if (!roles.includes(u.role)) throw new AppError('forbidden'); return u; };
  const visible = <T extends { partner_id: string | null }>(db: Db, rows: T[], scope: Scope, mine: (row: T, user: User) => boolean) => {
    if (scope === 'all') { need(db, 'admin'); return rows; }
    const user = me(db);
    return rows.filter((r) => (scope === 'partner' ? r.partner_id === user.id : mine(r, user)));
  };
  const newest = <T extends { created_at: string }>(rows: T[]) => [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));

  return {
    demo: true,
    async currentUser() { const db = load(); const u = db.accounts.find((a) => a.id === db.session); return u ? open(u) : null; },
    async signIn(login, password) {
      return change((db) => {
        const user = db.accounts.find((a) => a.email.toLowerCase() === login.trim().toLowerCase() && a.password === password);
        if (!user) throw new AppError('login');
        db.session = user.id;
        return open(user);
      });
    },
    async signUp({ email, password, full_name, phone }) {
      return change((db) => {
        if (password.length < 8) throw new AppError('weak');
        if (db.accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())) throw new AppError('taken');
        const user: Account = { id: id(), email: email.trim(), password, full_name, phone, role: 'traveller' };
        db.accounts.push(user);
        db.session = user.id;
        return open(user);
      });
    },
    async signOut() { change((db) => { db.session = null; }); },
    async resetPassword() { throw new AppError('failed'); },
    async setPassword() { throw new AppError('failed'); },
    async updateProfile(input) { return change((db) => open(Object.assign(me(db), input))); },

    async listings(scope) {
      const db = load();
      return scope === 'mine' ? db.listings.filter((l) => l.status === 'published') : visible(db, db.listings, scope, () => false);
    },
    async saveListing(input) {
      change((db) => {
        const user = need(db, 'partner', 'admin');
        const old = db.listings.find((l) => l.id === input.id);
        if (old) {
          if (user.role !== 'admin' && old.partner_id !== user.id) throw new AppError('forbidden');
          Object.assign(old, input, user.role === 'admin' ? {} : { status: 'pending' });
        } else {
          db.listings.push({ ...input, id: id(), rating: null, reviews: 0, photo: null, closed: [], featured: false, status: user.role === 'admin' ? 'published' : 'pending', demo: false, partner_id: user.id });
        }
      });
    },
    async uploadPhoto(image) {
      return new Promise((done, fail) => {
        const file = new FileReader();
        file.onload = () => done(String(file.result));
        file.onerror = () => fail(new AppError('failed'));
        file.readAsDataURL(image);
      });
    },
    async moderateListing(listing, patch) { change((db) => { need(db, 'admin'); Object.assign(db.listings.find((l) => l.id === listing)!, patch); }); },

    async setClosed(listing, days) {
      change((db) => {
        const user = need(db, 'partner', 'admin');
        const l = db.listings.find((x) => x.id === listing && (user.role === 'admin' || x.partner_id === user.id));
        if (!l) throw new AppError('forbidden');
        l.closed = days;
      });
    },

    async requestBookings(items, contact) {
      return change((db) => {
        const user = db.accounts.find((a) => a.id === db.session);
        const chosen = items.flatMap((item) => { const l = db.listings.find((x) => x.id === item.listing_id && x.status === 'published'); return l ? [{ item, l }] : []; });
        if (chosen.some(({ item, l }) => isClosed(l, item.start_date, item.qty))) throw new AppError('closed');
        const code = newCode();
        for (const { item, l } of chosen) {
          db.bookings.push({
            id: id(), code, user_id: user?.id ?? null, listing_id: l.id, partner_id: l.partner_id, title: l.name, kind: l.kind,
            start_date: item.start_date, qty: item.qty, people: item.people, estimate: estimate(l.price, l.unit, item.qty, item.people),
            final_price: null, commission_rate: db.settings.commission[l.kind], status: 'pending', ...contact, created_at: now(),
          });
        }
        return code;
      });
    },
    async requestStatus(code, phone) { return load().bookings.filter((b) => b.code === code.trim().toUpperCase() && samePhone(b.phone, phone)); },
    async cancelRequest(code, phone, booking) {
      change((db) => {
        const b = db.bookings.find((x) => x.id === booking && x.code === code.trim().toUpperCase() && samePhone(x.phone, phone));
        if (!b || !['pending', 'confirmed'].includes(b.status)) throw new AppError('forbidden');
        b.status = 'cancelled';
      });
    },
    async bookings(scope) { const db = load(); return newest(visible(db, db.bookings, scope, (b, u) => b.user_id === u.id)); },
    async setBooking(booking, status, final_price) {
      change((db) => {
        const user = me(db);
        const b = db.bookings.find((x) => x.id === booking)!;
        const manages = user.role === 'admin' || b.partner_id === user.id;
        if (!manages && !(b.user_id === user.id && status === 'cancelled' && ['pending', 'confirmed'].includes(b.status))) throw new AppError('forbidden');
        b.status = status;
        if (manages && final_price !== undefined) b.final_price = final_price;
      });
    },

    async favorites() { const db = load(); return db.favorites[db.session ?? 'guest'] ?? []; },
    async setFavorite(item, on) {
      change((db) => { const key = db.session ?? 'guest'; const set = new Set(db.favorites[key]); on ? set.add(item) : set.delete(item); db.favorites[key] = [...set]; });
    },
    async itineraries() { const db = load(); const user = me(db); return newest(db.itineraries.filter((i) => i.user_id === user.id)); },
    async saveItinerary(input) { change((db) => { db.itineraries.push({ ...input, id: id(), user_id: me(db).id, created_at: now() }); }); },
    async deleteItinerary(item) { change((db) => { const user = me(db); db.itineraries = db.itineraries.filter((i) => i.id !== item || i.user_id !== user.id); }); },

    async reviews(listing) { return newest(load().reviews.filter((r) => r.listing_id === listing)); },
    async addReview(booking, rating, text) {
      change((db) => {
        const user = me(db);
        const b = db.bookings.find((x) => x.id === booking && x.user_id === user.id && x.status === 'completed');
        if (!b) throw new AppError('forbidden');
        db.reviews = db.reviews.filter((r) => r.id !== booking);
        db.reviews.push({ id: booking, listing_id: b.listing_id, author: user.full_name, rating, text, created_at: now() });
        const all = db.reviews.filter((r) => r.listing_id === b.listing_id);
        Object.assign(db.listings.find((l) => l.id === b.listing_id)!, { rating: Math.round((all.reduce((s, r) => s + r.rating, 0) / all.length) * 10) / 10, reviews: all.length });
      });
    },

    async myPartner() { const db = load(); return db.partners.find((p) => p.id === db.session) ?? null; },
    async applyPartner(input) { change((db) => { const user = me(db); db.partners = [...db.partners.filter((p) => p.id !== user.id), { ...input, id: user.id, status: 'pending', created_at: now() }]; }); },
    async partners() { const db = load(); need(db, 'admin'); return newest(db.partners); },
    async setPartner(partner, status) {
      change((db) => {
        need(db, 'admin');
        db.partners.find((p) => p.id === partner)!.status = status;
        const user = db.accounts.find((a) => a.id === partner)!;
        if (user.role !== 'admin') user.role = status === 'approved' ? 'partner' : 'traveller';
      });
    },

    async users() { const db = load(); need(db, 'admin'); return db.accounts.map(open); },
    async sendMessage(input) { change((db) => { db.messages.push({ ...input, id: id(), done: false, created_at: now() }); }); },
    async messages() { const db = load(); need(db, 'admin'); return newest(db.messages); },
    async setMessage(message, done) { change((db) => { need(db, 'admin'); db.messages.find((m) => m.id === message)!.done = done; }); },
    async settings() { return load().settings; },
    async saveSettings(settings) { change((db) => { need(db, 'admin'); db.settings = settings; }); },
    async telegram() { return { on: false, code: null }; },
    async saveTelegram() { throw new AppError('failed'); },
  };
}
