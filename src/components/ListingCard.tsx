import type { ComponentProps } from 'react';
import type { Listing } from '../lib/data/types.ts';
import { AMENITY, CANCEL_TEXT, SPOKEN, SUB, UNIT } from '../content/labels.ts';
import { hours } from '../lib/i18n.ts';
import { useStore } from '../lib/store.tsx';
import { A, DemoTag, Icon, Picture, useCityName } from './ui.tsx';

export function Price({ listing, big }: { listing: Listing; big?: boolean }) {
  const { price, tx, t } = useStore();
  if (listing.price === null) return <span className="font-semibold text-gold-ink">{t('Narx so‘rov bo‘yicha', 'Цена по запросу', 'Price on request')}</span>;
  return <span className="whitespace-nowrap"><strong className={`font-display font-semibold tracking-tight ${big ? 'text-4xl' : 'text-lg sm:text-2xl'}`}>{price(listing.price)}</strong> <span className="text-mute max-sm:text-[0.85rem]">/ {tx(UNIT[listing.unit])}</span></span>;
}
export function Rating({ listing }: { listing: Listing }) {
  const { t } = useStore();
  if (!listing.rating) return <span className="text-mute">{t('Hali sharh yo‘q', 'Отзывов пока нет', 'No reviews yet')}</span>;
  return <span className="inline-flex items-center gap-1.5 font-semibold"><Icon name="star" look="fill" className="size-5! text-gold" />{listing.rating} <span className="font-normal text-mute">({listing.reviews})</span></span>;
}
export function FavButton({ id, label, className = '' }: { id: string; label: string; className?: string }) {
  const { favorites, toggleFavorite, t } = useStore();
  const on = favorites.includes(id);
  return <button type="button" aria-pressed={on} aria-label={`${t('Sevimlilar', 'Избранное', 'Favourite')}: ${label}`} onClick={() => toggleFavorite(id)} className={`grid size-11 place-items-center rounded-full bg-white text-pine shadow-sm ${className}`}><Icon name="heart" look={on ? 'fill' : 'line'} className={on ? 'text-gold-ink' : ''} /></button>;
}

/** The partner's own cover photograph, or a picture of the city until there is one. */
export function ListingPicture({ listing: l, alt = true, className = '', ...rest }: { listing: Listing } & Omit<ComponentProps<typeof Picture>, 'photo'>) {
  const { tx } = useStore();
  // A guide without a photograph gets a plain sign: a picture of a monument would pass for one of the person.
  if (!l.photos[0] && l.kind === 'guide') return <span className={`grid size-full place-items-center bg-pine-soft text-pine ${className}`}><Icon name="guide" look="duo" className="size-16! sm:size-24!" /></span>;
  if (!l.photos[0]) return <Picture photo={l.photo} alt={alt} className={className} {...rest} />;
  return <img src={l.photos[0]} alt={alt ? tx(l.name) : ''} loading={rest.eager ? 'eager' : 'lazy'} decoding="async" className={`size-full object-cover ${className}`} />;
}

export function ListingCard({ listing: l, query = '' }: { listing: Listing; query?: string }) {
  const { tx, t, lang, compare, toggleCompare } = useStore();
  const city = useCityName();
  const url = `/listing/?id=${l.id}${query}`;
  return (
    <li className="card relative max-sm:flex-row">
      <A to={url} tabIndex={-1} aria-hidden className="block overflow-hidden max-sm:w-28 max-sm:flex-none sm:aspect-[3/2]"><ListingPicture listing={l} alt={false} sizes="(max-width: 40rem) 7rem, (max-width: 64rem) 46vw, 26rem" className="transition-transform duration-500 hover:scale-[1.03]" /></A>
      <FavButton id={`listing:${l.id}`} label={tx(l.name)} className="absolute top-1 right-1 z-10 max-sm:shadow-none sm:top-3 sm:right-3" />
      <div className="absolute top-2 left-2 flex gap-1.5 max-sm:flex-col max-sm:items-start sm:top-3 sm:left-3">{l.demo && <DemoTag />}{l.featured && <span className="tag bg-gold text-pine-deep max-sm:hidden">{t('Tavsiya', 'Рекомендуем', 'Featured')}</span>}</div>
      <div className="flex min-w-0 flex-1 flex-col p-3 sm:gap-2 sm:p-5">
        <p className="text-[0.9rem] text-mute max-sm:pr-10 sm:text-[0.95rem]">{tx(SUB[l.sub])}, {city(l.city)}{l.hours && l.kind === 'experience' ? `, ${hours(lang, l.hours)}` : ''}</p>
        <h3 className="max-sm:pr-10"><A to={url} className="hover:text-pine max-sm:after:absolute max-sm:after:inset-0">{tx(l.name)}</A></h3>
        <p className="max-sm:hidden">{tx(l.about)}</p>
        {l.amenities.length > 0 && <ul className="flex gap-3 text-pine max-sm:hidden">{l.amenities.slice(0, 5).map((a) => <li key={a} title={tx(AMENITY[a])}><Icon name={a} /><span className="sr-only">{tx(AMENITY[a])}</span></li>)}</ul>}
        {l.languages.length > 0 && <p className="text-[0.9rem] sm:text-[0.95rem]"><span className="text-mute max-sm:sr-only">{t('Tillar', 'Языки', 'Languages')}:</span> {l.languages.map((x) => SPOKEN[x]?.[lang] ?? x).join(', ')}</p>}
        <p className={`text-[0.95rem] ${l.rating ? '' : 'max-sm:hidden'}`}><Rating listing={l} /></p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5 sm:block sm:pt-3">
          <Price listing={l} />
          <div className="flex gap-2 sm:mt-3">
            <A to={url} className="btn btn-pine btn-sm flex-1 max-sm:hidden">{t('Tanlash', 'Выбрать', 'Choose')}</A>
            <button type="button" className="btn btn-line btn-sm relative z-10 aria-pressed:bg-pine-soft max-sm:px-2.5" aria-pressed={compare.includes(l.id)} aria-label={`${t('Solishtirish', 'Сравнить', 'Compare')}: ${tx(l.name)}`} onClick={() => toggleCompare(l.id)}><Icon name={compare.includes(l.id) ? 'check' : 'scales'} /><span className="max-sm:hidden">{t('Solishtirish', 'Сравнить', 'Compare')}</span></button>
          </div>
        </div>
      </div>
    </li>
  );
}
export const Grid = ({ items, query }: { items: Listing[]; query?: string }) => <ul className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">{items.map((l) => <ListingCard key={l.id} listing={l} query={query} />)}</ul>;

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
        <thead><tr><td className="w-20 sm:w-32" />{items.map((l) => <th key={l.id} scope="col" className="p-2 align-top font-display text-lg font-semibold"><A to={`/listing/?id=${l.id}`} className="link">{tx(l.name)}</A><button type="button" className="ml-2 inline-grid size-9 place-items-center align-middle" aria-label={`${t('Olib tashlash', 'Убрать', 'Remove')}: ${tx(l.name)}`} onClick={() => toggleCompare(l.id)}><Icon name="close" className="size-4!" /></button></th>)}</tr></thead>
        <tbody>{rows.map(([label, cell]) => <tr key={label} className="border-t border-line"><th scope="row" className="py-2.5 pr-3 font-medium text-mute">{label}</th>{items.map((l) => <td key={l.id} className="p-2">{cell(l)}</td>)}</tr>)}</tbody>
      </table>
      {items.length < 2 && <p className="mt-3 text-mute">{t('Yana bittasini belgilang, yonma-yon ko‘rsatamiz.', 'Отметьте ещё один вариант, и мы покажем их рядом.', 'Tick one more to see them side by side.')}</p>}
    </section>
  );
}
