import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Grid } from '../components/ListingCard.tsx';
import { RouteMap } from '../components/RouteMap.tsx';
import { A, Chips, CityPicture, CitySelect, Icon, Picture, Stepper, today, type IconName } from '../components/ui.tsx';
import { CITIES } from '../content/cities.ts';
import { HIDDEN } from '../content/hidden.ts';
import { INTEREST } from '../content/labels.ts';
import { TOURS } from '../content/tours.ts';
import { days, nights, people } from '../lib/i18n.ts';
import { buildPlan } from '../lib/plan.ts';
import { useStore } from '../lib/store.tsx';
import { INTERESTS, suggest, type Interest } from '../lib/suggest.ts';

type Tab = 'planner' | 'hotels' | 'transport' | 'tours' | 'guides';

function Search() {
  const { t, lang, to } = useStore();
  const go = useNavigate();
  const [tab, setTab] = useState<Tab>('hotels');
  const [city, setCity] = useState('samarkand');
  const [from, setFrom] = useState('tashkent');
  const [date, setDate] = useState('');
  const [n, setN] = useState(2);
  const [p, setP] = useState(2);
  const tabs: [Tab, IconName, string][] = [['hotels', 'bed', t('Turar joy', 'Жильё', 'Stays')], ['transport', 'train', t('Transport', 'Транспорт', 'Transport')], ['tours', 'spark', t('Turlar', 'Туры', 'Tours')], ['guides', 'guide', t('Gidlar', 'Гиды', 'Guides')], ['planner', 'route', t('Aqlli reja', 'Умный план', 'Smart plan')]];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams(tab === 'planner' ? { days: String(n), p: String(p), start: date } : tab === 'transport' ? { from, to: city, date, p: String(p) } : { city, date, n: String(n), p: String(p) });
    void go(to(`/${tab}/?${q}`));
  };
  return (
    <form onSubmit={submit} className="rounded-xl bg-white text-ink shadow-[0_18px_50px_-12px_rgb(11_51_39/0.35)]">
      <div className="scroll-x border-b border-line px-2" role="group" aria-label={t('Nima qidiramiz', 'Что ищем', 'What to search')}>
        {tabs.map(([id, icon, name]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setN(id === 'planner' ? 7 : 2); }} className="flex min-h-14 flex-none items-center gap-2 border-b-3 border-transparent px-3.5 text-mute aria-pressed:border-gold aria-pressed:font-semibold aria-pressed:text-pine"><Icon name={icon} />{name}</button>)}
      </div>
      <div className="grid items-end gap-4 p-5 sm:grid-cols-2 lg:flex lg:flex-wrap *:lg:flex-1">
        {tab === 'transport' && <CitySelect label={t('Qayerdan', 'Откуда', 'From')} value={from} onChange={setFrom} />}
        {tab !== 'planner' && <CitySelect label={tab === 'transport' ? t('Qayerga', 'Куда', 'To') : t('Shahar', 'Город', 'City')} value={city} onChange={setCity} />}
        <label className="field">{t('Sana', 'Дата', 'Date')}<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        {(tab === 'hotels' || tab === 'planner') && <div className="field"><span>{t('Muddat', 'Срок', 'Length')}</span><Stepper value={n} onChange={setN} min={tab === 'planner' ? 2 : 1} max={21} text={tab === 'planner' ? days(lang, n) : nights(lang, n)} label={t('Muddat', 'Срок', 'Length')} /></div>}
        <div className="field"><span>{t('Mehmonlar', 'Гости', 'Guests')}</span><Stepper value={p} onChange={setP} text={people(lang, p)} label={t('Mehmonlar', 'Гости', 'Guests')} /></div>
        <button className="btn btn-gold"><Icon name={tab === 'planner' ? 'route' : 'search'} />{tab === 'planner' ? t('Reja tuzish', 'Составить план', 'Build my plan') : t('Qidirish', 'Найти', 'Search')}</button>
      </div>
    </form>
  );
}

function PlannerTeaser() {
  const { t, tx, lang, price } = useStore();
  const [wants, setWants] = useState<Interest[]>(['history', 'craft']);
  const [length, setLength] = useState(7);
  const s = useMemo(() => suggest({ days: length, interests: wants, level: 'mid', people: 2, guide: false, budget: null }), [wants, length]);
  return (
    <section className="bg-pine text-white">
      <div className="wrap grid gap-10 py-16 md:py-24 lg:grid-cols-[1fr_1.35fr] lg:items-center">
        <div className="grid gap-6">
          <h2>{t('Qiziqishingizni ayting, reja tayyor', 'Скажите, что любите, и план готов', 'Tell us what you love, get a plan')}</h2>
          <div className="[&_.chip]:border-white/40 [&_.chip]:bg-transparent [&_.chip[aria-pressed=true]]:border-gold [&_.chip[aria-pressed=true]]:bg-gold [&_.chip[aria-pressed=true]]:text-pine-deep">
            <Chips label={t('Qiziqishlar', 'Интересы', 'Interests')} options={INTERESTS.map((i) => [i, tx(INTEREST[i])])} value={wants} onChange={(i) => setWants((w) => (w.includes(i) ? w.filter((x) => x !== i) : [...w, i]))} />
          </div>
          <div className="[&_button]:text-ink"><Stepper value={length} onChange={setLength} min={3} max={14} text={days(lang, length)} label={t('Necha kun', 'Сколько дней', 'How many days')} /></div>
          <p className="text-lg text-white/85" aria-live="polite">{s.stops.map((x) => `${tx(CITIES.find((c) => c.id === x.city)!.name)} (${nights(lang, x.nights)})`).join(', ')}. {t('Ikki kishiga taxminan', 'На двоих примерно', 'For two, about')} <strong className="text-sand">{price(s.plan.costs.total)}</strong>.</p>
          <A to={`/planner/?days=${length}&i=${wants.join(',')}`} className="btn btn-gold justify-self-start"><Icon name="route" />{t('Kunma-kun rejani ochish', 'Открыть план по дням', 'See it day by day')}</A>
        </div>
        <RouteMap days={s.plan.days} chosen={s.stops.map((x) => x.city)} />
      </div>
    </section>
  );
}

export function Home() {
  const { t, tx, lang, listings, price } = useStore();
  const services: [string, IconName, 'station' | 'lyabiHauz' | 'spices' | 'registan', string, string][] = [
    ['/transport/', 'train', 'station', t('Transport', 'Транспорт', 'Transport'), t('Poyezd, samolyot, avtobus, taksi, transfer va avto ijara', 'Поезд, самолёт, автобус, такси, трансфер и аренда авто', 'Train, plane, bus, taxi, transfer and car rental')],
    ['/hotels/', 'bed', 'lyabiHauz', t('Turar joy', 'Проживание', 'Places to stay'), t('Mehmonxona, hostel, mehmon uyi va oilaviy uylar', 'Отели, хостелы, гостевые и семейные дома', 'Hotels, hostels, guesthouses and family homes')],
    ['/tours/', 'spark', 'spices', t('Turlar va tajribalar', 'Туры и впечатления', 'Tours and experiences'), t('Tarix, tabiat, taom, sarguzasht va ustaxonalar', 'История, природа, еда, приключения и мастерские', 'History, nature, food, adventure and workshops')],
    ['/guides/', 'guide', 'registan', t('Mahalliy gidlar', 'Местные гиды', 'Local guides'), t('Tili, narxi va sharhlari ochiq', 'Языки, цена и отзывы на виду', 'Languages, prices and reviews in the open')],
  ];
  const compare: [string, string, string][] = [
    [t('Qidiruv', 'Поиск', 'Searching'), t('Har xizmat uchun boshqa sayt', 'Отдельный сайт на каждую услугу', 'A different site for every service'), t('Hammasi bitta qidiruvda', 'Всё в одном поиске', 'One search for everything')],
    [t('Reja', 'План', 'Planning'), t('Jadvalni o‘zingiz tuzasiz', 'Расписание собираете сами', 'You build the schedule yourself'), t('Kunma-kun reja avtomatik tuziladi', 'План по дням составляется сам', 'A day-by-day plan is built for you')],
    [t('Byudjet', 'Бюджет', 'Budget'), t('Xarajat oxirida ma’lum bo‘ladi', 'Сумма видна только в конце', 'You find the total at the end'), t('Umumiy hisob boshidan ko‘rinadi', 'Общая сумма видна сразу', 'You see the total from the start')],
    [t('Mahalliy xizmatlar', 'Местные услуги', 'Local services'), t('Qishloq uylari va ustalarni topish qiyin', 'Сельские дома и мастеров найти трудно', 'Village homes and craftspeople are hard to find'), t('Hidden Uzbekistan bo‘limida bir joyda', 'Собраны в разделе «Скрытый Узбекистан»', 'Gathered in Hidden Uzbekistan')],
  ];
  const featured = listings.filter((l) => l.featured).slice(0, 6);
  return (
    <>
      <section className="overflow-hidden bg-pine-deep text-white">
        <div className="wrap grid gap-7 pt-5 pb-32 md:pt-16 lg:gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:pb-24">
          <div>
            <h1 className="max-w-[13ch]">{t('O‘zbekistonni kashf eting', 'Откройте Узбекистан', 'Discover Uzbekistan')}</h1>
            <p className="mt-3 font-display text-2xl text-gold md:text-3xl">{t('Butun safaringiz bitta platformada', 'Всё путешествие на одной платформе', 'Your Journey, One Platform')}</p>
            <p className="mt-5 max-w-[46ch] text-lg text-white/85">{t('Marshrut tuzing, transport va turar joyni solishtiring, gid va tajribalarni bitta so‘rovda bron qiling.', 'Составьте маршрут, сравните транспорт и жильё, забронируйте гида и впечатления одной заявкой.', 'Plan a route, compare transport and stays, and request guides and experiences in one booking.')}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <A to="/planner/" className="btn btn-gold"><Icon name="route" />{t('Safarni rejalash', 'Спланировать поездку', 'Plan my trip')}</A>
              <A to="/destinations/" className="btn btn-glass">{t('Yo‘nalishlarni ko‘rish', 'Смотреть направления', 'See destinations')}</A>
            </div>
          </div>
          <div className="grid grid-cols-[1fr_1.35fr_1fr] items-end max-lg:order-first gap-3 md:gap-5 lg:-mb-24">
            <div className="gate rise aspect-[2/2.8] sm:aspect-[2/3] lg:aspect-[2/4.6]" style={{ animationDelay: '0.12s' }}><Picture photo="kaltaMinor" eager sizes="20rem" className="object-[8%_50%]" /></div>
            <div className="gate rise aspect-[2/2.8] sm:aspect-[2/3] lg:aspect-[2/4.5]"><Picture photo="shahiZinda" eager sizes="(max-width: 64rem) 40vw, 36rem" className="object-[62%_50%]" /></div>
            <div className="gate rise aspect-[2/2.8] sm:aspect-[2/3] lg:aspect-[2/4.6]" style={{ animationDelay: '0.24s' }}><Picture photo="camels" eager sizes="24rem" /></div>
          </div>
        </div>
      </section>
      <div className="wrap relative z-10 -mt-22 lg:-mt-24"><Search /></div>

      <section className="wrap py-16 md:py-24">
        <h2 className="max-w-[20ch]">{t('Safarga kerak bo‘lgan hamma narsa', 'Всё, что нужно для поездки', 'Everything the trip needs')}</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(([to, icon, photo, name, text]) => (
            <li key={to} className="group relative flex min-h-84 flex-col justify-end overflow-hidden rounded-xl bg-pine-deep text-white">
              <div className="absolute inset-0"><Picture photo={photo} alt={false} className="transition-transform duration-500 group-hover:scale-105" /></div>
              <div className="relative bg-linear-to-t from-pine-deep via-pine-deep/85 to-transparent p-5 pt-20">
                <Icon name={icon} className="size-8! text-gold" />
                <h3 className="mt-2"><A to={to} className="after:absolute after:inset-0">{name}</A></h3>
                <p className="mt-1 text-white/90">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-sand-soft py-16 md:py-24">
        <div className="wrap flex flex-wrap items-end justify-between gap-4"><h2>{t('Yo‘nalishlar', 'Направления', 'Destinations')}</h2><A to="/destinations/" className="link">{t('Barcha yo‘nalishlar', 'Все направления', 'All destinations')}</A></div>
        <ul className="scroll-x mx-auto mt-8 snap-x gap-5! px-5 pb-2 xl:w-[78rem] xl:px-0" tabIndex={0} aria-label={t('Yo‘nalishlar', 'Направления', 'Destinations')}>
          {CITIES.filter((c) => c.id !== 'zaamin' && c.id !== 'muynak').map((c) => (
            <li key={c.id} className="group relative w-56 flex-none snap-start text-center md:w-64">
              <div className="gate aspect-[3/4] overflow-hidden"><CityPicture city={c.id} alt={false} className="transition-transform duration-500 group-hover:scale-105" /></div>
              <h3 className="mt-4"><A to={`/destinations/${c.id}/`} className="after:absolute after:inset-0">{tx(c.name)}</A></h3>
              <p className="mt-1 text-mute">{tx(c.tagline)}</p>
            </li>
          ))}
        </ul>
      </section>

      <PlannerTeaser />

      {featured.length > 0 && <section className="wrap py-16 md:py-24">
        <h2>{t('Tavsiya etamiz', 'Рекомендуем', 'Featured')}</h2>
        <div className="mt-8"><Grid items={featured} /></div>
      </section>}

      <section className="bg-sand-soft py-16 md:py-24">
        <div className="wrap">
          <h2>{t('Tayyor marshrutlar', 'Готовые маршруты', 'Ready-made routes')}</h2>
          <ul className="mt-8 grid gap-x-10 lg:grid-cols-2">
            {TOURS.map((r) => {
              const plan = buildPlan(r.stops.map(([city, n]) => ({ city, nights: n })), { people: 2, level: 'mid', guide: false });
              return (
                <li key={r.slug} className="relative grid grid-cols-[6.5rem_1fr] gap-5 border-t border-line py-5 md:grid-cols-[9rem_1fr]">
                  <div className="aspect-square overflow-hidden rounded-lg"><Picture photo={r.photo} alt={false} sizes="10rem" /></div>
                  <div><h3><A to={`/planner/?s=${r.stops.map(([c, n]) => `${c}-${n}`).join(',')}`} className="after:absolute after:inset-0 hover:text-pine">{tx(r.name)}</A></h3>
                    <p className="mt-1 text-mute">{tx(r.about)}</p>
                    <p className="mt-2 font-semibold">{days(lang, plan.days.length)}, {t('ikki kishiga', 'на двоих', 'for two')} ~{price(plan.costs.total)}</p></div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bg-pine-deep text-white">
        <div className="grid lg:grid-cols-2">
          <div className="min-h-72 lg:min-h-[34rem]"><Picture photo="qizilQala" sizes="(max-width: 64rem) 100vw, 50vw" /></div>
          <div className="self-center px-5 py-14 md:px-14">
            <h2>Hidden Uzbekistan</h2>
            <p className="mt-4 max-w-[46ch] text-lg text-white/85">{t('Kam odam biladigan qishloqlar, cho‘l qal’alari va tog‘lar. Bu safarlarda pul mahalliy oilalar va ustalarga qoladi.', 'Малоизвестные сёла, крепости пустыни и горы. В таких поездках деньги остаются местным семьям и мастерам.', 'Little-known villages, desert fortresses and mountains, where your money stays with local families and craftspeople.')}</p>
            <ul className="mt-6 grid gap-2">{HIDDEN.slice(0, 5).map((h) => <li key={h.id} className="flex gap-3"><Icon name="pin" className="mt-0.5 text-gold" /><span><strong className="font-semibold">{tx(h.name)}</strong>, {tx(h.region)}</span></li>)}</ul>
            <A to="/hidden/" className="btn btn-gold mt-8">{t('Yashirin joylarni ko‘rish', 'Смотреть скрытые места', 'See hidden places')}</A>
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <h2 className="max-w-[22ch]">{t('Nega bitta platforma qulay', 'Почему удобнее на одной платформе', 'Why one platform is easier')}</h2>
        <div className="mt-8">
          <table className="w-full text-left max-sm:text-[0.9rem]">
            <thead><tr className="border-b-2 border-pine"><td /><th scope="col" className="p-2 font-medium text-mute sm:p-3">{t('Alohida saytlar', 'Отдельные сайты', 'Separate sites')}</th><th scope="col" className="bg-pine-soft p-2 font-display sm:p-3 text-xl font-normal text-pine">SUSAMBIL</th></tr></thead>
            <tbody>{compare.map(([a, b, c]) => <tr key={a} className="border-b border-line"><th scope="row" className="py-4 pr-3 font-semibold">{a}</th><td className="p-2 text-mute sm:p-3">{b}</td><td className="bg-pine-soft p-2 font-medium sm:p-3">{c}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="bg-sand">
        <div className="wrap flex flex-wrap items-center justify-between gap-8 py-14 md:py-20">
          <p className="max-w-[24ch] font-display text-3xl leading-tight md:text-5xl">{t('SUSAMBIL: O‘zbekistonni kashf etish uchun hammasi bir joyda.', 'SUSAMBIL: всё, чтобы открыть Узбекистан, в одном месте.', 'SUSAMBIL: Everything you need to discover Uzbekistan, in one place.')}</p>
          <div className="flex flex-wrap gap-3"><A to="/planner/" className="btn btn-pine">{t('Reja tuzish', 'Составить план', 'Start planning')}</A><A to="/partners/" className="btn btn-line">{t('Hamkor bo‘lish', 'Стать партнёром', 'Become a partner')}</A></div>
        </div>
      </section>
    </>
  );
}
