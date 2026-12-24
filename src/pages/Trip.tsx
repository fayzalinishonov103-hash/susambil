import { useState } from 'react';
import { A, DateField, Empty, Head, Icon, Stepper, ThumbBar, useCityName, type IconName } from '../components/ui.tsx';
import { Checklist } from '../components/Checklist.tsx';
import { ListingPicture } from '../components/ListingCard.tsx';
import { RequestForm, Sent } from '../components/RequestForm.tsx';
import { KIND, SUB } from '../content/labels.ts';
import { isClosed } from '../lib/dates.ts';
import type { Kind, Listing } from '../lib/data/types.ts';
import { dayMonth, days, nights, people } from '../lib/i18n.ts';
import { paymentProviders } from '../lib/integrations.ts';
import { countable, estimate, packageTotal } from '../lib/price.ts';
import { useStore, type Line } from '../lib/store.tsx';

const ICON: Record<Kind, IconName> = { stay: 'bed', transport: 'train', experience: 'spark', guide: 'guide' };

export function Trip() {
  const { t, tx, lang, trip, setTrip, listings, ready, settings, price, user, guest, replies } = useStore();
  const city = useCityName();
  const [code, setCode] = useState('');
  const rows = trip.flatMap((line) => { const l = listings.find((x) => x.id === line.listing_id); return l ? [{ line, l, sum: estimate(l.price, l.unit, line.qty, line.people) }] : []; });
  const total = packageTotal(rows.map((r) => ({ kind: r.l.kind, sum: r.sum })), settings.package_discount);
  const kinds = new Set(rows.map((r) => r.l.kind));
  const patch = (id: string, change: Partial<Line>) => setTrip((all) => all.map((x) => (x.id === id ? { ...x, ...change } : x)));

  const [open, setOpen] = useState<string | null>(null);
  const dates = rows.flatMap((r) => r.line.start_date ?? []).sort();
  const at = (d: string) => new Date(`${d}T12:00`).getTime();
  /** Moves the whole trip: plan days keep their order, other dates keep their distance from the first. */
  const startOn = (first: string) => setTrip((all) => all.map((x) => {
    if (!first) return { ...x, start_date: null };
    const shift = x.day ? (x.day - 1) * 864e5 : x.start_date ? at(x.start_date) - at(dates[0]) : 0;
    return { ...x, start_date: new Date(at(first) + shift).toLocaleDateString('en-CA') };
  }));
  const everyone = rows.every((r) => r.line.people === rows[0].line.people) ? rows[0]?.line.people : undefined;

  if (code) return <div className="wrap max-w-2xl! py-12 md:py-20"><h1 className="sr-only">{t('Mening safarim', 'Моя поездка', 'My trip')}</h1><Sent code={code} /></div>;

  return (
    <>
      <Head title={t('Mening safarim', 'Моя поездка', 'My trip')} lead={t('Tanlagan xizmatlaringiz bitta so‘rovda ketadi.', 'Все выбранные услуги уйдут одной заявкой.', 'Everything you chose goes out as one request.')} />
      <div className={`wrap py-4 md:py-12 ${rows.length ? 'max-md:pb-24' : ''}`}>
        {(guest || user?.role === 'traveller') && <p className="mb-4"><A to={guest ? '/request/' : '/dashboard/'} className="link">{t('Yuborilgan so‘rovlarim', 'Отправленные заявки', 'Requests I have sent')}</A>{replies > 0 && <span className="tag ml-2 bg-gold text-pine-deep">{t('yangi javob', 'новый ответ', 'new reply')}</span>}</p>}
        {!rows.length ? <Empty><p className="text-lg">{ready || !trip.length ? t('Hali hech narsa tanlanmagan. Rejadan boshlang yoki xizmatlarni alohida qo‘shing.', 'Пока ничего не выбрано. Начните с плана или добавьте услуги по отдельности.', 'Nothing here yet. Start with a plan or add services one by one.') : t('Yuklanmoqda…', 'Загрузка…', 'Loading…')}</p><div className="flex flex-wrap gap-3"><A to="/planner/" className="btn btn-pine">{t('Aqlli reja', 'Умный план', 'Smart planner')}</A><A to="/hotels/" className="btn btn-line">{t('Turar joylar', 'Жильё', 'Stays')}</A><A to="/transport/" className="btn btn-line">{t('Transport', 'Транспорт', 'Transport')}</A></div></Empty> : (
          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start lg:gap-14">
            <div>
              <div className="panel mb-2">
                <DateField label={t('Safar boshlanishi', 'Начало поездки', 'Trip starts')} value={dates[0] ?? ''} onChange={startOn} />
                <div className="field"><span>{t('Hamma uchun', 'Для всех услуг', 'For everything')}</span><Stepper value={everyone ?? 2} onChange={(n) => setTrip((all) => all.map((x) => ({ ...x, people: n })))} text={everyone ? people(lang, everyone) : t('har xil', 'разное', 'varies')} label={t('Hamma xizmatda mehmonlar', 'Гости во всех услугах', 'Guests for every service')} /></div>
              </div>
              <ul>
                {rows.map(({ line, l, sum }) => (
                  <li key={line.id} className="border-b border-line py-3 md:py-5">
                    <div className="grid grid-cols-[2.75rem_1fr_auto] items-start gap-3 md:grid-cols-[4.5rem_1fr_auto] md:gap-4">
                      <div className="aspect-square overflow-hidden rounded-xl">{l.kind === 'transport' ? <span className="grid size-full place-items-center bg-pine-soft text-pine"><Icon name={l.sub === 'train' ? 'train' : l.sub === 'flight' ? 'flight' : l.sub === 'bus' ? 'bus' : 'car'} look="duo" className="size-8!" /></span> : <ListingPicture listing={l} alt={false} sizes="5rem" />}</div>
                      <div className="min-w-0"><h2 className="text-xl! md:text-2xl!">{tx(l.name)}</h2><p className="text-[0.95rem] text-mute">{l.to ? `${city(l.city)} – ${city(l.to)}` : `${tx(SUB[l.sub])}, ${city(l.city)}`}</p>
                        <button type="button" className="link min-h-11 text-left text-[0.95rem]" aria-expanded={open === line.id} onClick={() => setOpen(open === line.id ? null : line.id)}>{[line.start_date ? dayMonth(lang, new Date(`${line.start_date}T12:00`)) : t('Sana yo‘q', 'Без даты', 'No date'), countable(l) && (l.unit === 'night' ? nights(lang, line.qty) : days(lang, line.qty)), people(lang, line.people)].filter(Boolean).join(', ')}</button>{isClosed(l, line.start_date, line.qty) && <p className="text-[0.95rem] font-medium text-bad">{t('Bu kunlar band, boshqa sana tanlang.', 'Эти дни заняты, выберите другую дату.', 'These days are taken, pick another date.')}</p>}</div>
                      <div className="grid justify-items-end"><strong className="font-display text-lg font-semibold md:text-2xl">{sum === null ? t('So‘rovda', 'По запросу', 'On request') : price(sum)}</strong><button type="button" className="-mr-2 grid size-11 place-items-center text-mute" aria-label={`${t('Olib tashlash', 'Убрать', 'Remove')}: ${tx(l.name)}`} onClick={() => setTrip((all) => all.filter((x) => x.id !== line.id))}><Icon name="close" /></button></div>
                    </div>
                    {open === line.id && <div className="panel mt-2">
                      <DateField className="max-sm:col-span-2" label={t('Sana', 'Дата', 'Date')} value={line.start_date ?? ''} onChange={(v) => patch(line.id, { start_date: v || null })} />
                      {countable(l) && <div className="field"><span>{t('Muddat', 'Срок', 'Length')}</span><Stepper value={line.qty} onChange={(qty) => patch(line.id, { qty })} text={l.unit === 'night' ? nights(lang, line.qty) : days(lang, line.qty)} label={t('Muddat', 'Срок', 'Length')} /></div>}
                      <div className="field"><span>{t('Mehmonlar', 'Гости', 'Guests')}</span><Stepper value={line.people} onChange={(n) => patch(line.id, { people: n })} text={people(lang, line.people)} label={t('Mehmonlar', 'Гости', 'Guests')} /></div>
                    </div>}
                  </li>
                ))}
              </ul>
            </div>
            <aside id="send" className="grid scroll-mt-20 gap-4 rounded-2xl border border-line bg-sand-soft p-4 md:gap-5 md:p-6 lg:sticky lg:top-24">
              <ul className="flex gap-2">{(Object.keys(ICON) as Kind[]).map((k) => <li key={k} title={tx(KIND[k as Listing['kind']])} className={`grid size-11 place-items-center rounded-xl ${kinds.has(k) ? 'bg-pine text-white' : 'border border-dashed border-mute text-mute'}`}><Icon name={ICON[k]} look="duo" /><span className="sr-only">{tx(KIND[k])}: {kinds.has(k) ? t('bor', 'есть', 'included') : t('yo‘q', 'нет', 'missing')}</span></li>)}</ul>
              <p className="text-[0.95rem]">{total.off > 0 ? t(`Paket chegirmasi qo‘llandi: ${settings.package_discount}%.`, `Применена пакетная скидка: ${settings.package_discount}%.`, `Package discount applied: ${settings.package_discount}%.`) : t(`Uch xil xizmat tanlasangiz, paketga ${settings.package_discount}% chegirma hisoblanadi.`, `Выберите три вида услуг, и на пакет посчитается скидка ${settings.package_discount}%.`, `Choose three kinds of service for a ${settings.package_discount}% package discount.`)}</p>
              <dl className="grid gap-2 border-t border-line pt-4">
                {total.off > 0 && <><div className="flex justify-between"><dt>{t('Xizmatlar', 'Услуги', 'Services')}</dt><dd>{price(total.subtotal)}</dd></div><div className="flex justify-between"><dt>{t('Chegirma', 'Скидка', 'Discount')}</dt><dd>−{price(total.off)}</dd></div></>}
                <div className="flex items-baseline justify-between text-lg"><dt>{t('Taxminiy jami', 'Примерно всего', 'Estimated total')}</dt><dd className="font-display text-3xl">{price(total.total)}</dd></div>
              </dl>
              {total.open && <p className="text-[0.95rem] text-mute">{t('«So‘rov bo‘yicha» xizmatlar jamiga kirmagan.', 'Услуги «по запросу» в сумму не вошли.', 'Services priced on request are not in this total.')}</p>}
              <RequestForm items={rows.map(({ line }) => ({ listing_id: line.listing_id, qty: line.qty, people: line.people, start_date: line.start_date }))} done={(c) => { setCode(c); setTrip(() => []); window.scrollTo(0, 0); }} />
              {!paymentProviders.length && <p className="text-[0.95rem] text-mute">{t('Onlayn to‘lov hali ulanmagan, hozir pul olinmaydi.', 'Онлайн-оплата пока не подключена, сейчас ничего не списывается.', 'Online payment is not connected yet, so nothing is charged.')}</p>}
            </aside>
          </div>
        )}
        <div className="mt-10 border-t border-line pt-8 md:mt-16 md:pt-14"><Checklist start={dates[0]} /></div>
      </div>
      {rows.length > 0 && <ThumbBar><span className="leading-tight"><span className="block text-[0.85rem] text-mute">{t('Taxminiy jami', 'Примерно всего', 'Estimated total')}</span><strong className="font-display text-xl font-semibold tracking-tight">{price(total.total)}</strong></span><button type="button" className="btn btn-pine" onClick={() => document.getElementById('send')!.scrollIntoView()}>{t('So‘rov yuborish', 'Отправить', 'Send request')}</button></ThumbBar>}
    </>
  );
}
