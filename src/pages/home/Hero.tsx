import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { CitySelect, DateField, Icon, Picture, Stepper } from '../../components/ui.tsx';
import { isDemo } from '../../lib/data/index.ts';
import { people } from '../../lib/i18n.ts';
import { useScene } from '../../lib/motion.ts';
import { useStore } from '../../lib/store.tsx';

/** One photograph over the whole screen. While scrolling it draws itself in to a rounded frame. */
export function Hero() {
  const { t, lang, to } = useStore();
  const go = useNavigate();
  const [city, setCity] = useState('samarkand');
  const [date, setDate] = useState('');
  const [p, setP] = useState(2);
  const scene = useScene<HTMLElement>((x) => scene.current!.style.setProperty('--p', x.toFixed(4)));
  const title = t('O‘zbekistonni kashf eting', 'Откройте для себя Узбекистан', 'Discover Uzbekistan');
  const submit = (e: FormEvent) => { e.preventDefault(); void go(to(`/hotels/?${new URLSearchParams({ city, date, p: String(p) })}`)); };
  return (
    <section ref={scene} className="hero">
      <div className="hero-stage">
        <div className="hero-photo"><Picture photo="poiKalon" eager sizes="(max-width: 48rem) 160vw, 100vw" /></div>
        <div className="hero-text wrap">
          <h1 aria-label={title}>{title.split(' ').map((w, i) => <span key={i} aria-hidden="true"><span style={{ animationDelay: `${0.2 + i * 0.12}s` }}>{w}</span>{' '}</span>)}</h1>
          <p>{t('Yo‘l, turar joy, gid va tajribalar bitta rejada.', 'Дорога, жильё, гид и впечатления в одном плане.', 'Transport, stays, guides and experiences in one plan.')}</p>
          <form onSubmit={submit}>
            <CitySelect label={t('Qayerga', 'Куда', 'Where')} value={city} onChange={setCity} />
            <DateField label={t('Qachon', 'Когда', 'When')} value={date} onChange={setDate} />
            <div className="field max-md:hidden!"><span>{t('Kim bilan', 'Гости', 'Guests')}</span><Stepper value={p} onChange={setP} text={people(lang, p)} label={t('Mehmonlar', 'Гости', 'Guests')} /></div>
            <button className="btn btn-pine"><Icon name="search" /><span>{t('Joy topish', 'Найти', 'Search')}</span></button>
          </form>
          {isDemo && <small>{t('Demo: takliflar namunaviy, so‘rovlar hech kimga yuborilmaydi.', 'Демо: предложения примерные, заявки никому не отправляются.', 'Demo: offers are samples and requests are sent to nobody.')}</small>}
        </div>
      </div>
    </section>
  );
}
