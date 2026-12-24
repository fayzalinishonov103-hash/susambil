import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { CostList, PARTS } from '../components/Costs.tsx';
import { RouteMap } from '../components/RouteMap.tsx';
import { A, Chips, CityPicture, Field, Head, Icon, Notice, Stepper, today, useCityName } from '../components/ui.tsx';
import { CITIES, CITY_IDS, cityById, type CityId } from '../content/cities.ts';
import { COST, INTEREST, LEVEL, SUB } from '../content/labels.ts';
import { getApi } from '../lib/data/index.ts';
import { days as daysText, hours, nights, people, dayMonth } from '../lib/i18n.ts';
import { UZS_LABEL } from '../lib/money.ts';
import { UZS_PER_USD, buildPlan, decodeStops, encodeStops, type Level, type Stop } from '../lib/plan.ts';
import { estimate, countable } from '../lib/price.ts';
import { useQuery, useStore } from '../lib/store.tsx';
import { INTERESTS, servicesFor, suggest, type Interest } from '../lib/suggest.ts';

const LEVELS: Level[] = ['budget', 'mid', 'high'];
const dayDate = (start: string, n: number) => { const d = new Date(`${start}T12:00`); d.setDate(d.getDate() + n - 1); return d; };
const iso = (d: Date) => d.toLocaleDateString('en-CA');

/** Budget typed in the visitor's own currency, kept in dollars. */
function BudgetField({ usd, onChange, label, hint }: { usd: number | null; onChange: (v: number | null) => void; label: string; hint?: string }) {
  const { currency, lang } = useStore();
  const rate = currency === 'UZS' ? UZS_PER_USD : 1;
  return <Field label={`${label} (${currency === 'USD' ? '$' : UZS_LABEL[lang]})`} hint={hint} type="number" inputMode="numeric" min={0} step={currency === 'UZS' ? 100000 : 10} value={usd === null ? '' : Math.round(usd * rate)} onChange={(e) => onChange(e.target.value === '' ? null : Math.max(0, Number(e.target.value)) / rate)} />;
}

export function Planner() {
  const { t, tx, lang, price, listings, addToTrip, user, say, explain, to } = useStore();
  const city = useCityName();
  const go = useNavigate();
  const [q, , awake] = useQuery();
  const [length, setLength] = useState(7);
  const [ppl, setPpl] = useState(2);
  const [wants, setWants] = useState<Interest[]>(['history', 'food']);
  const [level, setLevel] = useState<Level>('mid');
  const [guide, setGuide] = useState(false);
  const [budget, setBudget] = useState<number | null>(null);
  const [start, setStart] = useState('');
  const [own, setOwn] = useState<Stop[] | null>(null);

  useEffect(() => { // a shared link, a ready route or the search on the home page
    if (!awake) return;
    const stops = decodeStops(q.get('s'));
    if (stops.length) setOwn(stops);
    if (q.get('days')) setLength(Math.min(21, Math.max(2, Number(q.get('days')) || 7)));
    if (q.get('p')) setPpl(Math.min(20, Math.max(1, Number(q.get('p')) || 2)));
    if (q.get('i')) setWants(INTERESTS.filter((i) => q.get('i')!.split(',').includes(i)));
    if (LEVELS.includes(q.get('l') as Level)) setLevel(q.get('l') as Level);
    if (q.get('g')) setGuide(q.get('g') === '1');
    if (/^\d{4}-\d\d-\d\d$/.test(q.get('start') ?? '')) setStart(q.get('start')!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awake]);

  const s = useMemo(() => {
    if (!own) return suggest({ days: length, interests: wants, level, people: ppl, guide, budget });
    const plan = buildPlan(own, { people: ppl, level, guide });
    return { plan, stops: plan.stops, level, fits: budget === null || plan.costs.total <= budget };
  }, [own, length, wants, level, ppl, guide, budget]);
  const { plan } = s;
  const picks = useMemo(() => servicesFor(plan, listings, s.level, guide, wants), [plan, listings, s.level, guide, wants]);
  const wish = <T,>(set: (v: T) => void) => (v: T) => { setOwn(null); set(v); };
  const change = (id: CityId, n: number) => setOwn(n < 1 ? plan.stops.filter((x) => x.city !== id) : plan.stops.some((x) => x.city === id) ? plan.stops.map((x) => (x.city === id ? { ...x, nights: n } : x)) : [...plan.stops, { city: id, nights: n }]);
  const link = `/planner/?s=${encodeStops(plan.stops)}&p=${ppl}&l=${s.level}&g=${guide ? 1 : 0}&i=${wants.join(',')}${start && `&start=${start}`}`;
  const title = plan.stops.map((x) => city(x.city)).join(', ');

  const save = async () => {
    if (!user) return void go(to(`/login/?next=${encodeURIComponent(link)}`));
    try { await (await getApi()).saveItinerary({ title, stops: plan.stops, people: ppl, level: s.level, guide }); say(t('Reja kabinetingizga saqlandi', 'План сохранён в кабинете', 'Plan saved to your dashboard')); } catch (e) { say(explain(e)); }
  };
  const share = async () => { try { await navigator.clipboard.writeText(import.meta.env.VITE_ROUTER === 'hash' ? `${location.href.split('#')[0]}#${to(link)}` : location.origin + to(link)); say(t('Havola nusxalandi', 'Ссылка скопирована', 'Link copied')); } catch { say(t('Havolani nusxalab bo‘lmadi', 'Не удалось скопировать ссылку', 'Could not copy the link')); } };
  const take = () => {
    addToTrip(picks.map((x) => ({ listing_id: x.listing.id, qty: countable(x.listing) ? x.qty : 1, people: ppl, start_date: start ? iso(dayDate(start, x.day)) : null })));
    void go(to('/trip/'));
  };

  return (
    <>
      <Head title={t('Aqlli sayohat rejasi', 'Умный план поездки', 'Smart travel planner')} lead={t('Qiziqish, muddat va byudjetni kiriting. Kunma-kun marshrut, xarajat va mos xizmatlar shu zahoti chiqadi.', 'Укажите интересы, срок и бюджет. Маршрут по дням, расходы и подходящие услуги появятся сразу.', 'Enter your interests, dates and budget. A day-by-day route, its cost and matching services appear at once.')} />
      <div className="wrap grid gap-8 py-8 md:py-12 lg:grid-cols-[21rem_1fr] lg:items-start lg:gap-12">
        <form className="no-print grid gap-6 rounded-xl bg-sand-soft p-5 lg:sticky lg:top-24" onSubmit={(e) => e.preventDefault()}>
          <div className="field"><span>{t('Nimani yoqtirasiz', 'Что вам интересно', 'What do you enjoy')}</span><Chips label={t('Qiziqishlar', 'Интересы', 'Interests')} options={INTERESTS.map((i) => [i, tx(INTEREST[i])])} value={wants} onChange={wish((i: Interest) => setWants((w) => (w.includes(i) ? w.filter((x) => x !== i) : [...w, i])))} /></div>
          <div className="flex flex-wrap gap-x-8 gap-y-5">
            <div className="field"><span>{t('Necha kun', 'Сколько дней', 'How many days')}</span><Stepper value={own ? plan.days.length : length} onChange={wish(setLength)} min={2} max={21} text={daysText(lang, own ? plan.days.length : length)} label={t('Necha kun', 'Сколько дней', 'How many days')} /></div>
            <div className="field"><span>{t('Necha kishi', 'Сколько человек', 'How many people')}</span><Stepper value={ppl} onChange={setPpl} text={people(lang, ppl)} label={t('Necha kishi', 'Сколько человек', 'How many people')} /></div>
          </div>
          <div className="field"><span>{t('Qulaylik', 'Уровень комфорта', 'Comfort')}</span><Chips label={t('Qulaylik', 'Уровень комфорта', 'Comfort')} options={LEVELS.map((l) => [l, tx(LEVEL[l])])} value={level} onChange={setLevel} /></div>
          <div className="field"><span>{t('Sayohat turi', 'Формат поездки', 'Kind of trip')}</span><Chips label={t('Sayohat turi', 'Формат поездки', 'Kind of trip')} options={[['solo', t('Mustaqil', 'Самостоятельно', 'Independent')], ['guided', t('Gid bilan', 'С гидом', 'With a guide')]]} value={guide ? 'guided' : 'solo'} onChange={(v) => setGuide(v === 'guided')} /></div>
          <BudgetField usd={budget} onChange={setBudget} label={t('Umumiy byudjet', 'Общий бюджет', 'Total budget')} hint={t('Ixtiyoriy. Hammaga birga.', 'Необязательно. На всех вместе.', 'Optional. For everyone together.')} />
          <Field label={t('Boshlanish sanasi', 'Дата начала', 'Start date')} type="date" min={today()} value={start} onChange={(e) => setStart(e.target.value)} />
        </form>

        <div className="grid gap-10">
          <section className="overflow-hidden rounded-xl bg-pine text-white" aria-live="polite">
            <div className="px-5 pt-6 md:px-8"><h2>{title || t('Shahar tanlang', 'Выберите город', 'Choose a city')}</h2>
              <p className="mt-2 text-lg">{daysText(lang, plan.days.length)}, {people(lang, ppl)}. {t('Taxminan', 'Примерно', 'About')} <strong className="text-sand">{price(plan.costs.low)} – {price(plan.costs.high)}</strong></p></div>
            <RouteMap days={plan.days} chosen={plan.stops.map((x) => x.city)} pick={(id) => change(id, plan.stops.some((x) => x.city === id) ? 0 : cityById(id)!.nights)} />
          </section>
          {!s.fits && <Notice bad>{t('Bu shartlar byudjetga sig‘madi. Eng tejamkor hisob', 'В бюджет не уложиться. Самый экономный вариант', 'This does not fit your budget. The lowest estimate is')} {price(plan.costs.total)}. {t('Kunlarni qisqartirib ko‘ring.', 'Попробуйте сократить число дней.', 'Try fewer days.')}</Notice>}
          {s.fits && s.level !== level && <Notice>{t('Byudjetga sig‘ishi uchun qulaylik darajasi tushirildi', 'Чтобы уложиться в бюджет, мы снизили уровень комфорта', 'To fit your budget we lowered the comfort level')}: {tx(LEVEL[s.level])}.</Notice>}

          <section className="no-print"><h2 className="text-3xl!">{t('Shaharlarni o‘zgartirish', 'Изменить города', 'Adjust the stops')}</h2>
            <ul className="mt-4 grid gap-3">{plan.stops.map((x) => <li key={x.city} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3"><strong className="text-lg font-semibold">{city(x.city)}</strong><span className="flex items-center gap-2"><Stepper value={x.nights} onChange={(n) => change(x.city, n)} max={7} text={nights(lang, x.nights)} label={city(x.city)} /><button type="button" className="grid size-11 place-items-center" aria-label={`${t('Olib tashlash', 'Убрать', 'Remove')}: ${city(x.city)}`} onClick={() => change(x.city, 0)}><Icon name="close" /></button></span></li>)}</ul>
            <div className="mt-4 flex flex-wrap gap-2">{CITY_IDS.filter((id) => !plan.stops.some((x) => x.city === id)).map((id) => <button key={id} type="button" className="chip" onClick={() => change(id, cityById(id)!.nights)}>+ {city(id)}</button>)}</div>
          </section>

          <section><h2>{t('Kunma-kun', 'По дням', 'Day by day')}</h2>
            <ol className="mt-6">
              {plan.days.map((d) => (
                <li key={d.n} className="relative grid grid-cols-[3.5rem_1fr] gap-4 pb-9 before:absolute before:top-3 before:bottom-0 before:left-[1.7rem] before:w-px before:bg-gold last:before:hidden md:grid-cols-[3.5rem_1fr_11rem] md:gap-6">
                  <span className="relative grid size-14 place-items-center rounded-full bg-pine font-display text-2xl text-white">{d.n}</span>
                  <div>
                    <p className="text-mute">{city(d.city)}{start && `, ${dayMonth(lang, dayDate(start, d.n))}`}</p>
                    {d.legs.map((l, i) => <p key={i} className="my-1.5 flex items-center gap-2 font-medium text-pine"><Icon name={l.mode} />{city(l.from)} – {city(l.to)}, {hours(lang, l.hours)}</p>)}
                    <h3>{d.kind === 'return' ? t('Toshkentga qaytish', 'Возвращение в Ташкент', 'Back to Tashkent') : d.plan ? tx(d.plan.title) : t('Erkin kun', 'Свободный день', 'A free day')}</h3>
                    <p className="mt-1.5 max-w-[60ch]">{d.kind === 'return' ? t('Uchish yoki poyezd vaqtiga yarim kun zaxira qoldiring.', 'Оставьте полдня запаса до вылета или поезда.', 'Leave half a day in hand before your flight or train.') : d.plan ? tx(d.plan.text) : t('Dam olish, bozor yoki quyidagi tajribalardan biri uchun.', 'Для отдыха, базара или одного из впечатлений ниже.', 'For rest, the bazaar or one of the experiences below.')}</p>
                  </div>
                  {d.kind === 'stay' && (d.n === 1 || plan.days[d.n - 2]?.city !== d.city) && <div className="hidden aspect-[4/3] self-start overflow-hidden rounded-lg md:block"><CityPicture city={d.city} alt={false} sizes="12rem" /></div>}
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-6 rounded-xl bg-sand-soft p-6 md:p-8"><h2 className="text-3xl!">{t('Taxminiy xarajat', 'Примерные расходы', 'Estimated cost')}</h2><CostList costs={plan.costs} />
            <p className="flex items-baseline justify-between border-t border-line pt-4 text-lg"><span>{t('Jami', 'Итого', 'Total')}</span><strong className="font-display text-3xl font-normal">{price(plan.costs.total)}</strong></p>
            <p className="text-[0.95rem] text-mute">{t('O‘rtacha narxlar bo‘yicha hisob, xalqaro aviachipta kirmaydi.', 'Расчёт по средним ценам, без международных перелётов.', 'Based on average prices. International flights are not included.')} <A to="/budget/" className="link">{t('Darajalarni solishtirish', 'Сравнить уровни', 'Compare levels')}</A></p></section>

          {picks.length > 0 && <section className="no-print"><h2>{t('Rejaga mos xizmatlar', 'Услуги для этого плана', 'Services for this plan')}</h2>
            <ul className="mt-5">{picks.map((x, i) => { const sum = estimate(x.listing.price, x.listing.unit, x.qty, ppl); return <li key={i} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-3"><span><strong className="font-semibold">{tx(x.listing.name)}</strong> <span className="text-mute">{x.listing.to ? `${city(x.listing.city)} – ${city(x.listing.to)}` : `${tx(SUB[x.listing.sub])}, ${city(x.listing.city)}`}</span></span><span className="font-semibold">{sum === null ? t('so‘rov bo‘yicha', 'по запросу', 'on request') : price(sum)}</span></li>; })}</ul>
            <div className="mt-6 flex flex-wrap gap-3"><button type="button" className="btn btn-gold" onClick={take}><Icon name="bag" />{t('Hammasini safarga qo‘shish', 'Добавить всё в поездку', 'Add everything to my trip')}</button></div></section>}

          <div className="no-print flex flex-wrap gap-3 border-t border-line pt-6">
            <button type="button" className="btn btn-pine" onClick={() => void save()}>{t('Rejani saqlash', 'Сохранить план', 'Save this plan')}</button>
            <button type="button" className="btn btn-line" onClick={() => void share()}>{t('Havolani nusxalash', 'Скопировать ссылку', 'Copy link')}</button>
            <button type="button" className="btn btn-line" onClick={() => window.print()}>{t('Chop etish', 'Печать', 'Print')}</button>
          </div>
          <section className="no-print rounded-xl border border-gold p-6 md:p-8"><h2 className="text-3xl!">{t('Mutaxassis tuzgan premium reja', 'Премиум-план от специалиста', 'A premium plan built by an expert')}</h2><p className="mt-2 max-w-[56ch]">{t('Oila, guruh yoki alohida xohishlar uchun marshrutni mutaxassis siz bilan birga tuzadi.', 'Для семьи, группы или особых пожеланий маршрут составит специалист вместе с вами.', 'For families, groups or special wishes, an expert builds the route together with you.')}</p><A to="/contact/?topic=premium" className="btn btn-line mt-5">{t('Premium reja so‘rash', 'Запросить премиум-план', 'Ask for a premium plan')}</A></section>
        </div>
      </div>
    </>
  );
}

export function Budget() {
  const { t, tx, lang, price } = useStore();
  const [length, setLength] = useState(7);
  const [ppl, setPpl] = useState(2);
  const [guide, setGuide] = useState(false);
  const [budget, setBudget] = useState<number | null>(1500);
  const wants: Interest[] = ['history', 'food'];
  const plans = LEVELS.map((level) => suggest({ days: length, interests: wants, level, people: ppl, guide, budget: null }));
  const best = budget === null ? -1 : plans.findLastIndex((x) => x.plan.costs.total <= budget);
  const share = (i: number) => `/planner/?s=${encodeStops(plans[i].stops)}&p=${ppl}&l=${LEVELS[i]}&g=${guide ? 1 : 0}`;
  return (
    <>
      <Head title={t('Aqlli byudjet', 'Умный бюджет', 'Smart budget')} lead={t('Safar qancha turishini oldindan biling va uch darajani yonma-yon solishtiring.', 'Узнайте стоимость поездки заранее и сравните три уровня рядом.', 'Know what the trip will cost and compare three levels side by side.')} />
      <div className="wrap grid gap-8 py-8 md:py-12">
        <form className="grid items-end gap-5 rounded-xl bg-sand-soft p-5 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(e) => e.preventDefault()}>
          <BudgetField usd={budget} onChange={setBudget} label={t('Byudjetingiz', 'Ваш бюджет', 'Your budget')} />
          <div className="field"><span>{t('Muddat', 'Срок', 'Length')}</span><Stepper value={length} onChange={setLength} min={2} max={21} text={daysText(lang, length)} label={t('Muddat', 'Срок', 'Length')} /></div>
          <div className="field"><span>{t('Sayohatchilar', 'Путешественники', 'Travellers')}</span><Stepper value={ppl} onChange={setPpl} text={people(lang, ppl)} label={t('Sayohatchilar', 'Путешественники', 'Travellers')} /></div>
          <Chips label={t('Gid', 'Гид', 'Guide')} value={guide ? 'yes' : 'no'} onChange={(v) => setGuide(v === 'yes')} options={[['no', t('Gidsiz', 'Без гида', 'No guide')], ['yes', t('Gid bilan', 'С гидом', 'With a guide')]]} />
        </form>
        <Notice>{budget === null ? t('Byudjetni kiriting, mos darajani ko‘rsatamiz.', 'Введите бюджет, и мы покажем подходящий уровень.', 'Enter a budget and we will show the level that fits.') : best < 0 ? t('Bu byudjet eng tejamkor hisobdan ham kam. Kunlarni qisqartiring yoki byudjetni oshiring.', 'Это меньше самого экономного расчёта. Сократите срок или увеличьте бюджет.', 'This is below the lowest estimate. Shorten the trip or raise the budget.') : <>{t('Byudjetingizga mos daraja', 'Вам подходит уровень', 'The level that fits your budget')}: <strong>{tx(LEVEL[LEVELS[best]])}</strong>. {t('Yana', 'Останется', 'You keep')} {price(budget - plans[best].plan.costs.total)}{t(' qoladi.', '.', '.')}</>}</Notice>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t('Darajalarni solishtirish', 'Сравнение уровней', 'Level comparison')}>
          <table className="w-full min-w-[40rem] text-left">
            <thead><tr><td />{LEVELS.map((l, i) => <th key={l} scope="col" className={`p-4 font-display text-2xl font-normal ${i === best ? 'rounded-t-xl bg-pine text-white' : ''}`}>{tx(LEVEL[l])}</th>)}</tr></thead>
            <tbody>
              {PARTS.filter((k) => plans[0].plan.costs[k] > 0).map((k) => <tr key={k} className="border-t border-line"><th scope="row" className="py-3 pr-4 font-medium">{tx(COST[k])}</th>{plans.map((x, i) => <td key={i} className={`p-4 tabular-nums ${i === best ? 'bg-pine text-white' : ''}`}>{price(x.plan.costs[k])}</td>)}</tr>)}
              <tr className="border-t-2 border-pine text-lg font-semibold"><th scope="row" className="py-3 pr-4">{t('Jami', 'Итого', 'Total')}</th>{plans.map((x, i) => <td key={i} className={`p-4 tabular-nums ${i === best ? 'bg-pine text-white' : ''}`}>{price(x.plan.costs.total)}</td>)}</tr>
              <tr><td />{plans.map((_, i) => <td key={i} className={`p-4 ${i === best ? 'rounded-b-xl bg-pine' : ''}`}><A to={share(i)} className={`btn btn-sm ${i === best ? 'btn-gold' : 'btn-line'}`}>{t('Rejani ochish', 'Открыть план', 'Open plan')}</A></td>)}</tr>
            </tbody>
          </table>
        </div>
        <p className="max-w-[70ch] text-mute">{t('Hisob marshrut', 'Расчёт для маршрута', 'Calculated for the route')} {plans[0].stops.map((x) => tx(CITIES.find((c) => c.id === x.city)!.name)).join(', ')} {t('uchun, o‘rtacha narxlar bilan.', 'по средним ценам.', 'at average prices.')} {t('Transport uch darajada ham bir xil: ekonom poyezd va avtomobil.', 'Транспорт на всех уровнях один: эконом-поезд и автомобиль.', 'Transport is the same at every level: economy trains and cars.')}</p>
      </div>
    </>
  );
}
