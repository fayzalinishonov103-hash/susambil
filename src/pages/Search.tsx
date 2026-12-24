import { useEffect, useState } from 'react';
import { ListingPicture } from '../components/ListingCard.tsx';
import { Picture, A, CityPicture, Icon, useCityName, type IconName } from '../components/ui.tsx';
import { CITIES } from '../content/cities.ts';
import { DISHES } from '../content/food.ts';
import { HIDDEN } from '../content/hidden.ts';
import { KIND, SUB } from '../content/labels.ts';
import { TOURS } from '../content/tours.ts';
import { results } from '../lib/i18n.ts';
import { recent } from '../lib/local.ts';
import { useQuery, useStore } from '../lib/store.tsx';

/** Letters only, so "Shohizinda", "Shohi Zinda" and either kind of apostrophe match. */
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** One search over everything, and on a phone the way into every service. */
export function Search() {
  const { t, tx, lang, listings, price } = useStore();
  const city = useCityName();
  const [q, set] = useQuery();
  const text = q.get('q') ?? '', want = plain(text);
  const [seen, setSeen] = useState<string[]>([]);
  useEffect(() => setSeen(recent()), []);
  const again = seen.flatMap((id) => listings.find((l) => l.id === id) ?? []);
  const services: [IconName, string, string][] = [
    ['train', '/transport/', tx(KIND.transport)], ['bed', '/hotels/', tx(KIND.stay)], ['spark', '/tours/', tx(KIND.experience)], ['guide', '/guides/', tx(KIND.guide)],
    ['route', '/planner/', t('Aqlli reja', 'Умный план', 'Smart plan')], ['signpost', '/routes/', t('Tayyor marshrut', 'Готовый маршрут', 'Ready routes')], ['wallet', '/planner/?view=cost', t('Byudjet', 'Бюджет', 'Budget')], ['camel', '/hidden/', t('Yashirin joylar', 'Скрытые места', 'Hidden places')], ['calendar', '/when/', t('Qachon borish', 'Когда ехать', 'When to go')], ['food', '/food/', t('Taomlar', 'Кухня', 'Food')], ['globe', '/visa/', t('Viza', 'Виза', 'Visa')], ['tip', '/tips/', t('Maslahat', 'Советы', 'Tips')],
  ];
  const all = [
    ...CITIES.map((c) => ({ id: c.id, to: `/destinations/${c.id}/`, name: tx(c.name), note: tx(c.tagline), words: [...Object.values(c.name), ...c.sights.flatMap((s) => Object.values(s.name)), tx(c.food)], picture: <CityPicture city={c.id} alt={false} sizes="5rem" /> })),
    ...DISHES.map((d) => ({ id: `f-${d.id}`, to: '/food/', name: tx(d.name), note: d.where ? city(d.where) : t('Milliy taom', 'Блюдо', 'Dish'), words: [...Object.values(d.name), tx(d.text), t('taom', 'блюдо', 'dish')], picture: <span className="grid size-full place-items-center bg-pine-soft text-pine"><Icon name="food" look="duo" className="size-7!" /></span> })),
    ...TOURS.map((r) => ({ id: `r-${r.slug}`, to: `/routes/${r.slug}/`, name: tx(r.name), note: r.stops.map(([c]) => city(c)).join(', '), words: [...Object.values(r.name), tx(r.about), t('marshrut', 'маршрут', 'route')], picture: <Picture photo={r.photo} alt={false} sizes="5rem" /> })),
    ...HIDDEN.map((h) => ({ id: `h-${h.id}`, to: '/hidden/', name: tx(h.name), note: tx(h.region), words: [...Object.values(h.name), ...Object.values(h.region), tx(h.text)], picture: <Picture photo={h.photo} alt={false} sizes="5rem" /> })),
    ...listings.map((l) => ({
      id: l.id, to: l.to ? `/transport/?from=${l.city}&to=${l.to}&sub=${l.sub}` : `/listing/?id=${l.id}`, name: tx(l.name), note: l.to ? `${city(l.city)} – ${city(l.to)}` : `${tx(SUB[l.sub])}, ${city(l.city)}`,
      words: [...Object.values(l.name), ...Object.values(SUB[l.sub]), tx(l.about), city(l.city), city(l.to)],
      picture: l.kind === 'transport' ? <span className="grid size-full place-items-center bg-pine-soft text-pine"><Icon name={l.sub === 'train' ? 'train' : l.sub === 'flight' ? 'flight' : l.sub === 'bus' ? 'bus' : 'car'} look="duo" className="size-7!" /></span> : <ListingPicture listing={l} alt={false} sizes="5rem" />,
    })),
  ];
  const found = want.length > 1 ? all.filter((x) => plain(x.words.join(' ')).includes(want)).sort((a, b) => Number(plain(b.name).startsWith(want)) - Number(plain(a.name).startsWith(want))) : [];
  return (
    <div className="wrap py-5 md:py-14">
      <h1 className="mb-4 max-md:text-[1.7rem]!">{t('Nima qidiryapsiz?', 'Что вы ищете?', 'What are you looking for?')}</h1>
      <label className="flex max-w-2xl items-center gap-3 rounded-xl border border-[#cfd7d5] px-4 focus-within:border-pine"><Icon name="search" /><span className="sr-only">{t('Qidiruv', 'Поиск', 'Search')}</span><input type="search" enterKeyHint="search" value={text} onChange={(e) => set({ q: e.target.value })} placeholder={t('Shahar, palov, gid…', 'Город, плов, гид…', 'City, plov, guide…')} className="min-h-13 w-full min-w-0 outline-none" /></label>
      {want.length > 1 ? (
        <section className="mt-5"><h2 className="font-sans text-base! text-mute" aria-live="polite">{found.length ? results(lang, found.length) : t('Hech narsa topilmadi. Boshqa so‘z yozib ko‘ring.', 'Ничего не нашлось. Попробуйте другое слово.', 'Nothing found. Try another word.')}</h2>
          <ul className="mt-1 max-w-2xl">{found.slice(0, 30).map((x) => <li key={x.id} className="relative grid grid-cols-[3.5rem_1fr] items-center gap-3.5 border-b border-line py-2.5"><div className="aspect-square overflow-hidden rounded-xl">{x.picture}</div><div><h3><A to={x.to} className="after:absolute after:inset-0 hover:text-pine">{x.name}</A></h3><p className="text-[0.95rem] text-mute">{x.note}</p></div></li>)}</ul></section>
      ) : <>
        <ul className="mt-5 grid grid-cols-4 gap-1.5 md:max-w-4xl md:grid-cols-6 md:gap-4">{services.map(([icon, to, name]) => <li key={to}><A to={to} className="grid h-full content-start justify-items-center gap-1.5 rounded-2xl bg-sand-soft px-1 py-3 text-center text-[0.75rem] leading-tight hover:bg-sand md:text-base"><Icon name={icon} look="duo" className="size-9! text-pine" />{name}</A></li>)}</ul>
        {again.length > 0 && <><h2 className="mt-7 mb-3 text-xl!">{t('Yaqinda ko‘rganlaringiz', 'Вы недавно смотрели', 'Recently viewed')}</h2>
          <ul className="scroll-x -mx-4 gap-3! px-4 md:mx-0 md:px-0" tabIndex={0} aria-label={t('Yaqinda ko‘rganlaringiz', 'Вы недавно смотрели', 'Recently viewed')}>{again.map((l) => <li key={l.id} className="relative w-36 flex-none md:w-44"><div className="aspect-[4/3] overflow-hidden rounded-xl"><ListingPicture listing={l} alt={false} sizes="11rem" /></div><h3 className="mt-2 text-base!"><A to={`/listing/?id=${l.id}`} className="after:absolute after:inset-0 hover:text-pine">{tx(l.name)}</A></h3><p className="text-[0.9rem] text-mute">{city(l.city)}{l.price !== null && `, ${price(l.price)}`}</p></li>)}</ul></>}
        <h2 className="mt-7 mb-3 text-xl!">{t('Yo‘nalishlar', 'Направления', 'Destinations')}</h2>
        <ul className="grid grid-cols-4 gap-x-2 gap-y-4 md:grid-cols-8 md:gap-4">{CITIES.map((c) => <li key={c.id} className="relative text-center text-[0.8rem] leading-tight md:text-base"><div className="gate aspect-[4/5]"><CityPicture city={c.id} alt={false} sizes="8rem" /></div><A to={`/destinations/${c.id}/`} className="mt-1.5 block after:absolute after:inset-0">{tx(c.name)}</A></li>)}</ul>
      </>}
    </div>
  );
}
