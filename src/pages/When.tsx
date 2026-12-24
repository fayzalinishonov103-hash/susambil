import { MonthStrip, SEASON_COLOR } from '../components/MonthStrip.tsx';
import { A, Head, Icon, useCityName } from '../components/ui.tsx';
import { CITIES } from '../content/cities.ts';
import { CLIMATE, EVENTS, MONTHS, SEASON, SEASON_ICON, SEASON_NAME, SEASON_NOTE } from '../content/seasons.ts';
import { useQuery, useStore } from '../lib/store.tsx';

const APRIL = 3;
/** The tenth of the next such month, as the start of a plan. */
const nextStart = (m: number) => { const now = new Date(); const y = now.getFullYear() + (m <= now.getMonth() ? 1 : 0); return `${y}-${String(m + 1).padStart(2, '0')}-10`; };

export function When() {
  const { t, tx } = useStore();
  const city = useCityName();
  const [q, , awake] = useQuery();
  const asked = Number(q.get('m')) - 1;
  const m = asked in MONTHS ? asked : awake ? new Date().getMonth() : APRIL;
  const season = SEASON[m];
  const events = EVENTS.filter((e) => e.when.includes(m));
  const deg = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}°`;
  return (
    <>
      <Head title={t('Qachon borish', 'Когда ехать', 'When to go')} lead={t('Har oyning ob-havosi, bayramlari va maslahatlari.', 'Погода, праздники и советы на каждый месяц.', 'The weather, festivals and advice for every month.')} />
      <div className="wrap grid gap-7 py-5 md:gap-12 md:py-14">
        <MonthStrip current={m} />
        <section className="grid gap-4 md:grid-cols-[1fr_1fr] md:gap-12" aria-live="polite">
          <div><span className={`tag gap-1.5 px-2.5 py-1 ${SEASON_COLOR[season]}`}><Icon name={SEASON_ICON[season]} className="size-5!" />{tx(SEASON_NAME[season])}</span><h2 className="mt-2 md:text-6xl!">{tx(MONTHS[m])}</h2><p className="mt-3 max-w-[48ch] md:text-lg">{tx(SEASON_NOTE[season])}</p>
            <A to={awake ? `/planner/?start=${nextStart(m)}` : '/planner/'} className="btn btn-gold mt-5"><Icon name="route" />{t('Shu oyga reja tuzish', 'План на этот месяц', 'Plan for this month')}</A></div>
          <div><h3>{t('O‘rtacha harorat', 'Средняя температура', 'Average temperature')}</h3>
            <table className="mt-2 w-full text-left"><thead className="text-[0.9rem] text-mute"><tr><th scope="col" className="py-1 font-normal">{t('Shahar', 'Город', 'City')}</th><th scope="col" className="font-normal">{t('Kunduzi', 'Днём', 'Day')}</th><th scope="col" className="font-normal">{t('Kechasi', 'Ночью', 'Night')}</th></tr></thead>
              <tbody>{CITIES.filter((c) => CLIMATE[c.id]).map((c) => <tr key={c.id} className="border-t border-line"><th scope="row" className="py-2 font-medium"><A to={`/destinations/${c.id}/`} className="hover:text-pine hover:underline">{tx(c.name)}</A></th><td className="font-display text-2xl">{deg(CLIMATE[c.id]!.high[m])}</td><td className="text-mute">{deg(CLIMATE[c.id]!.low[m])}</td></tr>)}</tbody></table>
            <p className="mt-2 text-[0.9rem] text-mute">{t('1991–2020 yillar o‘rtachasi, jonli ob-havo emas. Xiva uchun Urganch, Mo‘ynoq uchun Nukus ma’lumoti.', 'Среднее за 1991–2020 годы, это не прогноз. Для Хивы взяты данные Ургенча, для Муйнака Нукуса.', 'Averages for 1991–2020, not a forecast. Khiva uses Urgench data and Muynak uses Nukus.')}</p></div>
        </section>
        <section><h2>{t('Bayram va festivallar', 'Праздники и фестивали', 'Holidays and festivals')}</h2>
          {events.length ? <ul className="mt-4 grid gap-x-10 md:grid-cols-2">{events.map((e) => <li key={e.name.en} className="border-t border-line py-4"><h3 className="flex gap-2.5"><Icon name="party" look="duo" className="text-pine" />{tx(e.name)}</h3><p className="mt-1 text-mute">{tx(e.place)}{e.note && `. ${tx(e.note)}`}</p>{e.city && <A to={`/hotels/?city=${e.city}`} className="link mt-1 inline-block py-1.5">{t('Turar joy', 'Жильё', 'Places to stay')}: {city(e.city)}</A>}</li>)}</ul>
            : <p className="mt-3">{t('Bu oyda yirik festival belgilanmagan.', 'В этом месяце крупных фестивалей не отмечено.', 'We have no major festival listed for this month.')}</p>}
          <p className="mt-4 text-[0.95rem] text-mute">{t('Festival oylari 2026-yilgi taqvim bo‘yicha. Kunlar har yili o‘zgaradi, borishdan oldin tekshiring.', 'Месяцы фестивалей указаны по календарю 2026 года. Даты меняются каждый год, проверьте перед поездкой.', 'Festival months follow the 2026 calendar. Dates change every year, so check before you go.')}</p></section>
      </div>
    </>
  );
}
