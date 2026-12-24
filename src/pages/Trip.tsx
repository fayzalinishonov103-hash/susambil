import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { A, Empty, Field, Head, Icon, Notice, Picture, Stepper, today, useCityName, type IconName } from '../components/ui.tsx';
import { KIND, SUB } from '../content/labels.ts';
import { getApi, isDemo } from '../lib/data/index.ts';
import type { Kind, Listing } from '../lib/data/types.ts';
import { days, nights, people } from '../lib/i18n.ts';
import { paymentProviders } from '../lib/integrations.ts';
import { countable, estimate, packageTotal } from '../lib/price.ts';
import { useStore, type Line } from '../lib/store.tsx';

const ICON: Record<Kind, IconName> = { stay: 'bed', transport: 'train', experience: 'spark', guide: 'guide' };

export function Trip() {
  const { t, tx, lang, trip, setTrip, listings, ready, settings, price, user, explain, to } = useStore();
  const city = useCityName();
  const go = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const rows = trip.flatMap((line) => { const l = listings.find((x) => x.id === line.listing_id); return l ? [{ line, l, sum: estimate(l.price, l.unit, line.qty, line.people) }] : []; });
  const total = packageTotal(rows.map((r) => ({ kind: r.l.kind, sum: r.sum })), settings.package_discount);
  const kinds = new Set(rows.map((r) => r.l.kind));
  const patch = (id: string, change: Partial<Line>) => setTrip((all) => all.map((x) => (x.id === id ? { ...x, ...change } : x)));

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return void go(to('/login/?next=/trip/'));
    const form = new FormData(e.currentTarget);
    setBusy(true); setError('');
    try {
      const contact = { contact_name: String(form.get('name')), phone: String(form.get('phone')), note: String(form.get('note')) };
      setCode(await (await getApi()).requestBookings(rows.map(({ line }) => ({ listing_id: line.listing_id, qty: line.qty, people: line.people, start_date: line.start_date })), contact));
      setTrip(() => []);
      window.scrollTo(0, 0);
    } catch (err) { setError(explain(err)); } finally { setBusy(false); }
  };

  if (code) return (
    <div className="wrap max-w-2xl! py-16 md:py-24">
      <Icon name="check" className="size-14! text-pine" />
      <h1 className="mt-4">{t('So‘rov qabul qilindi', 'Заявка принята', 'Request received')}</h1>
      <p className="mt-4 text-lg">{t('So‘rov raqami', 'Номер заявки', 'Request number')}: <strong className="font-display text-2xl font-normal text-pine">{code}</strong></p>
      <p className="mt-3 text-lg">{isDemo ? t('Bu demo: so‘rov faqat shu brauzerda turadi va hech kimga yuborilmadi. Uni hamkor yoki admin hisobiga kirib tasdiqlab ko‘rishingiz mumkin.', 'Это демо: заявка хранится только в этом браузере и никому не отправлена. Её можно подтвердить, войдя как партнёр или администратор.', 'This is a demo: the request stays in this browser and was sent to nobody. You can confirm it by signing in as the partner or the admin.') : t('Bu hali tasdiqlangan bron emas. Har bir xizmat bo‘yicha javob kabinetingizda ko‘rinadi.', 'Это ещё не подтверждённая бронь. Ответ по каждой услуге появится в кабинете.', 'This is not a confirmed booking yet. The reply for each service will appear in your dashboard.')}</p>
      <div className="mt-8 flex flex-wrap gap-3"><A to="/dashboard/" className="btn btn-pine">{t('So‘rovlarimni ko‘rish', 'Мои заявки', 'See my requests')}</A><A to="/" className="btn btn-line">{t('Bosh sahifa', 'На главную', 'Home')}</A></div>
    </div>
  );

  return (
    <>
      <Head title={t('Mening safarim', 'Моя поездка', 'My trip')} lead={t('Tanlagan xizmatlaringiz bitta so‘rovda ketadi.', 'Все выбранные услуги уйдут одной заявкой.', 'Everything you chose goes out as one request.')} />
      <div className="wrap py-8 md:py-12">
        {!rows.length ? <Empty><p className="text-lg">{ready || !trip.length ? t('Hali hech narsa tanlanmagan. Rejadan boshlang yoki xizmatlarni alohida qo‘shing.', 'Пока ничего не выбрано. Начните с плана или добавьте услуги по отдельности.', 'Nothing here yet. Start with a plan or add services one by one.') : t('Yuklanmoqda…', 'Загрузка…', 'Loading…')}</p><div className="flex flex-wrap gap-3"><A to="/planner/" className="btn btn-gold">{t('Aqlli reja', 'Умный план', 'Smart planner')}</A><A to="/hotels/" className="btn btn-line">{t('Turar joylar', 'Жильё', 'Stays')}</A><A to="/transport/" className="btn btn-line">{t('Transport', 'Транспорт', 'Transport')}</A></div></Empty> : (
          <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start lg:gap-14">
            <ul>
              {rows.map(({ line, l, sum }) => (
                <li key={line.id} className="grid gap-4 border-b border-line py-6 first:pt-0 sm:grid-cols-[7rem_1fr]">
                  <div className="hidden aspect-square overflow-hidden rounded-lg sm:block">{l.kind === 'transport' ? <span className="grid size-full place-items-center bg-pine-soft text-pine"><Icon name={l.sub === 'train' ? 'train' : l.sub === 'flight' ? 'flight' : l.sub === 'bus' ? 'bus' : 'car'} className="size-10!" /></span> : <Picture photo={l.photo} alt={false} sizes="8rem" />}</div>
                  <div className="grid gap-3">
                    <div className="flex justify-between gap-4"><div><h2 className="text-2xl!">{tx(l.name)}</h2><p className="text-mute">{l.to ? `${city(l.city)} – ${city(l.to)}` : `${tx(SUB[l.sub])}, ${city(l.city)}`}</p></div><button type="button" className="grid size-11 flex-none place-items-center" aria-label={`${t('Olib tashlash', 'Убрать', 'Remove')}: ${tx(l.name)}`} onClick={() => setTrip((all) => all.filter((x) => x.id !== line.id))}><Icon name="close" /></button></div>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                      <input type="date" min={today()} aria-label={`${t('Sana', 'Дата', 'Date')}: ${tx(l.name)}`} value={line.start_date ?? ''} onChange={(e) => patch(line.id, { start_date: e.target.value || null })} className="min-h-11 rounded-lg border border-[#8d9a92] px-3" />
                      {countable(l) && <Stepper value={line.qty} onChange={(qty) => patch(line.id, { qty })} text={l.unit === 'night' ? nights(lang, line.qty) : days(lang, line.qty)} label={t('Muddat', 'Срок', 'Length')} />}
                      <Stepper value={line.people} onChange={(n) => patch(line.id, { people: n })} text={people(lang, line.people)} label={t('Mehmonlar', 'Гости', 'Guests')} />
                      <strong className="ml-auto font-display text-2xl font-normal">{sum === null ? t('So‘rov bo‘yicha', 'По запросу', 'On request') : price(sum)}</strong>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="grid gap-5 rounded-xl border border-gold bg-sand-soft p-6 lg:sticky lg:top-24">
              <ul className="flex gap-2">{(Object.keys(ICON) as Kind[]).map((k) => <li key={k} title={tx(KIND[k as Listing['kind']])} className={`grid size-11 place-items-center rounded-lg ${kinds.has(k) ? 'bg-pine text-white' : 'border border-dashed border-mute text-mute'}`}><Icon name={ICON[k]} /><span className="sr-only">{tx(KIND[k])}: {kinds.has(k) ? t('bor', 'есть', 'included') : t('yo‘q', 'нет', 'missing')}</span></li>)}</ul>
              <p className="text-[0.95rem]">{total.off > 0 ? t(`Paket chegirmasi qo‘llandi: ${settings.package_discount}%.`, `Применена пакетная скидка: ${settings.package_discount}%.`, `Package discount applied: ${settings.package_discount}%.`) : t(`Uch xil xizmat tanlasangiz, paketga ${settings.package_discount}% chegirma hisoblanadi.`, `Выберите три вида услуг, и на пакет посчитается скидка ${settings.package_discount}%.`, `Choose three kinds of service for a ${settings.package_discount}% package discount.`)}</p>
              <dl className="grid gap-2 border-t border-line pt-4">
                {total.off > 0 && <><div className="flex justify-between"><dt>{t('Xizmatlar', 'Услуги', 'Services')}</dt><dd>{price(total.subtotal)}</dd></div><div className="flex justify-between"><dt>{t('Chegirma', 'Скидка', 'Discount')}</dt><dd>−{price(total.off)}</dd></div></>}
                <div className="flex items-baseline justify-between text-lg"><dt>{t('Taxminiy jami', 'Примерно всего', 'Estimated total')}</dt><dd className="font-display text-3xl">{price(total.total)}</dd></div>
              </dl>
              {total.open && <p className="text-[0.95rem] text-mute">{t('«So‘rov bo‘yicha» xizmatlar jamiga kirmagan.', 'Услуги «по запросу» в сумму не вошли.', 'Services priced on request are not in this total.')}</p>}
              <form key={user?.id} className="grid gap-4 border-t border-line pt-5" onSubmit={(e) => void send(e)}>
                {user && <><Field label={t('Ismingiz', 'Ваше имя', 'Your name')} name="name" required maxLength={100} autoComplete="name" defaultValue={user.full_name} />
                  <Field label={t('Telefon', 'Телефон', 'Phone')} name="phone" type="tel" required minLength={5} maxLength={30} autoComplete="tel" defaultValue={user.phone} placeholder="+998" />
                  <label className="field">{t('Izoh', 'Комментарий', 'Note')}<textarea name="note" rows={2} maxLength={1000} /></label></>}
                {error && <Notice bad>{error}</Notice>}
                <button className="btn btn-gold" disabled={busy}>{user ? t('Bron so‘rovini yuborish', 'Отправить заявку', 'Send booking request') : t('Kirib, so‘rov yuborish', 'Войти и отправить', 'Sign in to send')}</button>
              </form>
              {!paymentProviders.length && <p className="text-[0.95rem] text-mute">{t('Onlayn to‘lov hali ulanmagan, hozir pul olinmaydi.', 'Онлайн-оплата пока не подключена, сейчас ничего не списывается.', 'Online payment is not connected yet, so nothing is charged.')}</p>}
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
