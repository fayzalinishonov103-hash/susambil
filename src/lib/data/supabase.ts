import { createClient, type PostgrestError } from '@supabase/supabase-js';
import { AppError, DEFAULT_SETTINGS, type Api, type Booking, type Itinerary, type Listing, type Message, type OpenBooking, type Partner, type Review, type Settings, type User } from './types.ts';

/** Row level security and the functions in supabase/schema.sql decide what each person may see and change. */
export function supabaseApi(url: string, key: string): Api {
  const db = createClient(url, key);
  const uid = async () => {
    const { data } = await db.auth.getSession();
    if (!data.session) throw new AppError('auth');
    return data.session.user.id;
  };
  const ok = async <T,>(query: PromiseLike<{ data: T | null; error: PostgrestError | null }>): Promise<T> => {
    const { data, error } = await query;
    if (error) throw new AppError(error.code === '42501' ? 'forbidden' : error.message === 'closed' ? 'closed' : 'failed', error.message);
    return data as T;
  };
  const profile = (id: string) => ok<User>(db.from('profiles').select('id,email,full_name,phone,role').eq('id', id).single());
  const bucket = db.storage.from('listings');
  const withPhotos = (rows: Listing[]) => rows.map((l) => ({ ...l, photos: l.photos.map((p) => bucket.getPublicUrl(p).data.publicUrl) }));
  const favKey = 'susambil.favorites';
  const guestFavorites = (): string[] => { try { return JSON.parse(localStorage.getItem(favKey) ?? '[]'); } catch { return []; } };

  return {
    demo: false,
    async currentUser() { const { data } = await db.auth.getSession(); return data.session ? profile(data.session.user.id) : null; },
    async signIn(email, password) {
      const { data, error } = await db.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw new AppError(error.code === 'email_not_confirmed' ? 'confirm' : error.code === 'invalid_credentials' ? 'login' : 'failed', error.message);
      return profile(data.user.id);
    },
    async signUp({ email, password, full_name, phone, lang }) {
      const { data, error } = await db.auth.signUp({ email: email.trim(), password, options: { data: { full_name, phone, lang } } });
      if (error) throw new AppError(error.code === 'user_already_exists' ? 'taken' : error.code === 'weak_password' ? 'weak' : 'failed', error.message);
      if (!data.session) throw new AppError('confirm');
      return profile(data.session.user.id);
    },
    async signOut() { await db.auth.signOut(); },
    async resetPassword(email) {
      const { error } = await db.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/login/?mode=new` });
      if (error) throw new AppError('failed', error.message);
    },
    async setPassword(password) {
      const { data, error } = await db.auth.updateUser({ password });
      if (error) throw new AppError(error.code === 'weak_password' ? 'weak' : error.name === 'AuthSessionMissingError' ? 'auth' : 'failed', error.message);
      return profile(data.user.id);
    },
    async updateProfile(input) { const id = await uid(); await ok(db.from('profiles').update(input).eq('id', id)); return profile(id); },

    async listings(scope) {
      const q = db.from('listings').select('*').order('featured', { ascending: false }).order('created_at');
      if (scope === 'mine') return withPhotos(await ok<Listing[]>(q.eq('status', 'published')));
      return withPhotos(await ok<Listing[]>(scope === 'partner' ? q.eq('partner_id', await uid()) : q));
    },
    async saveListing({ id, ...rest }) {
      const input = { ...rest, photos: rest.photos.map((url) => url.split('/').slice(-2).join('/')) };
      await ok(id ? db.from('listings').update(input).eq('id', id) : db.from('listings').insert({ ...input, partner_id: await uid() }));
    },
    async uploadPhoto(image) {
      const path = `${await uid()}/${crypto.randomUUID()}.jpg`;
      const { error } = await bucket.upload(path, image, { contentType: 'image/jpeg', cacheControl: '31536000' });
      if (error) throw new AppError('failed', error.message);
      return bucket.getPublicUrl(path).data.publicUrl;
    },
    async moderateListing(id, change) { await ok(db.from('listings').update(change).eq('id', id)); },

    async setClosed(id, days) { await ok(db.rpc('set_closed', { listing: id, days })); },

    async requestBookings(items, contact) { return ok<string>(db.rpc('request_bookings', { items, ...contact })); },
    async requestStatus(code, phone) { return ok<OpenBooking[]>(db.rpc('request_status', { request_code: code, request_phone: phone })); },
    async cancelRequest(code, phone, id) { await ok(db.rpc('cancel_request', { request_code: code, request_phone: phone, booking: id })); },
    async bookings(scope) {
      const q = db.from('bookings').select('*').order('created_at', { ascending: false });
      if (scope === 'all') return ok<Booking[]>(q);
      return ok<Booking[]>(q.eq(scope === 'partner' ? 'partner_id' : 'user_id', await uid()));
    },
    async setBooking(id, status, final_price) { await ok(db.rpc('set_booking', { booking: id, new_status: status, price: final_price ?? null })); },

    async favorites() {
      const { data } = await db.auth.getSession();
      if (!data.session) return guestFavorites();
      return (await ok<{ item: string }[]>(db.from('favorites').select('item'))).map((r) => r.item);
    },
    async setFavorite(item, on) {
      const { data } = await db.auth.getSession();
      if (!data.session) {
        const set = new Set(guestFavorites());
        on ? set.add(item) : set.delete(item);
        try { localStorage.setItem(favKey, JSON.stringify([...set])); } catch { /* storage is off */ }
        return;
      }
      const user_id = data.session.user.id;
      await ok(on ? db.from('favorites').upsert({ user_id, item }) : db.from('favorites').delete().eq('user_id', user_id).eq('item', item));
    },
    async itineraries() { return ok<Itinerary[]>(db.from('itineraries').select('*').eq('user_id', await uid()).order('created_at', { ascending: false })); },
    async saveItinerary(input) { await ok(db.from('itineraries').insert({ ...input, user_id: await uid() })); },
    async deleteItinerary(id) { await ok(db.from('itineraries').delete().eq('id', id)); },

    async reviews(listing_id) { return ok<Review[]>(db.from('reviews').select('*').eq('listing_id', listing_id).order('created_at', { ascending: false })); },
    async addReview(booking, rating, text) { await ok(db.rpc('add_review', { booking, stars: rating, words: text })); },

    async myPartner() { return ok<Partner | null>(db.from('partners').select('*').eq('id', await uid()).maybeSingle()); },
    async applyPartner(input) { await ok(db.rpc('apply_partner', { company_name: input.company, service: input.kind, contact_phone: input.phone, details: input.about })); },
    async partners() { return ok<Partner[]>(db.from('partners').select('*').order('created_at', { ascending: false })); },
    async setPartner(id, status) { await ok(db.rpc('set_partner', { partner: id, new_status: status })); },

    async users() { return ok<User[]>(db.from('profiles').select('id,email,full_name,phone,role').order('created_at', { ascending: false })); },
    async sendMessage(input) { await ok(db.from('messages').insert(input)); },
    async messages() { return ok<Message[]>(db.from('messages').select('*').order('created_at', { ascending: false })); },
    async setMessage(id, done) { await ok(db.from('messages').update({ done }).eq('id', id)); },
    async settings() { const row = await ok<{ value: Settings } | null>(db.from('settings').select('value').eq('id', 1).maybeSingle()); return { ...DEFAULT_SETTINGS, ...row?.value }; },
    async saveSettings(value) { await ok(db.from('settings').upsert({ id: 1, value })); },
    async telegram() { return ok<{ on: boolean; code: number | null }>(db.rpc('telegram_status')); },
    async saveTelegram(token, chat) { await ok(db.rpc('set_telegram', { bot_token: token, chat_id: chat })); },
  };
}
