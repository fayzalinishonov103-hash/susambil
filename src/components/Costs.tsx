import type { Costs } from '../lib/plan.ts';
import { COST, COST_ICON } from '../content/labels.ts';
import { Icon } from './ui.tsx';
import { useStore } from '../lib/store.tsx';

const PARTS = ['stay', 'transport', 'food', 'tickets', 'guide'] as const;
export function CostList({ costs }: { costs: Costs }) {
  const { tx, price } = useStore();
  const parts = PARTS.filter((k) => costs[k] > 0);
  const top = Math.max(...parts.map((k) => costs[k]));
  return (
    <dl className="grid gap-3">
      {parts.map((k) => (
        <div key={k} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
          <dt className="flex items-center gap-2.5"><Icon name={COST_ICON[k]} look="duo" className="text-pine" />{tx(COST[k])}</dt><dd className="font-semibold tabular-nums">{price(costs[k])}</dd>
          <span className="col-span-2 h-2 rounded-full bg-sand" aria-hidden="true"><span className="block h-full rounded-full bg-pine" style={{ width: `${(costs[k] / top) * 100}%` }} /></span>
        </div>
      ))}
    </dl>
  );
}
export { PARTS };
