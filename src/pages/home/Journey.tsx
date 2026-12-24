import { useRef, useState } from 'react';
import { A, Icon, Picture } from '../../components/ui.tsx';
import { cityById, type CityId } from '../../content/cities.ts';
import type { PhotoKey } from '../../content/photos.ts';
import { hours, nights } from '../../lib/i18n.ts';
import { useScene } from '../../lib/motion.ts';
import { route } from '../../lib/plan.ts';
import { useStore } from '../../lib/store.tsx';

const STOPS: [CityId, PhotoKey, string][] = [['tashkent', 'hazratiImam', '50% 50%'], ['samarkand', 'shahiZinda', '50% 40%'], ['bukhara', 'lyabiHauz', '60% 40%'], ['khiva', 'khivaDusk', '55% 60%']];
const LEGS = STOPS.map(([id], i) => (i ? route(STOPS[i - 1][0], id, 2)[0] : null));

/** The classic route, one city per screen. Scrolling opens each city through an arch and moves the train along the line. */
export function Journey() {
  const { t, tx, lang } = useStore();
  const [at, setAt] = useState(0), [quiet, setQuiet] = useState(false);
  const panels = useRef<(HTMLElement | null)[]>([]), line = useRef<HTMLSpanElement>(null);
  const last = STOPS.length - 1;
  const scene = useScene<HTMLElement>((p) => {
    const x = p * (last + 0.25);
    panels.current.forEach((el, i) => {
      if (!el) return;
      const open = i ? Math.min(1, Math.max(0, (x - i + 0.7) / 0.55)) : 1, e = 1 - (1 - open) ** 2, shut = 1 - e;
      el.style.visibility = open ? 'visible' : 'hidden';
      el.style.clipPath = open < 1 ? `inset(${shut * 78}% ${shut * 36}% 0 ${shut * 36}% round ${shut * 45}vw ${shut * 45}vw 0 0)` : 'none';
      (el.firstElementChild as HTMLElement).style.transform = `scale(${1.22 - 0.22 * e + Math.max(0, Math.min(1, x - i)) * 0.06})`;
    });
    if (line.current) line.current.style.transform = `scaleX(${Math.min(1, x / last)})`;
    const now = Math.min(last, Math.max(0, Math.floor(x + 0.4)));
    setAt(now); setQuiet(now < last && x > now + 0.28); // the old name leaves before the next arch opens over it
  });
  const jump = (i: number) => { const el = scene.current!; window.scrollTo({ top: el.offsetTop + ((el.offsetHeight - innerHeight) * i) / (last + 0.25), behavior: 'smooth' }); };
  return (
    <section ref={scene} className="journey" aria-label={t('To‘rt shahar, bitta yo‘l', 'Четыре города, одна дорога', 'Four cities, one road')}>
      <div className="journey-stage">
        {STOPS.map(([id, photo, pos], i) => {
          const c = cityById(id)!, leg = LEGS[i];
          return (
            <article key={id} ref={(el) => { panels.current[i] = el; }} className={`journey-city ${at === i && !quiet ? 'is-on' : ''}`}>
              <div className="journey-photo"><Picture photo={photo} sizes="100vw" alt={false} className={`[object-position:var(--at)]`} /><style>{`.journey-city:nth-of-type(${i + 1}){--at:${pos}}`}</style></div>
              <div className="journey-text wrap">
                <p>{leg ? <><Icon name="train" />{hours(lang, leg.hours)}</> : t('Yo‘l boshi', 'Начало пути', 'Where it starts')}</p>
                <h2><A to={`/destinations/${id}/`}>{tx(c.name)}</A></h2>
                <p>{tx(c.tagline)}</p>
                <A to={`/destinations/${id}/`} className="btn btn-glass">{nights(lang, c.nights)} <Icon name="arrow" /></A>
              </div>
            </article>
          );
        })}
        <nav className="journey-line wrap" aria-label={t('Shaharlar', 'Города', 'Cities')}><i><span ref={line} /></i>{STOPS.map(([id], i) => <button key={id} type="button" aria-current={at === i ? 'step' : undefined} onClick={() => jump(i)}>{tx(cityById(id)!.name)}</button>)}</nav>
      </div>
    </section>
  );
}
