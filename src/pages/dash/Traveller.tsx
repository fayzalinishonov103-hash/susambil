import { useEffect, useState, type FormEvent } from 'react';
import { Grid } from '../../components/ListingCard.tsx';
import { RouteCard } from '../../components/RouteCard.tsx';
import { A, CityPicture, Empty, Field } from '../../components/ui.tsx';
import { CITIES } from '../../content/cities.ts';
import { TOURS } from '../../content/tours.ts';
import { getApi } from '../../lib/data/index.ts';
import type { Booking } from '../../lib/data/types.ts';
import { nights, people } from '../../lib/i18n.ts';
import { markSeen } from '../../lib/requests.ts';
import { encodeStops } from '../../lib/plan.ts';
import { useData, useStore } from '../../lib/store.tsx';
import { BookingRow, Dash, useAct } from './common.tsx';

function Bookings() {
  const { t, checkReplies } = useStore();
  const list = useData((api) => api.bookings('mine'));
  const act = useAct(list.reload);
  useEffect(() => { if (list.data) { markSeen(list.data); checkReplies(); } }, [list.data, checkReplies]);
  if (!list.data) return null;
  if (!list.data.length) return <Empty><p className="text-lg">{t('Hali so‘rov yubormagansiz.', 'Вы ещё не отправляли заявок.', 'You have not sent any requests yet.')}</p><A to="/planner/" className="btn btn-pine">{t('Safarni rejalash', 'Спланировать поездку', 'Plan a trip')}</A></Empty>;
  return <ul>{list.data.map((b) => <BookingRow key={b.id} b={b} actions={<>{(b.status === 'pending' || b.status === 'confirmed') && <button type="button" className="btn btn-line btn-sm" onClick={() => void act((api) => api.setBooking(b.id, 'cancelled'))}>{t('Bekor qilish', 'Отменить', 'Cancel')}</button>}{b.status === 'completed' && <ReviewForm b={b} act={act} />}</>} />)}</ul>;
}
function ReviewForm({ b, act }: { b: Booking; act: ReturnType<typeof useAct> }) {
  const { t, reloadListings } = useStore();
  const [state, setState] = useState<'' | 'open' | 'done'>('');
  if (state === 'done') return <p className="text-pine">{t('Rahmat, sharhingiz saqlandi.', 'Спасибо, отзыв сохранён.', 'Thank you, your review is saved.')}</p>;
  if (!state) return <button type="button" className="btn btn-pine btn-sm" onClick={() => setState('open')}>{t('Sharh yozish', 'Оставить отзыв', 'Write a review')}</button>;
  const send = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await act((api) => api.addReview(b.id, Number(f.get('rating')), String(f.get('text'))))) { setState('done'); void reloadListings(); } };
  return <form className="grid w-72 max-w-full gap-3" onSubmit={(e) => void send(e)}><label className="field">{t('Baho', 'Оценка', 'Rating')}<select name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} {n}</option>)}</select></label><label className="field">{t('Fikringiz', 'Ваш отзыв', 'Your review')}<textarea name="text" rows={3} maxLength={1000} /></label><button className="btn btn-pine btn-sm">{t('Yuborish', 'Отправить', 'Send')}</button></form>;
}

function Plans() {
  const { t, tx, lang } = useStore();
  const list = useData((api) => api.itineraries());
  const act = useAct(list.reload);
  if (!list.data) return null;
  if (!list.data.length) return <Empty><p className="text-lg">{t('Saqlangan reja yo‘q.', 'Сохранённых планов нет.', 'No saved plans.')}</p><A to="/planner/" className="btn btn-pine">{t('Reja tuzish', 'Составить план', 'Build a plan')}</A></Empty>;
  return <ul>{list.data.map((i) => <li key={i.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-5"><div><h3>{i.stops.map((s) => tx(CITIES.find((c) => c.id === s.city)!.name)).join(', ')}</h3><p className="mt-1 text-mute">{nights(lang, i.stops.reduce((n, s) => n + s.nights, 0))}, {people(lang, i.people)}</p></div><div className="flex gap-2"><A to={`/planner/?s=${encodeStops(i.stops)}&p=${i.people}&l=${i.level}&g=${i.guide ? 1 : 0}`} className="btn btn-pine btn-sm">{t('Ochish', 'Открыть', 'Open')}</A><button type="button" className="btn btn-line btn-sm" onClick={() => void act((api) => api.deleteItinerary(i.id))}>{t('O‘chirish', 'Удалить', 'Delete')}</button></div></li>)}</ul>;
}

function Favourites() {
  const { t, tx, favorites, listings, toggleFavorite } = useStore();
  const cities = CITIES.filter((c) => favorites.includes(`city:${c.id}`)), items = listings.filter((l) => favorites.includes(`listing:${l.id}`));
  const routes = TOURS.filter((r) => favorites.includes(`route:${r.slug}`));
  if (!cities.length && !items.length && !routes.length) return <Empty><p className="text-lg">{t('Yurakchani bossangiz, joy yoki xizmat shu yerda turadi.', 'Нажмите на сердечко, и место или услуга появится здесь.', 'Tap a heart and the place or service will wait here.')}</p><A to="/destinations/" className="btn btn-pine">{t('Yo‘nalishlar', 'Направления', 'Destinations')}</A></Empty>;
  return <div className="grid gap-10">{routes.length > 0 && <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{routes.map((r) => <RouteCard key={r.slug} route={r} />)}</ul>}{cities.length > 0 && <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{cities.map((c) => <li key={c.id}><div className="aspect-[4/3] overflow-hidden rounded-2xl"><CityPicture city={c.id} alt={false} /></div><h3 className="mt-3"><A to={`/destinations/${c.id}/`} className="hover:text-pine">{tx(c.name)}</A></h3><button type="button" className="link min-h-11" onClick={() => toggleFavorite(`city:${c.id}`)}>{t('Olib tashlash', 'Убрать', 'Remove')}</button></li>)}</ul>}{items.length > 0 && <Grid items={items} />}</div>;
}

function Profile() {
  const { t, user, setUser, explain, say } = useStore();
  if (!user) return null;
  const save = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); try { setUser(await (await getApi()).updateProfile({ full_name: String(f.get('name')), phone: String(f.get('phone')) })); say(t('Saqlandi', 'Сохранено', 'Saved')); } catch (err) { say(explain(err)); } };
  return <form className="grid max-w-md gap-5" onSubmit={(e) => void save(e)}><p>{t('Login', 'Логин', 'Login')}: <strong>{user.email}</strong></p><Field label={t('Ism', 'Имя', 'Name')} name="name" required maxLength={100} defaultValue={user.full_name} /><Field label={t('Telefon', 'Телефон', 'Phone')} name="phone" type="tel" maxLength={30} defaultValue={user.phone} /><button className="btn btn-pine justify-self-start">{t('Saqlash', 'Сохранить', 'Save')}</button></form>;
}

export function Traveller() {
  const { t } = useStore();
  return <Dash role="traveller" title={t('Mening kabinetim', 'Мой кабинет', 'My dashboard')} tabs={[
    ['bookings', t('So‘rovlar', 'Заявки', 'Requests'), () => <Bookings />], ['plans', t('Rejalar', 'Планы', 'Plans'), () => <Plans />],
    ['favorites', t('Sevimlilar', 'Избранное', 'Favourites'), () => <Favourites />], ['profile', t('Ma’lumotlarim', 'Мои данные', 'My details'), () => <Profile />],
  ]} />;
}
