import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import clouds from '../../assets/clouds.webp?url';
import cut from '../../assets/bukhara-cut.webp?url';
import { A, CitySelect, DateField, Icon, Stepper } from '../../components/ui.tsx';
import { isDemo } from '../../lib/data/index.ts';
import { people } from '../../lib/i18n.ts';
import { useScene } from '../../lib/motion.ts';
import { useStore } from '../../lib/store.tsx';

/** The country's name stands between the sky and the minaret; each layer moves at its own speed. */
export function Hero() {
  const { t, lang, to } = useStore();
  const go = useNavigate();
  const [city, setCity] = useState('samarkand');
  const [date, setDate] = useState('');
  const [p, setP] = useState(2);
  const scene = useScene<HTMLElement>((x) => scene.current!.style.setProperty('--p', x.toFixed(4)));
  const word = t('O‘zbekiston', 'Узбекистан', 'Uzbekistan');
  const submit = (e: FormEvent) => { e.preventDefault(); void go(to(`/hotels/?${new URLSearchParams({ city, date, p: String(p) })}`)); };
  return (
    <section ref={scene} className="hero">
      <div className="hero-stage">
        <div className="hero-sky" /><div className="hero-dusk" /><div className="hero-sun" />
        <div className="hero-clouds" style={{ backgroundImage: `url(${clouds})` }} />
        <h1 aria-label={word}><span aria-hidden="true">{[...word].map((c, i) => <span key={i} style={{ animationDelay: `${0.25 + i * 0.045}s` }}>{c}</span>)}</span></h1>
        <img className="hero-cut" src={cut} alt={t('Kalon minorasi va masjidi, Buxoro', 'Минарет и мечеть Калян, Бухара', 'Kalon minaret and mosque, Bukhara')} width={800} height={486} fetchPriority="high" />
        <div className="hero-ground" />
        <div className="hero-text wrap">
          <p>{t('Butun safaringiz bitta rejada', 'Всё путешествие в одном плане', 'Your whole journey in one plan')}</p>
          <form onSubmit={submit}>
            <CitySelect label={t('Qayerga', 'Куда', 'Where')} value={city} onChange={setCity} />
            <DateField label={t('Qachon', 'Когда', 'When')} value={date} onChange={setDate} />
            <div className="field max-md:hidden!"><span>{t('Kim bilan', 'Гости', 'Guests')}</span><Stepper value={p} onChange={setP} text={people(lang, p)} label={t('Mehmonlar', 'Гости', 'Guests')} /></div>
            <button className="btn btn-gold"><Icon name="search" />{t('Joy topish', 'Найти', 'Search')}</button>
          </form>
          {isDemo && <small>{t('Demo: takliflar namunaviy, so‘rovlar hech kimga yuborilmaydi.', 'Демо: предложения примерные, заявки никому не отправляются.', 'Demo: offers are samples and requests are sent to nobody.')}</small>}
        </div>
      </div>
      <A to="/planner/" className="sr-only">{t('Safarni rejalash', 'Спланировать поездку', 'Plan my trip')}</A>
    </section>
  );
}
