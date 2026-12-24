import { useEffect, useState, type ReactNode } from 'react';
import { Calendar } from '../components/Calendar.tsx';
import { Popover } from '../components/Popover.tsx';
import { CompareBar, FavButton, Grid, ListingPicture, Price, Rating } from '../components/ListingCard.tsx';
import { useViewer } from '../components/Gallery.tsx';
import { A, Chips, DateField, DemoTag, Empty, Head, Icon, Notice, Stepper, ThumbBar, today, useCityName, type IconName } from '../components/ui.tsx';
import { RequestForm, Sent } from '../components/RequestForm.tsx';
import { AMENITY, CANCEL_TEXT, SPOKEN, SUB, UNIT } from '../content/labels.ts';
import { TRAINS, TRAIN_NAME, minutes } from '../content/trains.ts';
import { isClosed } from '../lib/dates.ts';
import { AMENITIES, SUBS, type Amenity, type Kind, type Listing, type Sub } from '../lib/data/types.ts';
import { dayMonth, hours, nights, days, people, results } from '../lib/i18n.ts';
import { OFFICIAL, searchTransport, type Offer } from '../lib/integrations.ts';
import { countable, estimate } from '../lib/price.ts';
import { visited } from '../lib/local.ts';
import { useShare } from '../lib/share.ts';
import { useData, useQuery, useStore } from '../lib/store.tsx';
import { CITIES, type CityId } from '../content/cities.ts';

const num = (v: string | null, fallback: number, max = 21) => Math.min(max, Math.max(1, Number(v) || fallback));

const Row = ({ label, children }: { label: string; children: ReactNode }) => <div className="flex items-center justify-between gap-4"><span>{label}</span>{children}</div>;
function CitySeg({ label, all, value, onChange, className = '' }: { label: string; all?: string; value: string; onChange: (v: string) => void; className?: string }) {
  const { tx } = useStore();
  return <label className={`seg-select ${className}`}><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value)}>{all && <option value="">{all}</option>}{CITIES.map((c) => <option key={c.id} value={c.id}>{tx(c.name)}</option>)}</select></label>;
}
function DateSeg({ value, onChange, className = '' }: { value: string; onChange: (v: string) => void; className?: string }) {
  const { t, lang } = useStore();
  const text = value ? dayMonth(lang, new Date(`${value}T12:00`)) : t('Istalgan kun', 'Любой день', 'Any day'), label = t('Sana', 'Дата', 'Date');
  return <div className={className}><Popover className="seg" label={`${label}: ${text}`} trigger={<><small>{label}</small><span className="truncate">{text}</span></>}>{(close) => <Calendar value={value} onChange={(v) => { onChange(v); close(); }} />}</Popover></div>;
}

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
  const active = [text, max, speak, has].filter(Boolean).length;
  const caps = kind === 'stay' ? [20, 40, 60] : kind === 'guide' ? [40, 45, 50] : [20, 30, 40];
  const party = [people(lang, p), kind === 'stay' ? nights(lang, n) : kind === 'guide' && days(lang, n)].filter(Boolean).join(', ');
  const steppers = <>
    <Row label={t('Mehmonlar', 'Гости', 'Guests')}><Stepper value={p} onChange={(v) => set({ p: String(v) })} text={people(lang, p)} label={t('Mehmonlar', 'Гости', 'Guests')} /></Row>
    {kind !== 'experience' && <Row label={t('Muddat', 'Срок', 'Length')}><Stepper value={n} onChange={(v) => set({ n: String(v) })} max={21} text={kind === 'stay' ? nights(lang, n) : days(lang, n)} label={t('Muddat', 'Срок', 'Length')} /></Row>}
  </>;
  const query = `${date && `&date=${date}`}&n=${n}&p=${p}`;
  return (
    <>
      <Head title={head[0]} lead={head[1]} side={
        <form className="bar xl:w-[42rem]" onSubmit={(e) => e.preventDefault()} role="search">
          <CitySeg className="flex-[1.15]" label={t('Shahar', 'Город', 'City')} all={t('Hammasi', 'Все', 'All')} value={city} onChange={(v) => set({ city: v })} />
          <DateSeg className="flex-1" value={date} onChange={(v) => set({ date: v })} />
          <div className="flex-1 max-sm:hidden"><Popover className="seg" label={`${t('Mehmonlar', 'Гости', 'Guests')}: ${party}`} trigger={<><small>{t('Mehmonlar', 'Гости', 'Guests')}</small><span className="truncate">{party}</span></>}>{() => <div className="grid w-64 gap-2">{steppers}</div>}</Popover></div>
          <div className="bar-end"><Popover label={`${t('Filtrlar', 'Фильтры', 'Filters')}${active ? `: ${active}` : ''}`} className="btn btn-pine h-full px-4!" trigger={<><Icon name="sliders" className="size-5!" /><span className="max-sm:hidden">{t('Filtrlar', 'Фильтры', 'Filters')}</span>{active > 0 && <span className="grid size-5 place-items-center rounded-full bg-white text-xs text-pine">{active}</span>}</>}>{(close) => (
            <div className="grid gap-5 sm:w-[22rem]">
              <div className="grid gap-2 sm:hidden">{steppers}</div>
              <label className="field">{t('Nomi bo‘yicha', 'По названию', 'By name')}<input type="search" value={text} onChange={(e) => set({ q: e.target.value })} placeholder={t('Nomi yoki tavsifi', 'Название или описание', 'Name or description')} /></label>
              <div className="field"><span>{t('Narx', 'Цена', 'Price')}</span><Chips wrap label={t('Narx', 'Цена', 'Price')} value={max} onChange={(v) => set({ max: v })} options={[['', t('Farqi yo‘q', 'Любая', 'Any')], ...caps.map((c): [string, string] => [String(c), t(`${price(c)} gacha`, `до ${price(c)}`, `up to ${price(c)}`)])]} /></div>
              {kind === 'guide' && <div className="field"><span>{t('Gid tili', 'Язык гида', 'Guide speaks')}</span><Chips wrap label={t('Gid tili', 'Язык гида', 'Guide speaks')} value={speak} onChange={(v) => set({ speak: v === speak ? '' : v })} options={[...new Set(all.flatMap((l) => l.languages))].map((x): [string, string] => [x, SPOKEN[x]?.[lang] ?? x])} /></div>}
              {kind === 'stay' && <div className="field"><span>{t('Qulaylik', 'Удобства', 'Amenity')}</span><Chips wrap label={t('Qulaylik', 'Удобства', 'Amenity')} value={has} onChange={(v) => set({ has: v === has ? '' : v })} options={AMENITIES.stay.map((a): [string, string] => [a, tx(AMENITY[a])])} /></div>}
              <div className="flex items-center justify-between gap-3 border-t border-line pt-4"><button type="button" className="min-h-11 text-mute hover:text-ink disabled:opacity-40" disabled={!active} onClick={() => set({ q: '', max: '', speak: '', has: '' })}>{t('Tozalash', 'Сбросить', 'Clear')}</button><button type="button" className="btn btn-pine" onClick={close}>{results(lang, found.length)}</button></div>
            </div>)}</Popover></div>
        </form>} />
      <div className="wrap pt-5 pb-12 md:pt-7 md:pb-20">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 md:mb-6">
          {SUBS[kind].length > 1 ? <Chips label={t('Turi', 'Тип', 'Type')} value={sub} onChange={(v) => set({ sub: v })} options={[['', t('Hammasi', 'Все', 'All')], ...SUBS[kind].map((s): [string, string] => [s, tx(SUB[s])])]} /> : null}
          <div className="flex items-center gap-4 text-[0.92rem] text-mute max-sm:w-full max-sm:justify-between sm:only:w-full sm:only:justify-between"><h2 className="font-sans text-[0.92rem]! font-normal! tracking-normal!" aria-live="polite">{results(lang, found.length)}</h2>
            <select aria-label={t('Tartib', 'Порядок', 'Sort by')} value={sort} onChange={(e) => set({ sort: e.target.value })} className="min-h-10 cursor-pointer text-[0.92rem] max-sm:min-h-11"><option value="">{t('Tavsiya etilgan', 'Рекомендуемые', 'Recommended')}</option><option value="low">{t('Avval arzon', 'Сначала дешевле', 'Lowest price')}</option><option value="high">{t('Avval qimmat', 'Сначала дороже', 'Highest price')}</option><option value="rating">{t('Bahosi baland', 'По оценке', 'Best rated')}</option></select></div>
        </div>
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
  const trains = TRAINS[`${from}-${to}`];
  const rentals = listings.filter((l) => l.sub === 'rental');
  const sum = (l: Listing) => estimate(l.price, l.unit, 1, p);
  const shown = offers.filter((o) => !mode || o.listing.sub === mode).sort((a, b) => sort === 'time' ? (a.listing.hours ?? 99) - (b.listing.hours ?? 99) : (sum(a.listing) ?? 1e9) - (sum(b.listing) ?? 1e9));
  const row = (l: Listing, route: boolean) => {
    const total = sum(l), official = OFFICIAL[l.sub];
    return (
      <li key={l.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 border-b border-line py-4 last:border-0 md:grid-cols-[1fr_auto_auto] md:gap-8 md:py-5">
        <div className="flex gap-3 max-md:col-span-2 md:gap-4"><span className="grid size-11 flex-none place-items-center rounded-full bg-sand-soft"><Icon name={SUB_ICON[l.sub]!} /></span>
          <div><h3>{tx(l.name)} {l.demo && <DemoTag />}</h3><p className="text-mute">{route ? `${city(from)} – ${city(to)}` : city(l.city)}{l.hours ? `, ${hours(lang, l.hours)}` : ''}</p><p className="mt-1 max-md:hidden">{tx(l.about)}</p>{official && <a className="link text-[0.95rem] max-md:hidden" href={official} target="_blank" rel="noopener">{t('Jadvalni rasmiy saytda ko‘rish', 'Расписание на официальном сайте', 'Timetable on the official site')}</a>}</div></div>
        <div className="md:text-right"><Price listing={l} />{total !== null && l.unit !== 'day' && p > 1 && <p className="text-mute max-md:text-[0.9rem]">{people(lang, p)}: {price(total)}</p>}{official && <a className="link block w-fit py-1 text-[0.9rem] md:hidden" href={official} target="_blank" rel="noopener">{t('Jadval', 'Расписание', 'Timetable')}</a>}</div>
        <button type="button" className="btn btn-line btn-sm" onClick={() => addToTrip([{ listing_id: l.id, qty: 1, people: p, start_date: date || null }])}>{t('Qo‘shish', 'Добавить', 'Add')}</button>
      </li>
    );
  };
  return (
    <>
      <Head title={t('Transport', 'Транспорт', 'Transport')} lead={t('Poyezd, samolyot, avtobus, taksi va transferni bir joyda solishtiring.', 'Сравните поезд, самолёт, автобус, такси и трансфер в одном месте.', 'Compare train, plane, bus, taxi and transfer in one place.')} side={
        <form className="bar max-sm:flex-wrap xl:w-[44rem]" onSubmit={(e) => e.preventDefault()} role="search">
          <CitySeg className="flex-1" label={t('Qayerdan', 'Откуда', 'From')} value={from} onChange={(v) => set({ from: v })} />
          <div className="bar-end grid place-items-center"><button type="button" className="relative grid size-9 place-items-center rounded-full border border-line bg-white transition-transform duration-300 before:absolute before:-inset-1 hover:rotate-180 hover:border-ink [&>.icon]:size-4.5!" aria-label={t('Yo‘nalishni almashtirish', 'Поменять направление', 'Swap direction')} onClick={() => set({ from: to, to: from })}><Icon name="swap" /></button></div>
          <CitySeg className="bar-end flex-1" label={t('Qayerga', 'Куда', 'To')} value={to} onChange={(v) => set({ to: v })} />
          <div className="flex flex-[2] max-sm:mt-1.5 max-sm:w-full max-sm:flex-none max-sm:border-t max-sm:border-line max-sm:pt-1.5 max-sm:before:hidden">
            <DateSeg className="flex-1" value={date} onChange={(v) => set({ date: v })} />
            <div className="flex-1 border-l border-line"><Popover className="seg" label={`${t('Yo‘lovchilar', 'Пассажиры', 'Passengers')}: ${people(lang, p)}`} trigger={<><small>{t('Yo‘lovchilar', 'Пассажиры', 'Passengers')}</small>{people(lang, p)}</>}>{() => <div className="sm:w-72"><Row label={t('Yo‘lovchilar', 'Пассажиры', 'Passengers')}><Stepper value={p} onChange={(v) => set({ p: String(v) })} text={people(lang, p)} label={t('Yo‘lovchilar', 'Пассажиры', 'Passengers')} /></Row></div>}</Popover></div>
          </div>
        </form>} />
      <div className="wrap pt-5 pb-12 md:pt-7 md:pb-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Chips label={t('Transport turi', 'Вид транспорта', 'Mode')} value={mode} onChange={(v) => set({ sub: v })} options={[['', t('Hammasi', 'Все', 'All')], ...(['train', 'flight', 'bus', 'taxi', 'transfer'] as Sub[]).map((s): [string, string] => [s, tx(SUB[s])])]} />
          <select aria-label={t('Tartib', 'Порядок', 'Sort by')} value={sort} onChange={(e) => set({ sort: e.target.value })} className="min-h-10 cursor-pointer text-[0.92rem] text-mute max-sm:min-h-11"><option value="price">{t('Avval arzon', 'Сначала дешевле', 'Cheapest first')}</option><option value="time">{t('Avval tez', 'Сначала быстрее', 'Fastest first')}</option></select>
        </div>
        <h2 className="mt-6 md:mt-9" aria-live="polite">{city(from)} – {city(to)}</h2>
        <p className="mt-1.5 mb-2 max-w-[80ch] text-[0.92rem] leading-snug text-mute">{t('Jonli jadval va bo‘sh joylar hali ulanmagan. Narx va yo‘l vaqti taxminiy (2026-yil oktyabr), aniq chiptani so‘rovingizdan keyin tasdiqlaymiz.', 'Живое расписание и наличие мест пока не подключены. Цена и время в пути ориентировочные (октябрь 2026), точный билет подтверждаем после заявки.', 'Live timetables and seat availability are not connected yet. Fares and times are a guide (October 2026); the exact ticket is confirmed after your request.')}</p>
        {from === to ? <Empty><p>{t('Ikki xil shahar tanlang.', 'Выберите два разных города.', 'Choose two different cities.')}</p></Empty>
          : shown.length ? <ul>{shown.map((o) => row(o.listing, true))}</ul>
          : awake && <Empty><p>{t('Bu yo‘nalishda to‘g‘ridan-to‘g‘ri variant yo‘q. Aqlli reja aralash yo‘lni topib beradi.', 'Прямого варианта здесь нет. Умный план подберёт путь с пересадкой.', 'There is no direct option here. The smart planner will find a route with a change.')}</p><A to={`/planner/?s=${[from, to].filter((x) => x !== 'tashkent').map((x) => `${x}-1`).join(',')}`} className="btn btn-pine btn-sm">{t('Rejada ko‘rish', 'Открыть в плане', 'Open in the planner')}</A></Empty>}
        {trains && (!mode || mode === 'train') && <section className="mt-8 md:mt-12"><h2>{t('Har kuni yuradigan poyezdlar', 'Поезда на каждый день', 'Trains that run every day')}</h2>
          <p className="mt-1.5 max-w-[80ch] text-[0.92rem] leading-snug text-mute">{(from === 'fergana' || to === 'fergana') && t('Marg‘ilon bekati. ', 'Станция Маргилан. ', 'Margilan station. ')}{t('2026-yil dekabrdagi jadval. Vaqt o‘zgarishi mumkin, chipta olishda tekshiring.', 'Расписание на декабрь 2026 года. Время может измениться, проверьте при покупке.', 'Timetable for December 2026. Times can change, so check when you buy.')}</p>
          <ul className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">{trains.map(([a, b, kind]) => { const m = minutes(a, b); return <li key={a} className="flex items-baseline justify-between gap-4 border-t border-line py-3"><span className="font-display text-lg tabular-nums">{a} – {b}{b < a && <span className="ml-1.5 font-sans text-[0.82rem] tracking-normal text-mute">{t('ertasiga', 'на след. день', 'next day')}</span>}</span><span className="text-right text-[0.88rem] leading-snug text-mute">{kind === 'night' ? t('Uzoq yo‘l poyezdi', 'Поезд дальнего следования', 'Long-distance train') : TRAIN_NAME[kind]}<br />{t(`${Math.floor(m / 60)} soat ${m % 60} daqiqa`, `${Math.floor(m / 60)} ч ${m % 60} мин`, `${Math.floor(m / 60)} h ${m % 60} min`)}</span></li>; })}</ul>
          <a className="link mt-3 inline-block py-1.5" href={OFFICIAL.train} target="_blank" rel="noopener">{t('Bo‘sh joyni rasmiy saytda ko‘rish', 'Свободные места на официальном сайте', 'See free seats on the official site')}</a></section>}
        <section className="mt-9 md:mt-14"><h2 className="mb-4">{t('Avtomobil ijarasi', 'Аренда автомобиля', 'Car rental')}</h2><ul>{rentals.map((l) => row(l, false))}</ul></section>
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
  if (!l) return <div className="wrap py-20">{awake && ready ? <Empty><h1 className="text-3xl!">{t('Bu taklif endi yo‘q', 'Этого предложения больше нет', 'This offer is no longer here')}</h1><A to="/" className="btn btn-pine">{t('Bosh sahifa', 'На главную', 'Home')}</A></Empty> : <p role="status">{t('Yuklanmoqda…', 'Загрузка…', 'Loading…')}</p>}</div>;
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
          {total !== null && <p className="flex items-baseline justify-between border-t border-line pt-4"><span>{t('Taxminiy jami', 'Примерно всего', 'Estimated total')}</span><strong className="font-display text-3xl font-medium tracking-tight">{price(total)}</strong></p>}
          {shut && <Notice bad>{t('Tanlangan kunlardan biri band. Boshqa sana tanlang.', 'Один из выбранных дней занят. Выберите другую дату.', 'One of the chosen days is taken. Pick another date.')}</Notice>}
          {code ? <Sent code={code} /> : ask ? <RequestForm items={[{ listing_id: l.id, qty, people: ppl, start_date: when || null }]} done={setCode} />
            : <><button type="button" className="btn btn-pine max-md:hidden" disabled={shut} onClick={start}>{t('Hoziroq so‘rash', 'Запросить сейчас', 'Request now')}</button><button type="button" className="btn btn-line bg-white" disabled={shut} onClick={add}><Icon name="bag" />{t('Safarimga qo‘shish', 'Добавить в поездку', 'Add to my trip')}</button></>}
          {trip.length > 0 && <A to="/trip/" className="btn btn-line">{t('Safarimni ochish', 'Открыть поездку', 'Open my trip')} ({trip.length})</A>}
          <p className="text-[0.95rem] text-mute">{t('Bu bron so‘rovi. Bo‘sh joy va narx tasdiqlangach kuchga kiradi, hozir pul olinmaydi.', 'Это заявка. Бронь действует только после подтверждения мест и цены, сейчас ничего не списывается.', 'This is a request. A booking only counts once space and price are confirmed, and nothing is charged now.')}</p>
        </aside>
        <section className="lg:-mt-2"><h2 className="text-2xl!">{t('Sharhlar', 'Отзывы', 'Reviews')}</h2>
            {reviews.data?.length ? <ul className="mt-4 grid gap-4">{reviews.data.map((r) => <li key={r.id} className="border-t border-line pt-4"><p className="flex items-center gap-1.5 font-medium"><Icon name="star" look="fill" className="size-5! text-gold" />{r.rating} {r.author}</p>{r.text && <p className="mt-1">{r.text}</p>}</li>)}</ul>
              : <p className="mt-3 text-mute">{t('Hali sharh yo‘q. Sharhni faqat bronini yakunlagan mehmon yoza oladi.', 'Отзывов пока нет. Их могут оставить только гости с завершённой бронью.', 'No reviews yet. Only guests with a completed booking can write one.')}</p>}
          </section>
      </div>
      {more.length > 0 && <section className="mt-10 md:mt-16"><h2 className="mb-4 md:mb-6">{t('Shu shaharda yana', 'Ещё в этом городе', 'More in this city')}</h2><Grid items={more} /></section>}
      {!ask && <ThumbBar>{total === null ? <Price listing={l} /> : <span className="leading-tight"><span className="block text-[0.85rem] text-mute">{t('Taxminiy jami', 'Примерно всего', 'Estimated total')}</span><strong className="font-display text-xl font-medium tracking-tight">{price(total)}</strong></span>}<button type="button" className="btn btn-pine" disabled={shut} onClick={start}>{t('Hoziroq so‘rash', 'Запросить', 'Request now')}</button></ThumbBar>}
    </div>
  );
}
