import { useId, type ComponentProps, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CITIES, cityById, type CityId } from '../content/cities.ts';
import { COVER, PHOTOS, photoUrl, type Photo, type PhotoKey } from '../content/photos.ts';
import { useStore } from '../lib/store.tsx';
import { DUO, FILL, LINE } from './icons.ts';

export type IconName = keyof typeof LINE;
/** `duo` has a soft second tone and suits large icons; `fill` marks something chosen. */
export function Icon({ name, look = 'line', className = '' }: { name: IconName; look?: 'line' | 'duo' | 'fill'; className?: string }) {
  const art = look === 'fill' && name in FILL ? FILL[name as keyof typeof FILL] : look === 'line' ? LINE[name] : DUO[name];
  return <svg className={`icon ${className}`} viewBox="0 0 256 256" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />;
}

/** A link inside the site, in the current language. */
export const A = ({ to, ...rest }: ComponentProps<typeof Link> & { to: string }) => <Link to={useStore().to(to)} {...rest} />;

export function Picture({ photo, className = '', eager, alt = true, sizes = '(max-width: 40rem) 92vw, 26rem' }: { photo: Photo | PhotoKey | null; className?: string; eager?: boolean; alt?: boolean; sizes?: string }) {
  const { tx } = useStore();
  const p = typeof photo === 'string' ? (PHOTOS as Record<string, Photo>)[photo] : photo;
  if (!p) return <NoPhoto className={className} />;
  return <img className={`size-full object-cover ${className}`} src={photoUrl(p)} srcSet={`${photoUrl(p, 'xs')} 360w, ${photoUrl(p, 'sm')} 560w, ${photoUrl(p)} 1000w${photoUrl(p, 'xl') ? `, ${photoUrl(p, 'xl')} 1800w` : ''}`} sizes={sizes} alt={alt ? tx(p.alt) : ''} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
/** Places without a free photo get a quiet drawing of the gate instead of somebody else's picture. */
const NoPhoto = ({ className }: { className: string }) => (
  <svg className={`size-full bg-pine ${className}`} viewBox="0 0 300 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 200v-52l46-40 34 26 52-64 44 52 30-28 94 66v40z" fill="#0a3d2e" />
    <path d="M110 200v-62c3-15 20-20 40-32 20 12 37 17 40 32v62z" fill="none" stroke="#c8a66a" strokeWidth="3" />
    <path d="M125 200v-54c2-10 12-14 25-23 13 9 23 13 25 23v54z" fill="#c8a66a" opacity=".25" />
    <circle cx="232" cy="46" r="15" fill="#e6f2ed" />
  </svg>
);
export const CityPicture = ({ city, ...rest }: { city: CityId } & Omit<ComponentProps<typeof Picture>, 'photo'>) => <Picture photo={COVER[city] ?? null} {...rest} />;

export const DemoTag = () => { const { t } = useStore(); return <span className="tag bg-sand text-ink">{t('Namuna', 'Пример', 'Sample')}</span>; };

export function Head({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line">
      <div className="wrap pt-6 pb-5 md:pt-16 md:pb-12">
        <h1 className="max-w-[18ch]">{title}</h1>
        {lead && <p className="mt-2 max-w-[58ch] text-mute md:mt-4 md:text-xl">{lead}</p>}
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
  const b = 'grid size-11 flex-none sm:size-12 place-items-center rounded-xl border border-[#8b979a] bg-white text-xl leading-none disabled:opacity-35';
  return (
    <span className="inline-flex items-center sm:gap-1" role="group" aria-label={label}>
      <button type="button" className={b} disabled={value <= min} aria-label={t('Kamaytirish', 'Меньше', 'Fewer')} onClick={() => onChange(value - 1)}><Icon name="minus" /></button>
      <output className="min-w-13 flex-1 text-center leading-tight font-semibold max-sm:text-[0.95rem] sm:min-w-20">{text}</output>
      <button type="button" className={b} disabled={value >= max} aria-label={t('Ko‘paytirish', 'Больше', 'More')} onClick={() => onChange(value + 1)}><Icon name="plus" /></button>
    </span>
  );
}

/** One swipeable row on a phone, unless every choice has to stay in view. */
export function Chips<V extends string>({ options, value, onChange, label, wrap }: { options: [V, string, IconName?][]; value: V | V[]; onChange: (v: V) => void; label: string; wrap?: boolean }) {
  const on = (v: V) => (Array.isArray(value) ? value.includes(v) : value === v);
  return <div className={`flex gap-2 sm:flex-wrap ${wrap ? 'flex-wrap' : 'max-sm:scroll-x max-sm:-mx-4 max-sm:w-screen max-sm:px-4 max-sm:py-1'}`} role="group" aria-label={label}>{options.map(([v, text, icon]) => <button key={v} type="button" className="chip flex-none" aria-pressed={on(v)} onClick={() => onChange(v)}>{icon && <Icon name={icon} />}{text}</button>)}</div>;
}

export function Field({ label, hint, ...rest }: { label: string; hint?: string } & ComponentProps<'input'>) {
  const id = useId();
  return <label className="field">{label}<input aria-describedby={hint && id} {...rest} />{hint && <span id={id} className="font-normal text-mute">{hint}</span>}</label>;
}
export const Notice = ({ children, bad }: { children: ReactNode; bad?: boolean }) =>
  <p role={bad ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 ${bad ? 'bg-[#f8e4e0] text-bad' : 'bg-pine-soft text-pine-deep'}`}>{children}</p>;
export const Empty = ({ children }: { children: ReactNode }) => <div className="grid justify-items-start gap-4 rounded-2xl bg-sand-soft p-6 md:p-10">{children}</div>;
/** A date input that says what it is for while empty: iPhones show an empty one as a blank box. */
export function DateField({ label, value, onChange, className = '', bare }: { label: string; value: string; onChange: (v: string) => void; className?: string; bare?: boolean }) {
  const { t } = useStore();
  const input = <span className="relative block"><input type="date" min={today()} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="peer min-h-12 w-full min-w-0 appearance-none rounded-xl border border-[#8b979a] px-3 py-2 text-left font-normal" />
    {!value && <span aria-hidden="true" className="pointer-events-none absolute inset-y-px left-px flex w-[calc(100%-2px)] items-center rounded-xl sm:w-3/4 bg-white pl-3 font-normal text-mute peer-focus:hidden">{t('Kun tanlang', 'Выберите', 'Pick a date')}</span>}</span>;
  return bare ? <div className={className}>{input}</div> : <div className={`field ${className}`}><span aria-hidden="true">{label}</span>{input}</div>;
}
/** The main action of a page, kept within thumb's reach on a phone. */
export const ThumbBar = ({ children }: { children: ReactNode }) => <div className="no-print fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-4 border-t border-line bg-sand-soft px-4 py-2.5 md:hidden">{children}</div>;
export const today = () => new Date().toLocaleDateString('en-CA');
