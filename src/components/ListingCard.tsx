import type { ComponentProps } from 'react';
import type { Listing } from '../lib/data/types.ts';
import { AMENITY, CANCEL_TEXT, SPOKEN, SUB, UNIT } from '../content/labels.ts';
import { hours } from '../lib/i18n.ts';
import { useStore } from '../lib/store.tsx';
import { A, CityPicture, DemoTag, Icon, Picture, useCityName } from './ui.tsx';

export function Price({ listing, big }: { listing: Listing; big?: boolean }) {
  const { price, tx, t } = useStore();
  if (listing.price === null) return <span className="font-medium text-gold-ink">{t('Narx so‘rov bo‘yicha', 'Цена по запросу', 'Price on request')}</span>;
  return <span className="whitespace-nowrap"><strong className={`font-display font-medium tracking-tight ${big ? 'text-3xl' : 'text-[1.05rem]'}`}>{price(listing.price)}</strong> <span className="text-[0.88rem] text-mute">/ {tx(UNIT[listing.unit])}</span></span>;
}
export function Rating({ listing }: { listing: Listing }) {
  const { t } = useStore();
  if (!listing.rating) return <span className="text-mute">{t('Hali sharh yo‘q', 'Отзывов пока нет', 'No reviews yet')}</span>;
  return <span className="inline-flex items-center gap-1.5 font-medium"><Icon name="star" look="fill" className="size-5! text-gold" />{listing.rating} <span className="font-normal text-mute">({listing.reviews})</span></span>;
}
export function FavButton({ id, label, className = '' }: { id: string; label: string; className?: string }) {
  const { favorites, toggleFavorite, t } = useStore();
  const on = favorites.includes(id);
  return <button type="button" aria-pressed={on} aria-label={`${t('Sevimlilar', 'Избранное', 'Favourite')}: ${label}`} onClick={() => toggleFavorite(id)} className={`grid size-10 place-items-center rounded-full bg-white text-ink contain-layout before:absolute before:-inset-1 [&>.icon]:size-5! ${className}`}><Icon name="heart" look={on ? 'fill' : 'line'} className={on ? 'text-gold-ink' : ''} /></button>;
}

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

/** The partner's own cover photograph, or a picture of the city until there is one. */
export function ListingPicture({ listing: l, alt = true, className = '', ...rest }: { listing: Listing } & Omit<ComponentProps<typeof Picture>, 'photo'>) {
  const { tx } = useStore();
  // A guide without a photograph gets their initials: a picture of a monument alone would pass for one of the person.
  if (!l.photos[0] && l.kind === 'guide') return <span className={`grid size-full place-items-center bg-pine-soft text-xl font-medium text-pine ${className}`} aria-hidden="true">{initials(tx(l.name))}</span>;
  if (!l.photos[0]) return <Picture photo={l.photo} alt={alt} className={className} {...rest} />;
  return <img src={l.photos[0]} alt={alt ? tx(l.name) : ''} loading={rest.eager ? 'eager' : 'lazy'} decoding="async" className={`size-full object-cover ${className}`} />;
}

/** A guide's cover is their city, with the person on a round badge over it. */
export function GuideCover({ listing: l, eager, sizes }: { listing: Listing; eager?: boolean; sizes?: string }) {
  return <><CityPicture city={l.city} alt={false} eager={eager} sizes={sizes} className="transition-transform duration-700 group-hover:scale-[1.04]" /><span className="absolute bottom-3 left-3 size-13 overflow-hidden rounded-full ring-3 ring-white max-sm:bottom-2 max-sm:left-2 max-sm:size-10"><ListingPicture listing={l} alt={false} className="text-base!" /></span></>;
}

/** The photograph, then three quiet lines. The whole card is the link. */
export function ListingCard({ listing: l, query = '' }: { listing: Listing; query?: string }) {
  const { tx, t, lang, compare, toggleCompare } = useStore();
  const city = useCityName();
  const url = `/listing/?id=${l.id}${query}`, on = compare.includes(l.id), sizes = '(max-width: 40rem) 8rem, (max-width: 64rem) 46vw, 26rem';
  return (
    <li className="group relative grid content-start max-sm:grid-cols-[7.5rem_1fr] max-sm:gap-x-4 sm:gap-y-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl sm:aspect-[3/2]">
        {l.kind === 'guide' ? <GuideCover listing={l} sizes={sizes} /> : <ListingPicture listing={l} alt={false} sizes={sizes} className="transition-transform duration-700 group-hover:scale-[1.04]" />}
        {l.demo && <span className="absolute top-2 left-2 sm:top-3 sm:left-3"><DemoTag /></span>}
      </div>
      <div className="min-w-0 sm:grid sm:grid-cols-[1fr_auto] sm:content-start sm:gap-x-4">
        <h3 className="max-sm:pr-10 sm:truncate"><A to={url} className="after:absolute after:inset-0">{tx(l.name)}</A></h3>
        <p className="text-[0.92rem] text-mute sm:col-span-2 sm:col-start-1">{l.kind === 'guide' ? city(l.city) : `${tx(SUB[l.sub])}, ${city(l.city)}`}{l.hours && l.kind === 'experience' ? `, ${hours(lang, l.hours)}` : ''}</p>
        <p className="mt-1 text-[0.92rem] leading-snug max-sm:line-clamp-2 sm:col-span-2 sm:col-start-1">{tx(l.about)}</p>
        {l.languages.length > 0 && <p className="mt-0.5 text-[0.88rem] text-mute sm:col-span-2 sm:col-start-1"><span className="sr-only">{t('Tillar', 'Языки', 'Languages')}: </span>{l.languages.map((x) => SPOKEN[x]?.[lang] ?? x).join(' · ')}</p>}
        {l.rating ? <p className="text-[0.92rem] sm:col-start-1"><Rating listing={l} /></p> : null}
        <p className="text-[0.98rem] max-sm:mt-1.5 sm:col-start-2 sm:row-start-1 sm:text-right"><Price listing={l} /></p>
        <button type="button" title={t('Solishtirish', 'Сравнить', 'Compare')} className={`relative z-1 inline-flex items-center gap-1.5 text-[0.88rem] max-sm:min-h-11 sm:absolute sm:top-3 sm:right-16 sm:grid sm:size-10 sm:place-items-center sm:rounded-full sm:before:absolute sm:before:-inset-0.5 ${on ? 'text-pine sm:bg-pine sm:text-white' : 'text-mute sm:bg-white sm:text-ink'}`} aria-pressed={on} aria-label={`${t('Solishtirish', 'Сравнить', 'Compare')}: ${tx(l.name)}`} onClick={() => toggleCompare(l.id)}><Icon name={on ? 'check' : 'scales'} className="size-5!" /><span className="sm:hidden">{t('Solishtirish', 'Сравнить', 'Compare')}</span></button>
      </div>
      <FavButton id={`listing:${l.id}`} label={tx(l.name)} className="absolute top-0 right-0 z-1 max-sm:-mt-1 max-sm:shadow-none sm:top-3 sm:right-3" />
    </li>
  );
}
export const Grid = ({ items, query }: { items: Listing[]; query?: string }) => <ul className="grid gap-6 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">{items.map((l) => <ListingCard key={l.id} listing={l} query={query} />)}</ul>;

/** Appears once something is ticked and shows the choices side by side. */
export function CompareBar({ kind }: { kind: Listing['kind'] }) {
  const { compare, toggleCompare, listings, tx, t, lang } = useStore();
  const city = useCityName();
  const items = compare.map((id) => listings.find((l) => l.id === id)).filter((l): l is Listing => l?.kind === kind);
  if (!items.length) return null;
  const rows: [string, (l: Listing) => React.ReactNode][] = [
    [t('Turi', 'Тип', 'Type'), (l) => tx(SUB[l.sub])],
    [t('Joy', 'Место', 'Place'), (l) => city(l.city)],
    [t('Narx', 'Цена', 'Price'), (l) => <Price listing={l} />],
    [t('Baho', 'Оценка', 'Rating'), (l) => <Rating listing={l} />],
    ...(items.some((l) => l.amenities.length) ? [[t('Qulayliklar', 'Удобства', 'Amenities'), (l: Listing) => l.amenities.map((a) => tx(AMENITY[a])).join(', ')] as [string, (l: Listing) => React.ReactNode]] : []),
    ...(items.some((l) => l.cancel) ? [[t('Bekor qilish', 'Отмена', 'Cancellation'), (l: Listing) => (l.cancel ? tx(CANCEL_TEXT[l.cancel]) : '')] as [string, (l: Listing) => React.ReactNode]] : []),
    ...(items.some((l) => l.hours) ? [[t('Davomiyligi', 'Длительность', 'Duration'), (l: Listing) => (l.hours ? hours(lang, l.hours) : '')] as [string, (l: Listing) => React.ReactNode]] : []),
    ...(items.some((l) => l.languages.length) ? [[t('Tillar', 'Языки', 'Languages'), (l: Listing) => l.languages.map((x) => SPOKEN[x]?.[lang] ?? x).join(', ')] as [string, (l: Listing) => React.ReactNode]] : []),
  ];
  return (
    <section className="mb-6 overflow-x-auto rounded-2xl border border-line bg-sand-soft p-3 md:p-6" aria-label={t('Solishtirish', 'Сравнение', 'Comparison')} tabIndex={0}>
      <table className="w-full text-left max-sm:text-[0.9rem] sm:min-w-[34rem]">
        <thead><tr><td className="w-20 sm:w-32" />{items.map((l) => <th key={l.id} scope="col" className="p-2 align-top font-display text-lg font-medium"><A to={`/listing/?id=${l.id}`} className="link">{tx(l.name)}</A><button type="button" className="ml-2 inline-grid size-9 place-items-center align-middle" aria-label={`${t('Olib tashlash', 'Убрать', 'Remove')}: ${tx(l.name)}`} onClick={() => toggleCompare(l.id)}><Icon name="close" className="size-4!" /></button></th>)}</tr></thead>
        <tbody>{rows.map(([label, cell]) => <tr key={label} className="border-t border-line"><th scope="row" className="py-2.5 pr-3 font-medium text-mute">{label}</th>{items.map((l) => <td key={l.id} className="p-2">{cell(l)}</td>)}</tr>)}</tbody>
      </table>
      {items.length < 2 && <p className="mt-3 text-mute">{t('Yana bittasini belgilang, yonma-yon ko‘rsatamiz.', 'Отметьте ещё один вариант, и мы покажем их рядом.', 'Tick one more to see them side by side.')}</p>}
    </section>
  );
}
