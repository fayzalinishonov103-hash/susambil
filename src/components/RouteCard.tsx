import { type Tour } from '../content/tours.ts';
import { days } from '../lib/i18n.ts';
import { buildPlan } from '../lib/plan.ts';
import { useStore } from '../lib/store.tsx';
import { FavButton } from './ListingCard.tsx';
import { A, Picture, useCityName } from './ui.tsx';

export const tourPlan = (r: Tour, people = 2, level: 'budget' | 'mid' | 'high' = 'mid', guide = false) => buildPlan(r.stops.map(([city, nights]) => ({ city, nights })), { people, level, guide });

export function RouteCard({ route: r, className = '' }: { route: Tour; className?: string }) {
  const { t, tx, lang, price } = useStore();
  const city = useCityName();
  const plan = tourPlan(r);
  return (
    <li className={`group relative flex min-h-80 flex-col justify-end overflow-hidden rounded-xl bg-pine-deep text-white md:min-h-[27rem] ${className}`}>
      <div className="absolute inset-0"><Picture photo={r.photo} alt={false} sizes="(max-width: 48rem) 17rem, 26rem" className="transition-transform duration-700 group-hover:scale-105" /></div>
      <span className="tag absolute top-3 left-3 bg-gold px-2.5 py-1 text-pine-deep">{days(lang, plan.days.length)}</span>
      <FavButton id={`route:${r.slug}`} label={tx(r.name)} className="absolute top-2 right-2 z-10" />
      <div className="relative bg-linear-to-t from-pine-deep via-pine-deep/90 to-transparent p-4 pt-20 md:p-5 md:pt-24">
        <h3 className="text-2xl! md:text-3xl!"><A to={`/routes/${r.slug}/`} className="after:absolute after:inset-0">{tx(r.name)}</A></h3>
        <p className="mt-1 text-[0.95rem] text-white/90">{r.stops.map(([c]) => city(c)).join(' – ')}</p>
        <p className="mt-2.5 border-t border-white/25 pt-2.5"><span className="text-white/90">{t('Bir kishiga', 'На одного', 'Per person')}</span> <strong className="text-sand">~{price(plan.costs.total / 2)}</strong></p>
      </div>
    </li>
  );
}
