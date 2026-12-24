import { Moods } from '../components/Moods.tsx';
import { mapOf, walkOf } from '../content/maps.ts';
import { MonthStrip } from '../components/MonthStrip.tsx';
import { useState } from 'react';
import { FavButton, Grid } from '../components/ListingCard.tsx';
import { RouteMap } from '../components/RouteMap.tsx';
import { A, Chips, CityPicture, Head, Icon, Picture, useCityName } from '../components/ui.tsx';
import { CITIES, cityById, type CityId } from '../content/cities.ts';
import { HIDDEN, type HiddenPlace } from '../content/hidden.ts';
import { GALLERY, SIGHT_PHOTOS } from '../content/photos.ts';
import { TOURS } from '../content/tours.ts';
import { nights } from '../lib/i18n.ts';
import { useStore } from '../lib/store.tsx';
import { NotFound } from './Info.tsx';

export function Destinations() {
  const { t, tx, lang, listings } = useStore();
  const [text, setText] = useState('');
  const [at, setAt] = useState<CityId>('samarkand');
  const picked = cityById(at)!;
  const found = CITIES.filter((c) => [...Object.values(c.name), tx(c.tagline), ...c.sights.map((s) => tx(s.name))].join(' ').toLowerCase().includes(text.trim().toLowerCase()));
  return (
    <>
      <Head title={t('Yo‘nalishlar', 'Направления', 'Destinations')} lead={t('Ipak yo‘li shaharlari, cho‘l, tog‘lar va Orolbo‘yi.', 'Города Шёлкового пути, пустыня, горы и Приаралье.', 'Silk Road cities, desert, mountains and the Aral region.')} side={
        <label className="flex w-full xl:w-md items-center gap-3 rounded-xl border border-[#cfd7d5] bg-white px-4 focus-within:border-pine"><Icon name="search" /><span className="sr-only">{t('Shahar yoki joy', 'Город или место', 'City or sight')}</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Shahar yoki obida nomi', 'Город или памятник', 'City or sight')} className="min-h-12 w-full outline-none" /></label>} />
      <section className="mt-6 bg-sand-soft md:mt-8" aria-label={t('Xarita', 'Карта', 'Map')}>
        <div className="wrap grid gap-3 py-4 md:gap-10 md:py-10 lg:grid-cols-[1.7fr_1fr] lg:items-center">
          <RouteMap chosen={[at]} pick={setAt} />
          <div className="relative grid grid-cols-[6.5rem_1fr] items-center gap-4 overflow-hidden rounded-2xl bg-white text-ink lg:grid-cols-1 lg:gap-0" aria-live="polite">
            <div className="h-full min-h-28 lg:aspect-[3/2]"><CityPicture city={at} alt={false} sizes="(max-width: 64rem) 7rem, 26rem" /></div>
            <div className="py-3 pr-4 lg:p-5"><h2 className="text-xl! md:text-2xl!"><A to={`/destinations/${at}/`} className="after:absolute after:inset-0">{tx(picked.name)}</A></h2><p className="mt-1 max-md:text-[0.95rem] max-md:leading-snug">{tx(picked.tagline)}</p><p className="mt-1.5 text-[0.95rem] text-mute">{tx(picked.when)}</p></div>
          </div>
          <p className="text-[0.95rem] text-mute lg:col-span-2">{t('Xaritadagi nuqtani bosing.', 'Нажмите точку на карте.', 'Tap a point on the map.')}</p>
        </div>
      </section>
      <div className="wrap py-6 md:py-16">
        {!found.length && <p>{t('Bunday joy topilmadi. Boshqa nom yozib ko‘ring.', 'Ничего не нашлось. Попробуйте другое название.', 'Nothing matches. Try another name.')}</p>}
        <ul className="grid grid-cols-2 gap-x-3.5 gap-y-6 md:gap-x-6 md:gap-y-10 lg:grid-cols-3">
          {found.map((c) => (
            <li key={c.id} className="group relative">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl"><CityPicture city={c.id} alt={false} sizes="(max-width: 64rem) 46vw, 25rem" className="transition-transform duration-500 group-hover:scale-105" /></div>
              <FavButton id={`city:${c.id}`} label={tx(c.name)} className="absolute top-1.5 right-1.5 z-10 md:top-3 md:right-3" />
              <h2 className="mt-2 text-xl! md:mt-4 md:text-2xl!"><A to={`/destinations/${c.id}/`} className="after:absolute after:inset-0">{tx(c.name)}</A></h2>
              <p className="mt-0.5 max-md:text-[0.9rem] max-md:leading-snug md:mt-1">{tx(c.tagline)}</p>
              <p className="mt-2 text-mute max-md:hidden">{t('Tavsiya', 'Советуем', 'Allow')}: {nights(lang, c.nights)}. {t('Takliflar', 'Предложения', 'Offers')}: {listings.filter((l) => l.city === c.id || l.to === c.id).length}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 md:mt-14 md:text-lg">{t('Turistlar kam boradigan joylarni', 'Места, куда туристы доезжают редко, собраны в разделе', 'For places few visitors reach, open')} <A to="/hidden/" className="link">Hidden Uzbekistan</A> {t('bo‘limida ko‘ring.', '.', '.')}</p>
      </div>
      <Moods />
      <section className="wrap grid gap-4 py-10 md:py-20 lg:grid-cols-[1fr_2.2fr] lg:items-center lg:gap-12"><div><h2 className="text-2xl! md:text-3xl!">{t('Qachon borish', 'Когда ехать', 'When to go')}</h2><p className="mt-2">{t('Oyni tanlang: harorat, bayram va festivallarni ko‘rasiz.', 'Выберите месяц: температура, праздники и фестивали.', 'Pick a month for temperatures, holidays and festivals.')}</p></div><MonthStrip /></section>
    </>
  );
}

export function CityPage({ id }: { id: string }) {
  const { t, tx, lang, listings } = useStore();
  const c = cityById(id);
  if (!c) return <NotFound />;
  const name = tx(c.name);
  const here = (kind: string) => listings.filter((l) => l.kind === kind && l.city === c.id);
  const offers = [...here('stay').slice(0, 2), ...here('experience').slice(0, 2), ...here('guide').slice(0, 2)].slice(0, 6);
  const photos = GALLERY[c.id as CityId] ?? [];
  return (
    <>
      <div className="relative isolate flex min-h-[74svh] flex-col justify-end overflow-hidden text-white md:min-h-[82svh]">
        <div className="settle absolute inset-0 -z-10"><CityPicture city={c.id} eager sizes="(max-width: 48rem) 160vw, 100vw" /></div>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#0a141c] via-[#0a141c]/45 to-[#0a141c]/10" />
        <div className="wrap rise py-6 md:py-14">
          <A to="/destinations/" className="link">{t('Barcha yo‘nalishlar', 'Все направления', 'All destinations')}</A>
          <h1 className="mt-3 text-[clamp(2.8rem,9vw,7rem)]!">{name}</h1>
          <p className="mt-2 text-xl font-medium md:text-2xl">{tx(c.tagline)}</p>
          <p className="mt-3 max-w-[58ch] md:text-lg">{tx(c.intro)}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5 md:mt-7"><A to={`/planner/?s=${c.id}-${c.nights}`} className="btn btn-white"><Icon name="route" />{t('Rejaga qo‘shish', 'Добавить в план', 'Add to a plan')}</A><A to={`/hotels/?city=${c.id}`} className="btn btn-glass">{t('Turar joy topish', 'Найти жильё', 'Find a stay')}</A><FavButton id={`city:${c.id}`} label={name} /></div>
        </div>
      </div>
      <div className="wrap grid gap-9 py-8 md:gap-14 md:py-16">
        <section>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2"><h2>{t('Nimani ko‘rish kerak', 'Что посмотреть', 'What to see')}</h2>{walkOf(c.id) && <a href={walkOf(c.id)!} target="_blank" rel="noopener" className="btn btn-line btn-sm"><Icon name="route" />{t('Piyoda yo‘lni xaritada ochish', 'Пеший маршрут на карте', 'Walk them all on the map')}</a>}</div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 md:gap-6">{c.sights.map((s, i) => { const p = SIGHT_PHOTOS[c.id][i]; return <li key={i} className={`border-t border-line pt-4 ${p ? 'grid grid-cols-[1fr_5rem] gap-4 md:grid-cols-[1fr_11rem]' : ''}`}><div><h3>{tx(s.name)}</h3><p className="mt-1.5">{tx(s.note)}</p>{mapOf(c.id, i) && <a href={mapOf(c.id, i)!} target="_blank" rel="noopener" aria-label={`${t('Xaritada', 'На карте', 'On the map')}: ${tx(s.name)}`} className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-medium text-pine hover:underline"><Icon name="pin" />{t('Xaritada', 'На карте', 'On the map')}</a>}</div>{p && <div className="aspect-square overflow-hidden rounded-xl"><Picture photo={p} sizes="12rem" /></div>}</li>; })}</ul>
        </section>
        {photos.length > 0 && <ul tabIndex={0} aria-label={t('Suratlar', 'Фотографии', 'Photographs')} className={`max-sm:scroll-x max-sm:-mx-4 max-sm:px-4 sm:grid sm:gap-4 ${photos.length > 1 ? 'sm:grid-cols-2' : ''} ${photos.length > 2 ? 'lg:grid-cols-3' : ''}`}>{photos.map((p) => <li key={p.file} className="aspect-[3/2] max-h-[28rem] w-full flex-none overflow-hidden rounded-2xl"><Picture photo={p} sizes={photos.length > 1 ? undefined : '78rem'} /></li>)}</ul>}
        <section className="grid gap-5 rounded-2xl bg-sand-soft p-5 md:grid-cols-3 md:gap-8 md:p-10">
          <div><Icon name="calendar" look="duo" className="mb-2 size-9! text-pine" /><h3>{t('Qachon borish', 'Когда ехать', 'When to go')}</h3><p className="mt-2">{tx(c.when)}</p><A to="/when/" className="link mt-1 inline-block py-1.5">{t('Oylar bo‘yicha', 'По месяцам', 'Month by month')}</A></div>
          <div><Icon name="food" look="duo" className="mb-2 size-9! text-pine" /><h3>{t('Nima yeyish', 'Что попробовать', 'What to eat')}</h3><p className="mt-2">{tx(c.food)}</p><A to="/food/" className="link mt-1 inline-block py-1.5">{t('Barcha taomlar', 'Вся кухня', 'All dishes')}</A></div>
          <div><Icon name="clock" look="duo" className="mb-2 size-9! text-pine" /><h3>{t('Qancha vaqt', 'Сколько времени', 'How long')}</h3><p className="mt-2">{t('Shoshmasdan ko‘rish uchun', 'Чтобы посмотреть не спеша', 'To see it without rushing')}: {nights(lang, c.nights)}.</p></div>
        </section>
        {offers.length > 0 && <section><h2 className="mb-6">{t('Shu yerdagi takliflar', 'Предложения здесь', 'Offers here')}</h2><Grid items={offers} /></section>}
        <section><h2>{t('Shu joydan o‘tadigan marshrutlar', 'Маршруты через это место', 'Routes that stop here')}</h2><ul className="mt-5 flex flex-wrap gap-3">{TOURS.filter((r) => r.stops.some(([x]) => x === c.id)).map((r) => <li key={r.slug}><A className="btn btn-line" to={`/routes/${r.slug}/`}>{tx(r.name)}</A></li>)}<li><A className="btn btn-pine" to="/planner/">{t('O‘z marshrutim', 'Свой маршрут', 'My own route')}</A></li></ul></section>
      </div>
    </>
  );
}

export function Hidden() {
  const { t, tx } = useStore();
  const city = useCityName();
  const [type, setType] = useState<HiddenPlace['type'] | 'all'>('all');
  return (
    <>
      <Head title="Hidden Uzbekistan" lead={t('Ommaviy marshrutlardan chetdagi qishloqlar, tabiat va meros. Har bir safar mahalliy ustalar, oilalar va gidlarga daromad keltiradi.', 'Сёла, природа и наследие в стороне от массовых маршрутов. Каждая поездка даёт доход местным мастерам, семьям и гидам.', 'Villages, nature and heritage away from the busy routes. Every trip brings income to local craftspeople, families and guides.')} />
      <div className="wrap py-5 md:py-14">
        <Chips label={t('Turi', 'Тип', 'Type')} value={type} onChange={setType} options={[['all', t('Hammasi', 'Все', 'All')], ['nature', t('Tabiat', 'Природа', 'Nature'), 'mountains'], ['village', t('Qishloqlar', 'Сёла', 'Villages'), 'home'], ['heritage', t('Meros', 'Наследие', 'Heritage'), 'mosque']]} />
        <ul className="mt-5 grid gap-6 md:mt-8 md:gap-12">
          {HIDDEN.filter((h) => type === 'all' || h.type === type).map((h, i) => (
            <li key={h.id} className="grid grid-cols-[6rem_1fr] items-start gap-4 border-b border-line pb-6 md:grid-cols-2 md:items-center md:gap-12 md:border-0 md:pb-0">
              <div className={`aspect-[3/4] overflow-hidden rounded-2xl md:aspect-[3/2] ${i % 2 ? 'md:order-2' : ''}`}><Picture photo={h.photo} sizes="(max-width: 48rem) 92vw, 38rem" /></div>
              <div>
                <h2>{tx(h.name)}</h2><p className="mt-1 text-mute">{tx(h.region)}</p>
                <p className="mt-2 max-w-[52ch] md:mt-4 md:text-lg">{tx(h.text)}</p>
                <p className="mt-2 max-w-[52ch] max-md:text-[0.95rem]"><strong>{t('Qanday borish', 'Как добраться', 'Getting there')}:</strong> {tx(h.tip)}</p>
                <div className="mt-3 flex flex-wrap gap-3 md:mt-5"><A className="btn btn-pine btn-sm" to={`/planner/?s=${h.near}-${cityById(h.near)!.nights}`}>{t('Reja', 'План', 'Plan')}: {city(h.near)}</A><A className="btn btn-line btn-sm max-md:hidden" to={`/destinations/${h.near}/`}>{t('Yaqin yo‘nalishni ko‘rish', 'Ближайшее направление', 'See the nearest stop')}</A></div>
              </div>
            </li>
          ))}
        </ul>
        <section className="mt-10 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-sand-soft p-6 md:p-10"><p className="max-w-[36ch] font-display text-2xl md:text-3xl">{t('Qishlog‘ingizda mehmon uyi yoki ustaxonangiz bormi?', 'У вас гостевой дом или мастерская в селе?', 'Do you run a guesthouse or workshop in a village?')}</p><A to="/partners/" className="btn btn-pine">{t('Platformaga qo‘shilish', 'Присоединиться', 'Join the platform')}</A></section>
      </div>
    </>
  );
}
