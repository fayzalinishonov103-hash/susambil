import { MONTHS, SEASON, SEASON_ICON, SEASON_NAME, type Season } from '../content/seasons.ts';
import { useStore } from '../lib/store.tsx';
import { A, Icon } from './ui.tsx';

export const SEASON_COLOR: Record<Season, string> = { best: 'bg-pine text-white', mild: 'bg-pine-soft text-pine-deep', hot: 'bg-gold text-pine-deep', cold: 'bg-line text-ink' };

/** The year at a glance: each month is coloured by how comfortable it is and opens its page. */
export function MonthStrip({ current }: { current?: number }) {
  const { t, tx, lang } = useStore();
  return (
    <div>
      <ul className="grid grid-cols-6 gap-1.5 md:grid-cols-12 md:gap-2" aria-label={t('Oylar', 'Месяцы', 'Months')}>
        {MONTHS.map((m, i) => <li key={i}><A to={`/when/?m=${i + 1}`} aria-label={`${tx(m)}: ${tx(SEASON_NAME[SEASON[i]])}`} aria-current={i === current ? 'date' : undefined} className={`grid min-h-12 content-center justify-items-center gap-0.5 rounded-xl py-1.5 font-semibold leading-tight transition-transform hover:-translate-y-0.5 aria-[current]:ring-3 aria-[current]:ring-gold aria-[current]:ring-offset-2 md:min-h-16 ${SEASON_COLOR[SEASON[i]]}`}>{tx(m).slice(0, lang === 'uz' && m.uz.startsWith('Iyu') ? 4 : 3)}<Icon name={SEASON_ICON[SEASON[i]]} className="size-5!" /></A></li>)}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.9rem] text-mute" aria-hidden="true">{(['best', 'mild', 'hot', 'cold'] as Season[]).map((s) => <li key={s} className="flex items-center gap-1.5"><span className={`size-3.5 rounded ${SEASON_COLOR[s]}`} />{tx(SEASON_NAME[s])}</li>)}</ul>
    </div>
  );
}
