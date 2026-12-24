import { useEffect, useState } from 'react';
import { CompareBar, FavButton, Grid, ListingPicture, Price, Rating } from '../components/ListingCard.tsx';
import { useViewer } from '../components/Gallery.tsx';
import { A, Chips, CitySelect, DateField, DemoTag, Empty, Head, Icon, Notice, Stepper, ThumbBar, today, useCityName, type IconName } from '../components/ui.tsx';
import { RequestForm, Sent } from '../components/RequestForm.tsx';
import { AMENITY, CANCEL_TEXT, SPOKEN, SUB, UNIT } from '../content/labels.ts';
import { isClosed } from '../lib/dates.ts';
import { AMENITIES, SUBS, type Amenity, type Kind, type Listing, type Sub } from '../lib/data/types.ts';
import { dayMonth, hours, nights, days, people, results } from '../lib/i18n.ts';
import { OFFICIAL, searchTransport, type Offer } from '../lib/integrations.ts';
import { countable, estimate } from '../lib/price.ts';
import { visited } from '../lib/local.ts';
import { useShare } from '../lib/share.ts';
import { useData, useQuery, useStore } from '../lib/store.tsx';
import type { CityId } from '../content/cities.ts';

const num = (v: string | null, fallback: number, max = 21) => Math.min(max, Math.max(1, Number(v) || fallback));

export function Catalogue({ kind }: { kind: Exclude<Kind, 'transport'> }) {
  const { t, tx, lang, listings, ready } = useStore();
  const [q, set] = useQuery();
  const city = q.get('city') ?? '', sub = q.get('sub') ?? '', text = q.get('q') ?? '', sort = q.get('sort') ?? '', speak = q.get('speak') ?? '', has = q.get('has') ?? '', max = q.get('max') ?? '';
  const n = num(q.get('n'), 1), p = num(q.get('p'), 2, 20), date = q.get('date') ?? '';
  const all = listings.filter((l) => l.kind === kind);
  const found = all
    .filter((l) => (!city || l.city === city) && (!sub || l.sub === sub) && (!speak || l.languages.includes(speak)) && (!has || l.amenities.includes(has as Amenity)) && !isClosed(l, date || null, n) && (!max || (l.price !== null && l.price <= Number(max))) && `${tx(l.name)} ${tx(l.about)}`.toLowerCase().includes(text.toLowerCase()))
    .sort((a, b) => sort === 'low' ? (a.price ?? 1e9) - (b.price ?? 1e9) : sort === 'high' ? (b.price ?? 0) - (a.price ?? 0) : sort === 'rating' ? (b.rating ?? 0) - (a.rating ?? 0) : Number(b.featured) - Number(a.featured));
  const head = {
    stay: [t('Turar joylar', 'Где остановиться', 'Places to stay'), t('Mehmonxona, hostel, mehmon uyi va mahalliy oilalar uylari.', 'Отели, хостелы, гостевые дома и дома местных семей.', 'Hotels, hostels, guesthouses and homes of local families.')],
    experience: [t('Tajribalar', 'Впечатления', 'Experiences'), t('Tarix, tabiat, taomlar, sarguzasht va usta qo‘lidan dars.', 'История, природа, еда, приключения и уроки у мастеров.', 'History, nature, food, adventure and lessons from craftspeople.')],
    guide: [t('Mahalliy gidlar', 'Местные гиды', 'Local guides'), t('O‘z tilingizda gapiradigan, shaharni ichidan biladigan odamlar.', 'Люди, которые говорят на вашем языке и знают город изнутри.', 'People who speak your language and know the city from the inside.')],
  }[kind];
  const { price } = useStore();
  const [more, setMore] = useState(false);
  const active = [date, text, max, sort, speak, has].filter(Boolean).length;
  const extra = more ? '' : 'max-sm:hidden';
  const caps = kind === 'stay' ? [20, 40, 60] : kind === 'guide' ? [40, 45, 50] : [20, 30, 40];
  const query = `${date && `&date=${date}`}&n=${n}&p=${p}`;
  return (
    <>
      <Head title={head[0]} lead={head[1]} />
      <div className="wrap py-4 md:py-10">
        <form className="panel lg:grid-cols-4" onSubmit={(e) => e.preventDefault()} role="search">
          <CitySelect label={t('Shahar', 'Город', 'City')} all={t('Hamma shaharlar', 'Все города', 'All cities')} value={city} onChange={(v) => set({ city: v })} />
          <button type="button" className="btn btn-line bg-white sm:hidden" aria-expanded={more} onClick={() => setMore(!more)}><Icon name={more ? 'close' : 'sliders'} />{t('Filtrlar', 'Фильтры', 'Filters')}{active > 0 && ` (${active})`}</button>
          <label className={`field ${extra}`}>{t('Qidiruv', 'Поиск', 'Search')}<input type="search" value={text} onChange={(e) => set({ q: e.target.value })} placeholder={t('Nomi yoki tavsifi', 'Название или описание', 'Name or description')} /></label>
          <DateField className={extra} label={t('Sana', 'Дата', 'Date')} value={date} onChange={(v) => set({ date: v })} />
          <label className={`field ${extra}`}>{t('Narx', 'Цена', 'Price')}<select value={max} onChange={(e) => set({ max: e.target.value })}><option value="">{t('Farqi yo‘q', 'Любая', 'Any')}</option>{caps.map((c) => <option key={c} value={c}>{t(`${price(c)} gacha`, `до ${price(c)}`, `up to ${price(c)}`)}</option>)}</select></label>
          <label className={`field ${extra}`}>{t('Tartib', 'Порядок', 'Sort by')}<select value={sort} onChange={(e) => set({ sort: e.target.value })}><option value="">{t('Tavsiya etilgan', 'Рекомендуемые', 'Recommended')}</option><option value="low">{t('Avval arzon', 'Сначала дешевле', 'Lowest price')}</option><option value="high">{t('Avval qimmat', 'Сначала дороже', 'Highest price')}</option><option value="rating">{t('Bahosi baland', 'По оценке', 'Best rated')}</option></select></label>
          {kind === 'guide' && <label className={`field ${extra}`}>{t('Gid tili', 'Язык гида', 'Guide speaks')}<select value={speak} onChange={(e) => set({ speak: e.target.value })}><option value="">{t('Farqi yo‘q', 'Любой', 'Any')}</option>{[...new Set(all.flatMap((l) => l.languages))].map((x) => <option key={x} value={x}>{SPOKEN[x]?.[lang] ?? x}</option>)}</select></label>}
          {kind === 'stay' && <label className={`field ${extra}`}>{t('Qulaylik', 'Удобства', 'Amenity')}<select value={has} onChange={(e) => set({ has: e.target.value })}><option value="">{t('Farqi yo‘q', 'Любые', 'Any')}</option>{AMENITIES.stay.map((a) => <option key={a} value={a}>{tx(AMENITY[a])}</option>)}</select></label>}
          {kind !== 'experience' && <div className={`field ${extra}`}><span>{t('Muddat', 'Срок', 'Length')}</span><Stepper value={n} onChange={(v) => set({ n: String(v) })} max={21} text={kind === 'stay' ? nights(lang, n) : days(lang, n)} label={t('Muddat', 'Срок', 'Length')} /></div>}
          <div className={`field ${extra}`}><span>{t('Mehmonlar', 'Гости', 'Guests')}</span><Stepper value={p} onChange={(v) => set({ p: String(v) })} text={people(lang, p)} label={t('Mehmonlar', 'Гости', 'Guests')} /></div>
        </form>
        {SUBS[kind].length > 1 && <div className="mt-3 md:mt-6"><Chips label={t('Turi', 'Тип', 'Type')} value={sub} onChange={(v) => set({ sub: v })} options={[['', t('Hammasi', 'Все', 'All')], ...SUBS[kind].map((s): [string, string, IconName?] => [s, tx(SUB[s]), SUB_ICON[s]])]} /></div>}
        <h2 className="mt-3 mb-3 font-sans md:mt-6 md:mb-5 text-base! text-mute" aria-live="polite">{results(lang, found.length)}</h2>
        <CompareBar kind={kind} />
        {found.length ? <Grid items={found} query={query} /> : ready && <Empty><p>{t('Bu shartlarga mos taklif yo‘q. Filtrlarni kamaytirib ko‘ring.', 'Под эти условия ничего не подошло. Уберите часть фильтров.', 'Nothing fits these filters. Try removing a few.')}</p><button type="button" className="btn btn-pine btn-sm" onClick={() => set({ city: '', sub: '', q: '', max: '', speak: '', has: '', date: '' })}>{t('Filtrlarni tozalash', 'Сбросить фильтры', 'Clear filters')}</button></Empty>}
      </div>
    </>
  );
}

const SUB_ICON: Partial<Record<Sub, IconName>> = {
  train: 'train', flight: 'flight', bus: 'bus', taxi: 'car', transfer: 'car', rental: 'car', hotel: 'bed', hostel: 'people', guesthouse: 'home', family: 'heart',
  culture: 'mosque', eco: 'mountains', food: 'food', adventure: 'camel', workshop: 'craft',
};

export function Transport() {
  const { t, tx, lang, listings, addToTrip, price } = useStore();
  const city = useCityName();
  const [q, set, awake] = useQuery();
  const from = (q.get('from') ?? 'tashkent') as CityId, to = (q.get('to') ?? 'samarkand') as CityId, mode = q.get('sub') ?? '', sort = q.get('sort') ?? 'price';
  const p = num(q.get('p'), 2, 20), date = q.get('date') ?? '';
  const [offers, setOffers] = useState<Offer[]>([]);
  useEffect(() => { void searchTransport({ from, to, date: date || null, people: p }, listings).then(setOffers); }, [from, to, date, p, listings]);
  const rentals = listings.filter((l) => l.sub === 'rental');
  const sum = (l: Listing) => estimate(l.price, l.unit, 1, p);
  const shown = offers.filter((o) => !mode || o.listing.sub === mode).sort((a, b) => sort === 'time' ? (a.listing.hours ?? 99) - (b.listing.hours ?? 99) : (sum(a.listing) ?? 1e9) - (sum(b.listing) ?? 1e9));
  const row = (l: Listing, route: boolean) => {
    const total = sum(l), official = OFFICIAL[l.sub];
    return (
      <li key={l.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 rounded-2xl border border-line p-3.5 md:grid-cols-[1fr_auto_auto] md:gap-8 md:p-5">
        <div className="flex gap-3 max-md:col-span-2 md:gap-4"><span className="grid size-11 flex-none place-items-center rounded-xl bg-pine-soft text-pine md:size-12"><Icon name={SUB_ICON[l.sub]!} look="duo" className="size-8!" /></span>
          <div><h3>{tx(l.name)} {l.demo && <DemoTag />}</h3><p className="text-mute">{route ? `${city(from)} – ${city(to)}` : city(l.city)}{l.hours ? `, ${hours(lang, l.hours)}` : ''}</p><p className="mt-1 max-md:hidden">{tx(l.about)}</p>{official && <a className="link text-[0.95rem] max-md:hidden" href={official} target="_blank" rel="noopener">{t('Jadvalni rasmiy saytda ko‘rish', 'Расписание на официальном сайте', 'Timetable on the official site')}</a>}</div></div>
        <div className="md:text-right"><Price listing={l} />{total !== null && l.unit !== 'day' && p > 1 && <p className="text-mute max-md:text-[0.9rem]">{people(lang, p)}: {price(total)}</p>}{official && <a className="link block w-fit py-1 text-[0.9rem] md:hidden" href={official} target="_blank" rel="noopener">{t('Jadval', 'Расписание', 'Timetable')}</a>}</div>
        <button type="button" className="btn btn-pine btn-sm" onClick={() => addToTrip([{ listing_id: l.id, qty: 1, people: p, start_date: date || null }])}>{t('Qo‘shish', 'Добавить', 'Add')}</button>
      </li>
    );
  };
  return (
    <>
      <Head title={t('Transport', 'Транспорт', 'Transport')} lead={t('Poyezd, samolyot, avtobus, taksi va transferni bir joyda solishtiring.', 'Сравните поезд, самолёт, автобус, такси и трансфер в одном месте.', 'Compare train, plane, bus, taxi and transfer in one place.')} />
      <div className="wrap py-4 md:py-10">
        <form className="panel grid-cols-[1fr_auto_1fr]! gap-x-2! lg:grid-cols-[1fr_auto_1fr_1fr_auto]! lg:gap-x-4!" onSubmit={(e) => e.preventDefault()} role="search">
          <CitySelect label={t('Qayerdan', 'Откуда', 'From')} value={from} onChange={(v) => set({ from: v })} />
          <button type="button" className="btn btn-line px-2.5! bg-white" aria-label={t('Yo‘nalishni almashtirish', 'Поменять направление', 'Swap direction')} onClick={() => set({ from: to, to: from })}><Icon name="swap" /></button>
          <CitySelect label={t('Qayerga', 'Куда', 'To')} value={to} onChange={(v) => set({ to: v })} />
          <div className="col-span-3 grid grid-cols-2 items-end gap-3 lg:contents"><DateField label={t('Sana', 'Дата', 'Date')} value={date} onChange={(v) => set({ date: v })} />
          <div className="field"><span>{t('Yo‘lovchilar', 'Пассажиры', 'Passengers')}</span><Stepper value={p} onChange={(v) => set({ p: String(v) })} text={people(lang, p)} label={t('Yo‘lovchilar', 'Пассажиры', 'Passengers')} /></div></div>
        </form>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 max-sm:flex-col max-sm:items-stretch md:mt-6 md:gap-4">
          <Chips label={t('Transport turi', 'Вид транспорта', 'Mode')} value={mode} onChange={(v) => set({ sub: v })} options={[['', t('Hammasi', 'Все', 'All')], ...(['train', 'flight', 'bus', 'taxi', 'transfer'] as Sub[]).map((s): [string, string, IconName?] => [s, tx(SUB[s]), SUB_ICON[s]])]} />
          <Chips label={t('Tartib', 'Порядок', 'Sort by')} value={sort} onChange={(v) => set({ sort: v })} options={[['price', t('Arzon', 'Дешевле', 'Cheapest')], ['time', t('Tez', 'Быстрее', 'Fastest')]]} />
        </div>
        <div className="my-4 max-md:text-[0.9rem] max-md:leading-snug md:my-6"><Notice>{t('Jonli jadval va bo‘sh joylar hali ulanmagan. Narx va yo‘l vaqti taxminiy (2026-yil oktyabr), aniq chiptani so‘rovingizdan keyin tasdiqlaymiz.', 'Живое расписание и наличие мест пока не подключены. Цена и время в пути ориентировочные (октябрь 2026), точный билет подтверждаем после заявки.', 'Live timetables and seat availability are not connected yet. Fares and times are a guide (October 2026); the exact ticket is confirmed after your request.')}</Notice></div>
        <h2 className="mb-3 text-2xl! md:mb-5 md:text-3xl!" aria-live="polite">{city(from)} – {city(to)}</h2>
        {from === to ? <Empty><p>{t('Ikki xil shahar tanlang.', 'Выберите два разных города.', 'Choose two different cities.')}</p></Empty>
          : shown.length ? <ul className="grid gap-3 md:gap-4">{shown.map((o) => row(o.listing, true))}</ul>
          : awake && <Empty><p>{t('Bu yo‘nalishda to‘g‘ridan-to‘g‘ri variant yo‘q. Aqlli reja aralash yo‘lni topib beradi.', 'Прямого варианта здесь нет. Умный план подберёт путь с пересадкой.', 'There is no direct option here. The smart planner will find a route with a change.')}</p><A to={`/planner/?s=${[from, to].filter((x) => x !== 'tashkent').map((x) => `${x}-1`).join(',')}`} className="btn btn-pine btn-sm">{t('Rejada ko‘rish', 'Открыть в плане', 'Open in the planner')}</A></Empty>}
        <section className="mt-9 md:mt-14"><h2 className="mb-4">{t('Avtomobil ijarasi', 'Аренда автомобиля', 'Car rental')}</h2><ul className="grid gap-3 md:gap-4">{rentals.map((l) => row(l, false))}</ul></section>
      </div>
    </>
  );
}

export function ListingPage() {
  const { t, tx, lang, listings, ready, addToTrip, price, trip } = useStore();
  const city = useCityName();
  const [q, , awake] = useQuery();
  const l = listings.find((x) => x.id === q.get('id'));
  const share = useShare();
  const [date, setDate] = useState<string | null>(null);
  const [n, setN] = useState<number | null>(null);
  const [p, setP] = useState<number | null>(null);
  const [ask, setAsk] = useState(false);
  const [code, setCode] = useState('');
  const reviews = useData((api) => (l ? api.reviews(l.id) : Promise.resolve([])), [l?.id]);
  const [view, viewer] = useViewer((l?.photos ?? []).map((src, i) => ({ src, text: `${tx(l!.name)}, ${i + 1}` })));
  useEffect(() => { if (l) visited(l.id); }, [l?.id]);
  if (!l) return <div className="wrap py-20">{awake && ready ? <Empty><h1 className="text-4xl!">{t('Bu taklif endi yo‘q', 'Этого предложения больше нет', 'This offer is no longer here')}</h1><A to="/" className="btn btn-pine">{t('Bosh sahifa', 'На главную', 'Home')}</A></Empty> : <p role="status">{t('Yuklanmoqda…', 'Загрузка…', 'Loading…')}</p>}</div>;
  const when = date ?? q.get('date') ?? '', qty = n ?? (countable(l) ? num(q.get('n'), 1) : 1), ppl = p ?? num(q.get('p'), 2, 20);
  const total = estimate(l.price, l.unit, qty, ppl);
  const shut = isClosed(l, when || null, qty);
  const closed = awake ? l.closed.filter((d) => d >= today()).sort() : [];
  const start = () => { setAsk(true); requestAnimationFrame(() => document.getElementById('ask')!.scrollIntoView({ block: 'start' })); };
  const add = () => addToTrip([{ listing_id: l.id, qty, people: ppl, start_date: when || null }]);
  const back = { stay: '/hotels/', experience: '/tours/', guide: '/guides/', transport: '/transport/' }[l.kind];
  const more = listings.filter((x) => x.id !== l.id && x.city === l.city && x.kind !== 'transport').slice(0, 3);
  return (
    <div className="wrap pt-3 pb-24 md:py-12">
      <A to={back} className="link">{t('Ro‘yxatga qaytish', 'Назад к списку', 'Back to the list')}</A>
      <div className="mt-3 grid gap-6 md:mt-5 lg:grid-cols-[1.6fr_1fr] lg:items-start lg:gap-12">
        <div>
          {l.photos.length > 1
            ? <ul className="scroll-x snap-x snap-mandatory gap-2" tabIndex={0} aria-label={t('Suratlar', 'Фотографии', 'Photographs')}>{l.photos.map((src, i) => <li key={src} className="aspect-[3/2] w-[92%] flex-none snap-start overflow-hidden rounded-2xl"><button type="button" className="block size-full" onClick={() => view(i)}><img src={src} alt={`${tx(l.name)}, ${i + 1}/${l.photos.length}`} loading={i ? 'lazy' : 'eager'} decoding="async" className="size-full object-cover" /></button></li>)}</ul>
            : <div className="aspect-[3/2] overflow-hidden rounded-2xl"><ListingPicture listing={l} eager sizes="(max-width: 64rem) 92vw, 46rem" /></div>}
          {viewer}
          {!l.photos.length && l.photo && l.kind !== 'guide' && <p className="mt-2 text-[0.9rem] text-mute">{t('Suratda shahar ko‘rinishi, xizmatning o‘zi emas.', 'На фото вид города, а не сам объект.', 'The photo shows the city, not the listing itself.')}</p>}
          <div className="mt-3 flex items-start justify-between gap-4 md:mt-6"><h1 className="text-[clamp(1.9rem,5vw,3.5rem)]!">{tx(l.name)}</h1><div className="flex flex-none items-center gap-2"><button type="button" className="btn btn-line btn-sm" onClick={() => void share(`/listing/?id=${l.id}`, tx(l.name))}><Icon name="share" />{t('Ulashish', 'Поделиться', 'Share')}</button><FavButton id={`listing:${l.id}`} label={tx(l.name)} className="border border-line" /></div></div>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-mute"><span>{tx(SUB[l.sub])}, {city(l.city)}</span>{l.hours && <span>{hours(lang, l.hours)}</span>}<Rating listing={l} />{l.demo && <DemoTag />}</p>
          <p className="mt-3 max-w-[60ch] md:mt-5 md:text-lg">{tx(l.about)}</p>
          {l.languages.length > 0 && <p className="mt-3"><strong>{t('Tillar', 'Языки', 'Languages')}:</strong> {l.languages.map((x) => SPOKEN[x]?.[lang] ?? x).join(', ')}</p>}
          {l.amenities.length > 0 && <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3 md:mt-6" aria-label={t('Qulayliklar', 'Удобства', 'Amenities')}>{l.amenities.map((a) => <li key={a} className="flex items-center gap-2.5"><Icon name={a} look="duo" className="size-7! text-pine" />{tx(AMENITY[a])}</li>)}</ul>}
          {l.cancel && <p className="mt-4 flex items-center gap-2.5 font-medium text-pine"><Icon name="shield" look="duo" className="size-7!" />{tx(CANCEL_TEXT[l.cancel])}</p>}
          {closed.length > 0 && <p className="mt-3 text-mute">{t('Band kunlar', 'Занятые дни', 'Days taken')}: {closed.slice(0, 8).map((d) => dayMonth(lang, new Date(`${d}T12:00`))).join(', ')}{closed.length > 8 && '…'}</p>}
        </div>
        <aside id="ask" className="scroll-mt-20 grid grid-cols-2 gap-x-3 gap-y-4 rounded-2xl border border-line bg-sand-soft p-4 *:col-span-2 lg:sticky lg:top-24 lg:row-span-2 lg:gap-y-5 lg:p-6 [&>.half]:col-span-1 lg:[&>.half]:col-span-2">
          <Price listing={l} big />
          <DateField className="max-lg:col-span-2" label={t('Sana', 'Дата', 'Date')} value={when} onChange={setDate} />
          {countable(l) && <div className="half field"><span>{t('Muddat', 'Срок', 'Length')}</span><Stepper value={qty} onChange={setN} max={21} text={l.unit === 'night' ? nights(lang, qty) : days(lang, qty)} label={tx(UNIT[l.unit])} /></div>}
          <div className={`${countable(l) ? 'half ' : ''}field`}><span>{t('Mehmonlar', 'Гости', 'Guests')}</span><Stepper value={ppl} onChange={setP} text={people(lang, ppl)} label={t('Mehmonlar', 'Гости', 'Guests')} /></div>
          {total !== null && <p className="flex items-baseline justify-between border-t border-line pt-4"><span>{t('Taxminiy jami', 'Примерно всего', 'Estimated total')}</span><strong className="font-display text-3xl font-semibold tracking-tight">{price(total)}</strong></p>}
          {shut && <Notice bad>{t('Tanlangan kunlardan biri band. Boshqa sana tanlang.', 'Один из выбранных дней занят. Выберите другую дату.', 'One of the chosen days is taken. Pick another date.')}</Notice>}
          {code ? <Sent code={code} /> : ask ? <RequestForm items={[{ listing_id: l.id, qty, people: ppl, start_date: when || null }]} done={setCode} />
            : <><button type="button" className="btn btn-pine max-md:hidden" disabled={shut} onClick={start}>{t('Hoziroq so‘rash', 'Запросить сейчас', 'Request now')}</button><button type="button" className="btn btn-line bg-white" disabled={shut} onClick={add}><Icon name="bag" />{t('Safarimga qo‘shish', 'Добавить в поездку', 'Add to my trip')}</button></>}
          {trip.length > 0 && <A to="/trip/" className="btn btn-line">{t('Safarimni ochish', 'Открыть поездку', 'Open my trip')} ({trip.length})</A>}
          <p className="text-[0.95rem] text-mute">{t('Bu bron so‘rovi. Bo‘sh joy va narx tasdiqlangach kuchga kiradi, hozir pul olinmaydi.', 'Это заявка. Бронь действует только после подтверждения мест и цены, сейчас ничего не списывается.', 'This is a request. A booking only counts once space and price are confirmed, and nothing is charged now.')}</p>
        </aside>
        <section className="lg:-mt-2"><h2 className="text-3xl!">{t('Sharhlar', 'Отзывы', 'Reviews')}</h2>
            {reviews.data?.length ? <ul className="mt-4 grid gap-4">{reviews.data.map((r) => <li key={r.id} className="border-t border-line pt-4"><p className="flex items-center gap-1.5 font-semibold"><Icon name="star" look="fill" className="size-5! text-gold" />{r.rating} {r.author}</p>{r.text && <p className="mt-1">{r.text}</p>}</li>)}</ul>
              : <p className="mt-3 text-mute">{t('Hali sharh yo‘q. Sharhni faqat bronini yakunlagan mehmon yoza oladi.', 'Отзывов пока нет. Их могут оставить только гости с завершённой бронью.', 'No reviews yet. Only guests with a completed booking can write one.')}</p>}
          </section>
      </div>
      {more.length > 0 && <section className="mt-10 md:mt-16"><h2 className="mb-4 md:mb-6">{t('Shu shaharda yana', 'Ещё в этом городе', 'More in this city')}</h2><Grid items={more} /></section>}
      {!ask && <ThumbBar>{total === null ? <Price listing={l} /> : <span className="leading-tight"><span className="block text-[0.85rem] text-mute">{t('Taxminiy jami', 'Примерно всего', 'Estimated total')}</span><strong className="font-display text-xl font-semibold tracking-tight">{price(total)}</strong></span>}<button type="button" className="btn btn-pine" disabled={shut} onClick={start}>{t('Hoziroq so‘rash', 'Запросить', 'Request now')}</button></ThumbBar>}
    </div>
  );
}
