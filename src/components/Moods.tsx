import { useState } from 'react';
import { INTEREST, INTEREST_ICON } from '../content/labels.ts';
import type { PhotoKey } from '../content/photos.ts';
import type { L } from '../lib/i18n.ts';
import { useStore } from '../lib/store.tsx';
import type { Interest } from '../lib/suggest.ts';
import { A, Icon, Picture } from './ui.tsx';

const MOODS: { id: Interest; photo: PhotoKey; text: L }[] = [
  { id: 'history', photo: 'poiKalon', text: { uz: 'Minoralar, madrasalar va ming yillik ko‘chalar.', ru: 'Минареты, медресе и улицы, которым тысяча лет.', en: 'Minarets, madrasas and streets a thousand years old.' } },
  { id: 'nature', photo: 'chimganSunset', text: { uz: 'Tog‘da quyosh botishi, cho‘lda yulduzli tun.', ru: 'Закат в горах и звёздная ночь в пустыне.', en: 'Sunset in the mountains, a starry night in the desert.' } },
  { id: 'food', photo: 'spices', text: { uz: 'Issiq non, ziravor hidi va qozondagi palov.', ru: 'Горячие лепёшки, запах специй и плов в казане.', en: 'Hot bread, the smell of spices and plov in the cauldron.' } },
  { id: 'craft', photo: 'khivaStall', text: { uz: 'Ipak, kulolchilik va yog‘och o‘ymakorligi usta qo‘lidan.', ru: 'Шёлк, керамика и резьба по дереву из рук мастера.', en: 'Silk, ceramics and carved wood straight from the maker.' } },
  { id: 'adventure', photo: 'camels', text: { uz: 'Tuyada Qizilqum bo‘ylab va o‘tovda bir kecha.', ru: 'Через Кызылкум на верблюдах и ночь в юрте.', en: 'Across the Kyzylkum by camel and a night in a yurt.' } },
];

/** One large photograph per interest. Choosing an interest changes the picture and starts a plan for it. */
export function Moods() {
  const { t, tx } = useStore();
  const [on, setOn] = useState<Interest>('history');
  const [seen, setSeen] = useState<Interest[]>(['history']);
  const mood = MOODS.find((m) => m.id === on)!;
  return (
    <section className="relative isolate flex min-h-[30rem] flex-col justify-end overflow-hidden bg-pine-deep text-white md:min-h-[44rem]">
      {MOODS.filter((m) => seen.includes(m.id)).map((m) => <div key={m.id} aria-hidden="true" className={`absolute inset-0 -z-10 transition-opacity duration-700 ${m.id === on ? '' : 'opacity-0'}`}><Picture photo={m.photo} alt={false} sizes="100vw" /></div>)}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-pine-deep via-pine-deep/55 to-pine-deep/10" />
      <div className="wrap pt-40 pb-7 md:pb-14">
        <h2 className="max-w-[16ch] md:text-6xl!">{t('Sizga qaysi O‘zbekiston yaqin?', 'Какой Узбекистан ваш?', 'Which Uzbekistan is yours?')}</h2>
        <p className="mt-2 min-h-13 max-w-[44ch] md:mt-4 md:min-h-0 md:text-xl" aria-live="polite">{tx(mood.text)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 md:mt-7" role="group" aria-label={t('Qiziqishlar', 'Интересы', 'Interests')}>
          {MOODS.map((m) => <button key={m.id} type="button" aria-pressed={m.id === on} onClick={() => { setOn(m.id); setSeen((s) => (s.includes(m.id) ? s : [...s, m.id])); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/60 bg-pine-deep/50 px-3.5 font-medium aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-pine-deep"><Icon name={INTEREST_ICON[m.id]} look={m.id === on ? 'duo' : 'line'} />{tx(INTEREST[m.id])}</button>)}
        </div>
        <A to={`/planner/?i=${on}`} className="btn mt-4 bg-white text-pine-deep hover:bg-sand md:mt-6"><Icon name="route" />{t('Shu mavzuda reja tuzish', 'План на эту тему', 'Plan a trip like this')}</A>
      </div>
    </section>
  );
}
