import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { SITE } from '../../lib/site.ts';
import { A, Chips, Empty, Head, Icon, useCityName, type IconName } from '../../components/ui.tsx';
import { ROLE, STATUS } from '../../content/labels.ts';
import { getApi } from '../../lib/data/index.ts';
import type { Booking, BookingStatus, OpenBooking, Role } from '../../lib/data/types.ts';
import { defaultCurrency, money } from '../../lib/money.ts';
import { dayMonth, type Lang } from '../../lib/i18n.ts';
import { useQuery, useStore } from '../../lib/store.tsx';

const COLOR: Record<BookingStatus, string> = { pending: 'bg-sand text-pine-deep', confirmed: 'bg-pine text-white', completed: 'bg-pine-soft text-pine', declined: 'bg-[#f8e4e0] text-bad', cancelled: 'bg-line text-ink' };
export const Status = ({ value }: { value: BookingStatus }) => <span className={`tag ${COLOR[value]}`}>{useStore().tx(STATUS[value])}</span>;

/** Signed-in area with tabs. The tab is kept in the address, so a reload or a link opens the same one. */
export function Dash<T extends string>({ role, title, tabs }: { role: Role; title: string; tabs: [T, string, () => ReactNode][] }) {
  const { t, tx, user, ready, setUser, reloadListings, to } = useStore();
  const go = useNavigate();
  const [q, set] = useQuery();
  if (!ready) return <p className="wrap py-24" role="status">{t('Yuklanmoqda…', 'Загрузка…', 'Loading…')}</p>;
  if (!user || (user.role !== role && user.role !== 'admin' && role !== 'traveller')) return (
    <div className="wrap py-16 md:py-24"><Empty><h1 className="text-4xl!">{user ? t('Bu kabinet siz uchun ochiq emas', 'Этот кабинет вам недоступен', 'This dashboard is not open to you') : t('Avval kiring', 'Сначала войдите', 'Sign in first')}</h1><A to={user ? '/dashboard/' : `/login/?next=/${{ traveller: 'dashboard', partner: 'partner', admin: 'admin' }[role]}/`} className="btn btn-pine">{user ? t('Mening kabinetim', 'Мой кабинет', 'My dashboard') : t('Kirish', 'Войти', 'Sign in')}</A></Empty></div>
  );
  const tab = tabs.find(([id]) => id === q.get('tab')) ?? tabs[0];
  const out = async () => { await (await getApi()).signOut(); setUser(null); void reloadListings(); void go(to('/')); };
  return (
    <>
      <Head title={title}><p className="mt-1 flex flex-wrap items-center gap-x-5 md:mt-3 gap-y-2 text-mute"><span>{user.full_name || user.email}, {tx(ROLE[user.role])}</span><button type="button" className="link min-h-11 hover:text-pine!" onClick={() => void out()}>{t('Chiqish', 'Выйти', 'Sign out')}</button></p></Head>
      <div className="wrap py-4 md:py-8">
        <Chips label={t('Bo‘limlar', 'Разделы', 'Sections')} value={tab[0]} onChange={(v) => set({ tab: v })} options={tabs.map(([id, name]) => [id, name])} />
        <div className="py-5 md:py-8"><h2 className="sr-only">{tab[1]}</h2>{tab[2]()}</div>
      </div>
    </>
  );
}

export const useDate = () => { const { lang } = useStore(); return (d: string | null) => (d ? dayMonth(lang, new Date(d.length === 10 ? `${d}T12:00` : d)) : ''); };

/** One booking as a row; what can be done with it is up to the dashboard. */
export function BookingRow({ b, actions, contact }: { b: OpenBooking & Partial<Booking>; actions?: ReactNode; contact?: boolean }) {
  const { t, tx, price, listings } = useStore();
  const date = useDate(), city = useCityName();
  const l = listings.find((x) => x.id === b.listing_id);
  const sum = b.final_price ?? b.estimate;
  return (
    <li className="grid gap-2 border-b border-line py-4 md:gap-3 md:py-5 md:grid-cols-[1fr_auto] md:gap-8">
      <div>
        <p className="flex flex-wrap items-center gap-2"><Status value={b.status} /><span className="text-mute">{b.code}</span></p>
        <h3 className="mt-2">{tx(b.title)}{l && <span className="text-mute">, {l.to ? `${city(l.city)} – ${city(l.to)}` : city(l.city)}</span>}</h3>
        <p className="mt-1">{b.start_date ? date(b.start_date) : t('Sana tanlanmagan', 'Дата не выбрана', 'No date yet')}. {t('Mehmonlar', 'Гости', 'Guests')}: {b.people}{b.qty > 1 ? `. ${t('Muddat', 'Срок', 'Length')}: ${b.qty}` : ''}</p>
        {contact && b.phone && <p className="mt-1">{b.contact_name}, <a className="link" href={`tel:${b.phone.replace(/[^+\d]/g, '')}`}>{b.phone}</a></p>}
        {b.note && <p className="mt-1 text-mute">{b.note}</p>}
      </div>
      <div className="grid content-start gap-3 md:justify-items-end"><p><strong className="font-display text-xl font-semibold tracking-tight">{sum === null ? t('So‘rov bo‘yicha', 'По запросу', 'On request') : price(sum)}</strong> <span className="text-mute">{b.final_price !== null ? t('yakuniy', 'итого', 'final') : sum !== null ? t('taxminiy', 'примерно', 'estimate') : ''}</span></p><div className="flex flex-wrap gap-2">{actions}</div></div>
    </li>
  );
}

/** The answer in the guest's own language. */
function answer(b: Booking) {
  const say = (uz: string, ru: string, en: string) => ({ uz, ru, en })[b.lang], lang: Lang = b.lang;
  const what = `${b.title[lang]}${b.start_date ? `, ${dayMonth(lang, new Date(`${b.start_date}T12:00`))}` : ''}`;
  const sum = b.final_price === null ? '' : say(` Yakuniy narx: ${money(lang, defaultCurrency(lang), b.final_price)}.`, ` Итоговая цена: ${money(lang, defaultCurrency(lang), b.final_price)}.`, ` Final price: ${money(lang, defaultCurrency(lang), b.final_price)}.`);
  const link = `${SITE}${lang === 'uz' ? '' : `/${lang}`}/request/?code=${b.code}`;
  return b.status === 'confirmed'
    ? say(`Assalomu alaykum, ${b.contact_name}! SUSAMBIL: so‘rovingiz tasdiqlandi. ${what}.${sum} So‘rov raqami ${b.code}: ${link}`, `Здравствуйте, ${b.contact_name}! SUSAMBIL: ваша заявка подтверждена. ${what}.${sum} Номер заявки ${b.code}: ${link}`, `Hello ${b.contact_name}! SUSAMBIL: your request is confirmed. ${what}.${sum} Request number ${b.code}: ${link}`)
    : say(`Assalomu alaykum, ${b.contact_name}! SUSAMBIL: afsuski, bu so‘rovni bajara olmaymiz. ${what}. Boshqa sana yoki variant topib beraymi?`, `Здравствуйте, ${b.contact_name}! SUSAMBIL: к сожалению, эту заявку выполнить не получится. ${what}. Подобрать другую дату или вариант?`, `Hello ${b.contact_name}! SUSAMBIL: unfortunately we cannot take this request. ${what}. Shall we find another date or option?`);
}
/** Opens the guest's chat with the answer already written. Sending it stays a person's decision. */
function Tell({ b }: { b: Booking }) {
  const { t } = useStore();
  const digits = b.phone.replace(/\D/g, ''), phone = digits.length === 9 ? `998${digits}` : digits, text = encodeURIComponent(answer(b));
  const ways: [IconName, string, string][] = [['telegram', 'Telegram', `https://t.me/+${phone}?text=${text}`], ['whatsapp', 'WhatsApp', `https://wa.me/${phone}?text=${text}`], ['sms', 'SMS', `sms:+${phone}?&body=${text}`]];
  return <span className="flex items-center gap-1" role="group" aria-label={t('Mijozga tayyor javob yuborish', 'Отправить гостю готовый ответ', 'Send the guest a ready answer')}><span className="text-[0.9rem] text-mute">{t('Mijozga yozish', 'Написать гостю', 'Tell the guest')}</span>{ways.map(([icon, name, href]) => <a key={icon} href={href} target="_blank" rel="noreferrer" title={name} aria-label={name} className="grid size-11 place-items-center rounded-xl text-pine hover:bg-pine-soft"><Icon name={icon} look="duo" className="size-7!" /></a>)}</span>;
}

/** What partners and admins can do with a request. */
export function Manage({ b, act }: { b: Booking; act: (status: BookingStatus, price?: number | null) => void }) {
  const { t } = useStore();
  if (b.status === 'pending') return (
    <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get('price')); act('confirmed', v === '' ? null : Number(v)); }}>
      <label className="field text-[0.9rem]!">{t('Yakuniy narx, $', 'Итоговая цена, $', 'Final price, $')}<input name="price" type="number" min={0} step="0.01" required defaultValue={b.estimate ?? ''} className="max-w-36" /></label>
      <button className="btn btn-pine btn-sm">{t('Tasdiqlash', 'Подтвердить', 'Confirm')}</button>
      <button type="button" className="btn btn-line btn-sm" onClick={() => act('declined')}>{t('Rad etish', 'Отклонить', 'Decline')}</button>
    </form>
  );
  if (b.status === 'declined') return <Tell b={b} />;
  if (b.status === 'confirmed') return <><Tell b={b} /><button type="button" className="btn btn-pine btn-sm" onClick={() => act('completed')}>{t('Yakunlandi', 'Завершено', 'Mark completed')}</button><button type="button" className="btn btn-line btn-sm" onClick={() => act('cancelled')}>{t('Bekor qilish', 'Отменить', 'Cancel')}</button></>;
  return null;
}
/** Runs a change, reports failure and reloads what depends on it. */
export function useAct(...after: (() => unknown)[]) {
  const { say, explain, t } = useStore();
  return async (work: (api: Awaited<ReturnType<typeof getApi>>) => Promise<unknown>) => { try { await work(await getApi()); say(t('Saqlandi', 'Сохранено', 'Saved')); return true; } catch (e) { say(explain(e)); return false; } finally { after.forEach((f) => void f()); } };
}
/** Long lists open a page at a time. */
export function useMore(step = 12) {
  const { t } = useStore();
  const [n, setN] = useState(step);
  return [n, (total: number) => total > n && <button type="button" className="btn btn-line mt-5" onClick={() => setN(n + step)}>{t('Yana ko‘rsatish', 'Показать ещё', 'Show more')} ({total - n})</button>] as const;
}
export const Stat = ({ label, value }: { label: string; value: string | number }) => <div className="border-t border-line pt-3"><dd className="font-display text-2xl md:text-4xl">{value}</dd><dt className="text-mute">{label}</dt></div>;
