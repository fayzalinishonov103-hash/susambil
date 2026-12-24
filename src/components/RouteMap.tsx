import { CITIES, type CityId } from '../content/cities.ts';
import type { PlanDay } from '../lib/plan.ts';
import { useStore } from '../lib/store.tsx';

/** Real coordinates, projected flat. No borders are drawn: this shows the order of travel, not a political map. */
const AT: Record<CityId, [number, number]> = { tashkent: [69.24, 41.31], fergana: [71.78, 40.39], zaamin: [68.4, 39.96], samarkand: [66.96, 39.65], nurata: [65.69, 40.56], bukhara: [64.42, 39.77], khiva: [60.36, 41.38], muynak: [59.02, 43.77] };
const xy = (id: CityId): [number, number] => [(AT[id][0] - 58.2) * 52 + 10, (44.3 - AT[id][1]) * 68 + 10];
const LABEL: Partial<Record<CityId, [number, number, 'start' | 'middle' | 'end']>> = { samarkand: [0, 34, 'middle'], zaamin: [12, 24, 'start'], bukhara: [-4, 32, 'middle'], nurata: [-14, -14, 'end'], tashkent: [0, -18, 'middle'], fergana: [70, 32, 'end'], khiva: [-6, 32, 'middle'], muynak: [18, 6, 'start'] };

export function RouteMap({ days = [], pick, chosen, className = '' }: { days?: PlanDay[]; pick?: (id: CityId) => void; chosen: CityId[]; className?: string }) {
  const { tx, t } = useStore();
  const legs = days.flatMap((d) => d.legs);
  return (
    <svg viewBox="0 0 800 385" className={`h-auto w-full ${className}`} role="img" aria-label={`${t('Marshrut', 'Маршрут', 'Route')}: ${chosen.map((id) => tx(CITIES.find((c) => c.id === id)!.name)).join(', ')}`}>
      {legs.map((l, i) => {
        const [x1, y1] = xy(l.from), [x2, y2] = xy(l.to), bend = i % 2 ? 26 : -26;
        return <path key={i} d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + bend} ${x2} ${y2}`} fill="none" stroke="var(--color-pine)" strokeWidth="3" strokeDasharray={l.mode === 'car' ? '3 8' : undefined} strokeLinecap="round" />;
      })}
      {CITIES.map((c) => {
        const [x, y] = xy(c.id), on = chosen.includes(c.id), [dx, dy, anchor] = LABEL[c.id]!;
        return (
          <g key={c.id} transform={`translate(${x} ${y})`} onClick={pick && (() => pick(c.id))} className={pick && 'cursor-pointer'}>
            <circle r="24" fill="transparent" /><circle r={on ? 9 : 6} fill={on ? 'var(--color-pine)' : '#fff'} stroke={on ? '#fff' : '#8b979a'} strokeWidth="2.5" />
            <text x={dx} y={dy} textAnchor={anchor} fill="currentColor" fontWeight={on ? 600 : 400} className={on ? 'text-[29px] sm:text-[21px]' : 'text-[21px] opacity-80 max-sm:hidden'}>{tx(c.name)}</text>
          </g>
        );
      })}
    </svg>
  );
}
