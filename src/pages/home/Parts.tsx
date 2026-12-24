import { useMemo, useState } from 'react';
import { ListingPicture } from '../../components/ListingCard.tsx';
import { Rail } from '../../components/Gallery.tsx';
import { RouteMap } from '../../components/RouteMap.tsx';
import { A, Chips, DemoTag, Icon, Picture, Stepper, useCityName } from '../../components/ui.tsx';
import { cityById } from '../../content/cities.ts';
import { HIDDEN } from '../../content/hidden.ts';
import { INTEREST, INTEREST_ICON, SUB, UNIT } from '../../content/labels.ts';
import type { PhotoKey } from '../../content/photos.ts';
import type { Kind } from '../../lib/data/types.ts';
import { days, nights } from '../../lib/i18n.ts';
import { useCount, useRise } from '../../lib/motion.ts';
import { useStore } from '../../lib/store.tsx';
import { INTERESTS, suggest, type Interest } from '../../lib/suggest.ts';

/** Change a wish and the price, the route and the cities answer at once. */
export function LivePlan() {
  const { t, tx, lang, price } = useStore();
  const [wants, setWants] = useState<Interest[]>(['history', 'craft']);
  const [length, setLength] = useState(7);
  const s = useMemo(() => suggest({ days: length, interests: wants, level: 'mid', people: 2, guide: false, budget: null }), [wants, length]);
  const sum = useCount(s.plan.costs.total), rise = useRise<HTMLElement>();
  const key = s.stops.map((x) => x.city).join();
  return (
    <section ref={rise} className="live">
      <div className="wrap">
        <div className="live-ask" data-rise>
          <h2>{t('Nimani ko‘rgingiz bor?', 'Что хотите увидеть?', 'What do you want to see?')}</h2>
          <Chips label={t('Qiziqishlar', 'Интересы', 'Interests')} options={INTERESTS.map((i) => [i, tx(INTEREST[i]), INTEREST_ICON[i]])} wrap value={wants} onChange={(i) => setWants((w) => (w.includes(i) ? w.filter((x) => x !== i) : [...w, i]))} />
          <Stepper value={length} onChange={setLength} min={3} max={14} text={days(lang, length)} label={t('Necha kun', 'Сколько дней', 'How many days')} />
        </div>
        <div className="live-answer" data-rise>
          <p><strong aria-hidden="true">{price(sum)}</strong><span className="sr-only" aria-live="polite">{price(s.plan.costs.total)}</span><span>{t('ikki kishiga, taxminan', 'на двоих, примерно', 'for two, roughly')}</span></p>
          <div key={key} className="live-map"><RouteMap days={s.plan.days} chosen={s.stops.map((x) => x.city)} /></div>
          <ol key={`${key}${length}`}>{s.stops.map((x, i) => <li key={x.city} style={{ animationDelay: `${i * 0.09}s` }}><b>{tx(cityById(x.city)!.name)}</b> {nights(lang, x.nights)}</li>)}</ol>
          <A to={`/planner/?days=${length}&i=${wants.join(',')}`} className="btn btn-gold">{t('Kunma-kun rejani ochish', 'Открыть план по дням', 'See it day by day')}<Icon name="arrow" /></A>
        </div>
      </div>
    </section>
  );
}

const SERVICES: [Kind, string, PhotoKey][] = [['stay', '/hotels/', 'yurts'], ['transport', '/transport/', 'station'], ['experience', '/tours/', 'spices'], ['guide', '/guides/', 'camels']];
export function Services() {
  const { t, price, listings } = useStore();
  const rise = useRise<HTMLElement>();
  const names: Record<Kind, string> = { stay: t('Turar joy', 'Жильё', 'Stays'), transport: t('Transport', 'Транспорт', 'Transport'), experience: t('Tajribalar', 'Впечатления', 'Experiences'), guide: t('Gidlar', 'Гиды', 'Guides') };
  return (
    <section ref={rise} className="services wrap">
      <h2 className="sr-only">{t('Xizmatlar', 'Услуги', 'Services')}</h2>
      <ul>{SERVICES.map(([kind, to, photo]) => {
        const least = Math.min(...listings.flatMap((l) => (l.kind === kind && l.price ? [l.price] : [])));
        return <li key={kind} data-rise><h3><A to={to}>{names[kind]}</A></h3>{Number.isFinite(least) && <p>{t(`${price(least)}dan`, `от ${price(least)}`, `from ${price(least)}`)}</p>}<span className="services-photo"><Picture photo={photo} alt={false} sizes="(max-width: 48rem) 34vw, 22rem" /></span></li>;
      })}</ul>
    </section>
  );
}

export function Offers() {
  const { t, tx, price, listings } = useStore();
  const city = useCityName();
  const list = listings.filter((l) => l.featured).slice(0, 6);
  if (!list.length) return null;
  const title = t('Tavsiya etamiz', 'Рекомендуем', 'Featured');
  return (
    <section className="offers">
      <Rail title={title} label={title} link={<A to="/hotels/" className="link">{t('Hammasi', 'Все', 'See all')}</A>}>
        {list.map((l) => (
          <li key={l.id} className="offer">
            <div><ListingPicture listing={l} alt={false} sizes="(max-width: 48rem) 70vw, 22rem" />{l.demo && <DemoTag />}</div>
            <h3><A to={`/listing/?id=${l.id}`}>{tx(l.name)}</A></h3>
            <p>{tx(SUB[l.sub])}, {city(l.city)}</p>
            {l.price !== null && <p className="offer-price">{price(l.price)} <span>/ {tx(UNIT[l.unit])}</span></p>}
          </li>
        ))}
      </Rail>
    </section>
  );
}

/** Fixed places, so the page drawn on the server and the one in the browser have the same sky. */
const STARS = Array.from({ length: 46 }, (_, i) => ({ left: (i * 61.8) % 100, top: ((i * 37.7) % 58) + 1, size: 1 + ((i * 7) % 3) * 0.8, wait: (i % 9) * 0.6 }));
export function Night() {
  const { t, tx } = useStore();
  const rise = useRise<HTMLElement>();
  return (
    <section ref={rise} className="night">
      <div className="night-photo"><Picture photo="yurts" sizes="100vw" alt={false} /></div>
      <div aria-hidden="true">{STARS.map((s, i) => <i key={i} style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `-${s.wait}s` }} />)}</div>
      <div className="wrap">
        <h2 data-rise>{t('Kam odam biladigan O‘zbekiston', 'Узбекистан, который знают немногие', 'The Uzbekistan few people know')}</h2>
        <ul data-rise>{HIDDEN.slice(0, 4).map((h) => <li key={h.id}>{tx(h.name)}</li>)}</ul>
        <A to="/hidden/" className="btn btn-gold" data-rise>{t('Yashirin joylar', 'Скрытые места', 'Hidden places')}<Icon name="arrow" /></A>
      </div>
    </section>
  );
}
