import { useMemo, useState } from 'react';
import { ListingPicture } from '../../components/ListingCard.tsx';
import { A, DemoTag, Icon, Picture, useCityName, type IconName } from '../../components/ui.tsx';
import { cityById, type CityId } from '../../content/cities.ts';
import { HIDDEN } from '../../content/hidden.ts';
import { SUB, UNIT } from '../../content/labels.ts';
import type { PhotoKey } from '../../content/photos.ts';
import { days, nights, people, type L } from '../../lib/i18n.ts';
import { useCount, useRise } from '../../lib/motion.ts';
import { useStore } from '../../lib/store.tsx';
import { INTERESTS, suggest, type Interest } from '../../lib/suggest.ts';

const CITY_PHOTOS: [CityId, PhotoKey][] = [['samarkand', 'registan'], ['bukhara', 'lyabiHauz'], ['khiva', 'khivaDusk'], ['tashkent', 'hazratiImam'], ['nurata', 'camels']];
export function Cities() {
  const { t, tx, lang } = useStore();
  const rise = useRise<HTMLElement>();
  return (
    <section ref={rise} className="cities wrap">
      <div className="home-head" data-rise><h2>{t('Qayerdan boshlaymiz', 'С чего начнём', 'Where shall we start')}</h2><A to="/destinations/" className="link">{t('Hammasi', 'Все', 'See all')}</A></div>
      <ul>{CITY_PHOTOS.map(([id, photo], i) => {
        const c = cityById(id)!;
        return <li key={id} data-rise style={{ transitionDelay: `${(i % 3) * 0.09}s` }}><Picture photo={photo} alt={false} sizes={i ? '(max-width: 48rem) 46vw, 20rem' : '(max-width: 48rem) 92vw, 40rem'} /><h3><A to={`/destinations/${id}/`}>{tx(c.name)}</A></h3><p>{nights(lang, c.nights)}</p></li>;
      })}</ul>
    </section>
  );
}

/** The interests as they read inside the sentence; Uzbek needs the object ending on the second one. */
const LIKE: Record<Interest, [L, L]> = {
  history: [{ uz: 'Tarix', ru: 'историю', en: 'history' }, { uz: 'tarixni', ru: 'историю', en: 'history' }],
  food: [{ uz: 'Taomlar', ru: 'еду', en: 'food' }, { uz: 'taomlarni', ru: 'еду', en: 'food' }],
  craft: [{ uz: 'Hunarmandchilik', ru: 'ремёсла', en: 'crafts' }, { uz: 'hunarmandchilikni', ru: 'ремёсла', en: 'crafts' }],
  nature: [{ uz: 'Tabiat', ru: 'природу', en: 'nature' }, { uz: 'tabiatni', ru: 'природу', en: 'nature' }],
  adventure: [{ uz: 'Sarguzasht', ru: 'приключения', en: 'adventure' }, { uz: 'sarguzashtni', ru: 'приключения', en: 'adventure' }],
};

/** A word of the sentence that opens the phone's own list of choices. */
function Word({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return <span className="word"><span key={value} aria-hidden="true">{options.find(([v]) => v === value)![1]}</span><select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></span>;
}

/** The wish is one sentence. Change a word and the price and the route answer at once. */
export function Wish() {
  const { t, tx, lang, price } = useStore();
  const [length, setLength] = useState(7);
  const [first, setFirst] = useState<Interest>('history');
  const [second, setSecond] = useState<Interest>('craft');
  const [ppl, setPpl] = useState(2);
  const s = useMemo(() => suggest({ days: length, interests: [first, second], level: 'mid', people: ppl, guide: false, budget: null }), [length, first, second, ppl]);
  const sum = useCount(s.plan.costs.total), rise = useRise<HTMLElement>();
  const likes = (at: 0 | 1, not: Interest): [string, string][] => INTERESTS.filter((i) => i !== not).map((i) => [i, tx(LIKE[i][at])]);
  const range = (from: number, to: number, text: (n: number) => string): [string, string][] => Array.from({ length: to - from + 1 }, (_, i) => [String(from + i), text(from + i)]);
  const d = <Word label={t('Necha kun', 'Сколько дней', 'How many days')} value={String(length)} options={range(3, 14, (n) => days(lang, n))} onChange={(v) => setLength(+v)} />;
  const a = <Word label={t('Birinchi qiziqish', 'Первый интерес', 'First interest')} value={first} options={likes(0, second)} onChange={(v) => setFirst(v as Interest)} />;
  const b = <Word label={t('Ikkinchi qiziqish', 'Второй интерес', 'Second interest')} value={second} options={likes(1, first)} onChange={(v) => setSecond(v as Interest)} />;
  const n = <Word label={t('Necha kishi', 'Сколько человек', 'How many people')} value={String(ppl)} options={range(1, 6, (x) => people(lang, x))} onChange={(v) => setPpl(+v)} />;
  const key = s.stops.map((x) => `${x.city}${x.nights}`).join();
  return (
    <section ref={rise} className="wish wrap">
      <h2 className="sr-only">{t('Rejani bir gapda tuzing', 'План одной фразой', 'Your plan in one sentence')}</h2>
      <p className="wish-say" data-rise>{lang === 'uz' ? <>Menda {d} bor. {a} va {b} yaxshi ko‘raman. Safarda {n}.</> : lang === 'ru' ? <>У меня {d}. Люблю {a} и {b}. В поездке {n}.</> : <>I have {d}. I like {a} and {b}. This trip is for {n}.</>}</p>
      <div className="wish-answer" data-rise>
        <ol key={key}>{s.stops.map((x, i) => <li key={x.city} style={{ animationDelay: `${i * 0.16}s` }}><b>{tx(cityById(x.city)!.name)}</b> {nights(lang, x.nights)}</li>)}</ol>
        <p><strong aria-hidden="true">{price(sum)}</strong><span className="sr-only" aria-live="polite">{price(s.plan.costs.total)}</span> {t('taxminan, hammaga', 'примерно, на всех', 'roughly, in total')}</p>
        <A to={`/planner/?days=${length}&i=${first},${second}&p=${ppl}`} className="btn btn-pine">{t('Kunma-kun rejani ochish', 'Открыть план по дням', 'See it day by day')}<Icon name="arrow" /></A>
      </div>
    </section>
  );
}

export function Offers() {
  const { t, tx, price, listings } = useStore();
  const city = useCityName(), rise = useRise<HTMLElement>();
  const list = listings.filter((l) => l.featured).slice(0, 4);
  const services: [string, IconName, string][] = [['/hotels/', 'bed', t('Turar joy', 'Жильё', 'Stays')], ['/transport/', 'train', t('Transport', 'Транспорт', 'Transport')], ['/tours/', 'spark', t('Tajribalar', 'Впечатления', 'Experiences')], ['/guides/', 'guide', t('Gidlar', 'Гиды', 'Guides')]];
  return (
    <section ref={rise} className="offers wrap">
      <div className="home-head" data-rise><h2>{t('Tavsiya etamiz', 'Рекомендуем', 'We recommend')}</h2></div>
      <ul className="services" data-rise>{services.map(([to, icon, name]) => <li key={to}><A to={to}><Icon name={icon} />{name}</A></li>)}</ul>
      <ul className="offer-list">{list.map((l, i) => (
        <li key={l.id} data-rise style={{ transitionDelay: `${i * 0.08}s` }}>
          <div><ListingPicture listing={l} alt={false} sizes="(max-width: 48rem) 46vw, 20rem" />{l.demo && <DemoTag />}</div>
          <h3><A to={`/listing/?id=${l.id}`}>{tx(l.name)}</A></h3>
          <p>{tx(SUB[l.sub])}, {city(l.city)}</p>
          {l.price !== null && <p><b>{price(l.price)}</b> / {tx(UNIT[l.unit])}</p>}
        </li>
      ))}</ul>
    </section>
  );
}

/** Fixed places, so the page drawn on the server and the one in the browser have the same sky. */
const STARS = Array.from({ length: 46 }, (_, i) => ({ left: (i * 61.8) % 100, top: ((i * 37.7) % 50) + 1, size: 1 + ((i * 7) % 3) * 0.8, wait: (i % 9) * 0.6 }));
export function Night() {
  const { t, tx } = useStore();
  const rise = useRise<HTMLElement>();
  return (
    <section ref={rise} className="night">
      <div className="night-photo"><Picture photo="yurts" sizes="(max-width: 48rem) 160vw, 100vw" alt={false} /></div>
      <div aria-hidden="true">{STARS.map((s, i) => <i key={i} style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `-${s.wait}s` }} />)}</div>
      <div className="wrap">
        <h2 data-rise>{t('Kam odam biladigan O‘zbekiston', 'Узбекистан, который знают немногие', 'The Uzbekistan few people know')}</h2>
        <p data-rise>{HIDDEN.slice(0, 3).map((h) => tx(h.name)).join(', ')}</p>
        <A to="/hidden/" className="btn btn-white" data-rise>{t('Yashirin joylar', 'Скрытые места', 'Hidden places')}<Icon name="arrow" /></A>
      </div>
    </section>
  );
}
