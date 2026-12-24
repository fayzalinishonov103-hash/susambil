import { useId, type ComponentProps, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CITIES, cityById, type CityId } from '../content/cities.ts';
import { COVER, PHOTOS, photoUrl, type Photo, type PhotoKey } from '../content/photos.ts';
import { useStore } from '../lib/store.tsx';

const ICONS = {
  route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/>',
  bed: '<path d="M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="12" r="2"/>',
  train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 17l-2 4M15 17l2 4M8 21h8M9 14h.01M15 14h.01"/>',
  flight: '<path d="M21 4c-1-1-3-.5-4 .5L13.5 8 5 5.5 3.5 7l7 4-3.5 3.5-2.5-.5L3 15.5l3.5 2 2 3.5 1.5-1.5-.5-2.5L13 13.5l4 7 1.5-1.5L16 10.5 19.5 7c1-1 2.5-2 1.5-3z"/>',
  bus: '<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M8 17v2M16 17v2M8 14h.01M16 14h.01M12 4v7"/>',
  car: '<path d="M4 16v-4l2-5.5A2 2 0 0 1 8 5h8a2 2 0 0 1 2 1.5L20 12v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 12h16M6 17v2M18 17v2M7.5 14.5h.01M16.5 14.5h.01"/>',
  guide: '<circle cx="9" cy="7" r="3.5"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M18 21V4M18 4l4 2-4 2"/>',
  spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  heart: '<path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.800 2.800L16.5 9.5"/>',
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  bag: '<path d="M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  wallet: '<path d="M4 7h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11v3M20 12h-5v4h5"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  food: '<path d="M3 12h18a9 9 0 0 1-6 8H9a9 9 0 0 1-6-8zM8 8c0-1.5 1.5-1.5 1.5-3M13 8c0-1.5 1.5-1.5 1.5-3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  swap: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  scales: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
} as const;
export type IconName = keyof typeof ICONS;
export const Icon = ({ name, className = '' }: { name: IconName; className?: string }) =>
  <svg className={`icon ${className}`} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;

/** A link inside the site, in the current language. */
export const A = ({ to, ...rest }: ComponentProps<typeof Link> & { to: string }) => <Link to={useStore().to(to)} {...rest} />;

export function Picture({ photo, className = '', eager, alt = true, sizes = '(max-width: 40rem) 92vw, 26rem' }: { photo: Photo | PhotoKey | null; className?: string; eager?: boolean; alt?: boolean; sizes?: string }) {
  const { tx } = useStore();
  const p = typeof photo === 'string' ? (PHOTOS as Record<string, Photo>)[photo] : photo;
  if (!p) return <NoPhoto className={className} />;
  return <img className={`size-full object-cover ${className}`} src={photoUrl(p)} srcSet={`${photoUrl(p, true)} 560w, ${photoUrl(p)} 1000w`} sizes={sizes} alt={alt ? tx(p.alt) : ''} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
/** Places without a free photo get a quiet drawing of the gate instead of somebody else's picture. */
const NoPhoto = ({ className }: { className: string }) => (
  <svg className={`size-full bg-pine ${className}`} viewBox="0 0 300 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 200v-52l46-40 34 26 52-64 44 52 30-28 94 66v40z" fill="#0b3327" />
    <path d="M110 200v-62c3-15 20-20 40-32 20 12 37 17 40 32v62z" fill="none" stroke="#c8a66a" strokeWidth="3" />
    <path d="M125 200v-54c2-10 12-14 25-23 13 9 23 13 25 23v54z" fill="#c8a66a" opacity=".25" />
    <circle cx="232" cy="46" r="15" fill="#e9dcc5" />
  </svg>
);
export const CityPicture = ({ city, ...rest }: { city: CityId } & Omit<ComponentProps<typeof Picture>, 'photo'>) => <Picture photo={COVER[city] ?? null} {...rest} />;

export const DemoTag = () => { const { t } = useStore(); return <span className="tag bg-sand text-pine-deep">{t('Namuna', 'Пример', 'Sample')}</span>; };

export function Head({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="bg-pine-deep text-white">
      <div className="wrap py-5 md:pt-16 md:pb-14">
        <h1 className="max-w-[18ch]">{title}</h1>
        {lead && <p className="mt-2 max-w-[58ch] text-white/85 md:mt-4 md:text-lg">{lead}</p>}
        {children}
      </div>
    </div>
  );
}

export function CitySelect({ value, onChange, label, all, name }: { value: string; onChange: (v: string) => void; label: string; all?: string; name?: string }) {
  const { tx } = useStore();
  return (
    <label className="field">{label}
      <select name={name} value={value} onChange={(e) => onChange(e.target.value)}>
        {all && <option value="">{all}</option>}
        {CITIES.map((c) => <option key={c.id} value={c.id}>{tx(c.name)}</option>)}
      </select>
    </label>
  );
}
export const useCityName = () => { const { tx } = useStore(); return (id: string | null) => { const c = id && cityById(id); return c ? tx(c.name) : ''; }; };

export function Stepper({ value, onChange, min = 1, max = 20, text, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; text: string; label: string }) {
  const { t } = useStore();
  const b = 'grid size-11 flex-none sm:size-12 place-items-center rounded-lg border border-[#8d9a92] bg-white text-xl leading-none disabled:opacity-35';
  return (
    <span className="inline-flex items-center sm:gap-1" role="group" aria-label={label}>
      <button type="button" className={b} disabled={value <= min} aria-label={t('Kamaytirish', 'Меньше', 'Fewer')} onClick={() => onChange(value - 1)}>−</button>
      <output className="min-w-13 flex-1 text-center leading-tight font-semibold max-sm:text-[0.95rem] sm:min-w-20">{text}</output>
      <button type="button" className={b} disabled={value >= max} aria-label={t('Ko‘paytirish', 'Больше', 'More')} onClick={() => onChange(value + 1)}>+</button>
    </span>
  );
}

/** One swipeable row on a phone, unless every choice has to stay in view. */
export function Chips<V extends string>({ options, value, onChange, label, wrap }: { options: [V, string][]; value: V | V[]; onChange: (v: V) => void; label: string; wrap?: boolean }) {
  const on = (v: V) => (Array.isArray(value) ? value.includes(v) : value === v);
  return <div className={`flex gap-2 sm:flex-wrap ${wrap ? 'flex-wrap' : 'max-sm:scroll-x max-sm:-mx-4 max-sm:w-screen max-sm:px-4 max-sm:py-1'}`} role="group" aria-label={label}>{options.map(([v, text]) => <button key={v} type="button" className="chip flex-none" aria-pressed={on(v)} onClick={() => onChange(v)}>{text}</button>)}</div>;
}

export function Field({ label, hint, ...rest }: { label: string; hint?: string } & ComponentProps<'input'>) {
  const id = useId();
  return <label className="field">{label}<input aria-describedby={hint && id} {...rest} />{hint && <span id={id} className="font-normal text-mute">{hint}</span>}</label>;
}
export const Notice = ({ children, bad }: { children: ReactNode; bad?: boolean }) =>
  <p role={bad ? 'alert' : 'status'} className={`rounded-lg px-4 py-3 ${bad ? 'bg-[#f8e4e0] text-bad' : 'bg-pine-soft text-pine-deep'}`}>{children}</p>;
export const Empty = ({ children }: { children: ReactNode }) => <div className="grid justify-items-start gap-4 rounded-xl bg-sand-soft p-6 md:p-10">{children}</div>;
/** A date input that says what it is for while empty: iPhones show an empty one as a blank box. */
export function DateField({ label, value, onChange, className = '', bare }: { label: string; value: string; onChange: (v: string) => void; className?: string; bare?: boolean }) {
  const { t } = useStore();
  const input = <span className="relative block"><input type="date" min={today()} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="peer min-h-12 w-full min-w-0 appearance-none rounded-lg border border-[#8d9a92] px-3 py-2 text-left font-normal" />
    {!value && <span aria-hidden="true" className="pointer-events-none absolute inset-y-px left-px flex w-3/4 items-center rounded-l-lg bg-white pl-3 font-normal text-mute peer-focus:hidden">{t('Kun tanlang', 'Выберите', 'Pick a date')}</span>}</span>;
  return bare ? <div className={className}>{input}</div> : <div className={`field ${className}`}><span aria-hidden="true">{label}</span>{input}</div>;
}
/** The main action of a page, kept within thumb's reach on a phone. */
export const ThumbBar = ({ children }: { children: ReactNode }) => <div className="no-print fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-4 border-t border-gold bg-sand-soft px-4 py-2.5 md:hidden">{children}</div>;
export const today = () => new Date().toLocaleDateString('en-CA');
