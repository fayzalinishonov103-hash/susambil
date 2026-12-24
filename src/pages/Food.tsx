import { A, Chips, Head, Picture, useCityName } from '../components/ui.tsx';
import type { CityId } from '../content/cities.ts';
import { DISHES, MANNERS } from '../content/food.ts';
import { PHOTOS } from '../content/photos.ts';
import { useQuery, useStore } from '../lib/store.tsx';

export function Food() {
  const { t, tx } = useStore();
  const city = useCityName();
  const [q, set] = useQuery();
  const at = q.get('at') ?? '';
  const shown = DISHES.filter((d) => !at || (at === 'green' ? d.green : d.where === at));
  const places = [...new Set(DISHES.flatMap((d) => d.where ?? []))] as CityId[];
  return (
    <>
      <Head title={t('Nima yeyish kerak', 'Что попробовать', 'What to eat')} lead={t('Har shaharning o‘z taomi bor. Qayerda va qachon tatib ko‘rishni shu yerdan bilasiz.', 'В каждом городе своё блюдо. Здесь видно, где и когда его пробовать.', 'Every city has a dish of its own. Here is where and when to try each one.')} />
      <div className="wrap grid gap-7 pt-6 pb-14 md:pt-8 md:pb-24 lg:grid-cols-[1fr_1.9fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="aspect-[16/9] overflow-hidden rounded-2xl lg:aspect-[4/5] lg:max-h-[calc(100vh-14rem)] lg:w-full"><Picture photo={PHOTOS.spices} eager sizes="(max-width: 64rem) 94vw, 26rem" /></div>
          <A to="/tours/?sub=food" className="btn btn-line mt-4 w-full">{t('Pishirishni o‘rganish va taom sayrlari', 'Кулинарные уроки и гастропрогулки', 'Cooking classes and food walks')}</A>
        </div>
        <div className="min-w-0">
          <Chips label={t('Saralash', 'Показать', 'Show')} value={at} onChange={(v) => set({ at: v })} options={[['', t('Hammasi', 'Все', 'All')], ['green', t('Go‘shtsiz', 'Без мяса', 'Meatless')], ...places.map((c): [string, string] => [c, city(c)])]} />
          <ul className="mt-3 md:mt-5">{shown.map((d) => (
            <li key={d.id} className="grid gap-x-8 gap-y-1 border-b border-line py-5 last:border-0 md:grid-cols-[1fr_1.7fr] md:py-6">
              <div><h2 className="text-xl!">{tx(d.name)}</h2><p className="mt-1 text-[0.92rem] text-mute">{d.where ? <A to={`/destinations/${d.where}/`} className="hover:text-ink hover:underline">{city(d.where)}</A> : t('Butun mamlakat', 'По всей стране', 'All over the country')}{d.green && ` · ${t('go‘shtsiz', 'без мяса', 'meatless')}`}</p></div>
              <div><p>{tx(d.text)}</p>{d.when && <p className="mt-1 text-[0.92rem] text-pine">{tx(d.when)}</p>}</div>
            </li>
          ))}</ul>
          <section className="mt-8 rounded-2xl bg-sand-soft p-5 md:p-8"><h2>{t('Dasturxon odobi', 'За столом', 'Table manners')}</h2><ul className="mt-3 grid gap-x-10 gap-y-3 sm:grid-cols-2">{MANNERS.map((m) => <li key={m.en}>{tx(m)}</li>)}</ul></section>
        </div>
      </div>
    </>
  );
}
