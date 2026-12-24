import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { CostList } from '../components/Costs.tsx';
import { RouteMap } from '../components/RouteMap.tsx';
import { A, Chips, CityPicture, DateField, Field, Head, Icon, Notice, Stepper, ThumbBar, useCityName } from '../components/ui.tsx';
import { CITY_IDS, cityById, type CityId } from '../content/cities.ts';
import { INTEREST, INTEREST_ICON, LEVEL, SUB } from '../content/labels.ts';
import { getApi } from '../lib/data/index.ts';
import { saveCalendar } from '../lib/calendar.ts';
import { days as daysText, hours, nights, people, dayMonth } from '../lib/i18n.ts';
import { UZS_LABEL } from '../lib/money.ts';
import { UZS_PER_USD, buildPlan, decodeStops, encodeStops, type Level, type Stop } from '../lib/plan.ts';
import { estimate, countable } from '../lib/price.ts';
import { useShare } from '../lib/share.ts';
import { useQuery, useStore } from '../lib/store.tsx';
import { INTERESTS, servicesFor, suggest, type Interest } from '../lib/suggest.ts';

const LEVELS: Level[] = ['budget', 'mid', 'high'];
const dayDate = (start: string, n: number) => { const d = new Date(`${start}T12:00`); d.setDate(d.getDate() + n - 1); return d; };
const iso = (d: Date) => d.toLocaleDateString('en-CA');

type View = 'days' | 'stops' | 'cost' | 'services';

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
  const share = useShare();
  const [q, , awake] = useQuery();
  const [length, setLength] = useState(7);
  const [ppl, setPpl] = useState(2);
  const [wants, setWants] = useState<Interest[]>(['history', 'food']);
  const [level, setLevel] = useState<Level>('mid');
  const [guide, setGuide] = useState(false);
  const [budget, setBudget] = useState<number | null>(null);
  const [start, setStart] = useState('');
  const [own, setOwn] = useState<Stop[] | null>(null);
  const [more, setMore] = useState(false);
  const [view, setView] = useState<View>('days'); // on a phone the result is split into tabs

  useEffect(() => { // a shared link, a ready route or the search on the home page
    if (!awake) return;
    const stops = decodeStops(q.get('s'));
    if (stops.length) setOwn(stops);
    if (q.get('days')) setLength(Math.min(21, Math.max(2, Number(q.get('days')) || 7)));
    if (q.get('p')) setPpl(Math.min(20, Math.max(1, Number(q.get('p')) || 2)));
    if (q.get('i')) setWants(INTERESTS.filter((i) => q.get('i')!.split(',').includes(i)));
    if (LEVELS.includes(q.get('l') as Level)) setLevel(q.get('l') as Level);
    if (q.get('g')) setGuide(q.get('g') === '1');
    if (q.get('view') === 'cost') { setView('cost'); setMore(true); }
    if (/^\d{4}-\d\d-\d\d$/.test(q.get('start') ?? '')) setStart(q.get('start')!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awake]);

  const s = useMemo(() => {
    if (!own) return suggest({ days: length, interests: wants, level, people: ppl, guide, budget });
    const plan = buildPlan(own, { people: ppl, level, guide });
    return { plan, stops: plan.stops, level, fits: budget === null || plan.costs.total <= budget };
  }, [own, length, wants, level, ppl, guide, budget]);
  const { plan } = s;
  const levels = LEVELS.map((l) => ({ level: l, total: buildPlan(plan.stops, { people: ppl, level: l, guide }).costs.total }));
  const picks = useMemo(() => servicesFor(plan, listings, s.level, guide, wants), [plan, listings, s.level, guide, wants]);
  const extra = more ? '' : 'max-lg:hidden';
  const on = (v: View) => (view === v ? '' : 'max-lg:not-print:hidden');
  const wish = <T,>(set: (v: T) => void) => (v: T) => { setOwn(null); set(v); };
  const change = (id: CityId, n: number) => setOwn(n < 1 ? plan.stops.filter((x) => x.city !== id) : plan.stops.some((x) => x.city === id) ? plan.stops.map((x) => (x.city === id ? { ...x, nights: n } : x)) : [...plan.stops, { city: id, nights: n }]);
  const link = `/planner/?s=${encodeStops(plan.stops)}&p=${ppl}&l=${s.level}&g=${guide ? 1 : 0}&i=${wants.join(',')}${start && `&start=${start}`}`;
  const title = plan.stops.map((x) => city(x.city)).join(', ');

  const save = async () => {
    if (!user) return void go(to(`/login/?next=${encodeURIComponent(link)}`));
    try { await (await getApi()).saveItinerary({ title, stops: plan.stops, people: ppl, level: s.level, guide }); say(t('Reja kabinetingizga saqlandi', 'План сохранён в кабинете', 'Plan saved to your dashboard')); } catch (e) { say(explain(e)); }
  };
  const take = () => {
    addToTrip(picks.map((x) => ({ listing_id: x.listing.id, qty: countable(x.listing) ? x.qty : 1, people: ppl, start_date: start ? iso(dayDate(start, x.day)) : null, day: x.day })));
    void go(to('/trip/'));
  };

  const calendar = () => {
    if (!start) { setMore(true); window.scrollTo({ top: 0, behavior: 'smooth' }); return say(t('Avval boshlanish sanasini tanlang', 'Сначала выберите дату начала', 'Pick a start date first')); }
    saveCalendar(plan.days.map((d) => ({
      day: iso(dayDate(start, d.n)), title: `${city(d.city)}: ${d.kind === 'return' ? t('Toshkentga qaytish', 'Возвращение в Ташкент', 'Back to Tashkent') : d.plan ? tx(d.plan.title) : t('Erkin kun', 'Свободный день', 'A free day')}`,
      text: [...d.legs.map((l) => `${city(l.from)} – ${city(l.to)}, ${hours(lang, l.hours)}`), d.plan ? tx(d.plan.text) : ''].filter(Boolean).join('\n'),
    })));
  };

  return (
    <>
      <Head title={t('Aqlli sayohat rejasi', 'Умный план поездки', 'Smart travel planner')} lead={t('Qiziqish, muddat va byudjetni kiriting. Kunma-kun marshrut, xarajat va mos xizmatlar shu zahoti chiqadi.', 'Укажите интересы, срок и бюджет. Маршрут по дням, расходы и подходящие услуги появятся сразу.', 'Enter your interests, dates and budget. A day-by-day route, its cost and matching services appear at once.')} />
      <div className="wrap grid gap-4 pt-4 pb-24 md:gap-8 md:py-12 lg:grid-cols-[21rem_1fr] lg:items-start lg:gap-12">
        <form className="no-print grid gap-4 rounded-2xl bg-sand-soft p-3.5 md:gap-6 md:p-5 lg:sticky lg:top-24" onSubmit={(e) => e.preventDefault()}>
          <div className="field"><span>{t('Nimani yoqtirasiz', 'Что вам интересно', 'What do you enjoy')}</span><Chips wrap label={t('Qiziqishlar', 'Интересы', 'Interests')} options={INTERESTS.map((i) => [i, tx(INTEREST[i]), INTEREST_ICON[i]])} value={wants} onChange={wish((i: Interest) => setWants((w) => (w.includes(i) ? w.filter((x) => x !== i) : [...w, i])))} /></div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-5">
            <div className="field"><span>{t('Necha kun', 'Сколько дней', 'How many days')}</span><Stepper value={own ? plan.days.length : length} onChange={wish(setLength)} min={2} max={21} text={daysText(lang, own ? plan.days.length : length)} label={t('Necha kun', 'Сколько дней', 'How many days')} /></div>
            <div className="field"><span>{t('Necha kishi', 'Сколько человек', 'How many people')}</span><Stepper value={ppl} onChange={setPpl} text={people(lang, ppl)} label={t('Necha kishi', 'Сколько человек', 'How many people')} /></div>
          </div>
          <div className={`field ${extra}`}><span>{t('Qulaylik', 'Уровень комфорта', 'Comfort')}</span><Chips wrap label={t('Qulaylik', 'Уровень комфорта', 'Comfort')} options={LEVELS.map((l) => [l, tx(LEVEL[l])])} value={level} onChange={setLevel} /></div>
          <div className={`field ${extra}`}><span>{t('Sayohat turi', 'Формат поездки', 'Kind of trip')}</span><Chips wrap label={t('Sayohat turi', 'Формат поездки', 'Kind of trip')} options={[['solo', t('Mustaqil', 'Самостоятельно', 'Independent')], ['guided', t('Gid bilan', 'С гидом', 'With a guide')]]} value={guide ? 'guided' : 'solo'} onChange={(v) => setGuide(v === 'guided')} /></div>
          <div className={extra}><BudgetField usd={budget} onChange={setBudget} label={t('Umumiy byudjet', 'Общий бюджет', 'Total budget')} hint={t('Ixtiyoriy. Hammaga birga.', 'Необязательно. На всех вместе.', 'Optional. For everyone together.')} /></div>
          <DateField className={extra} label={t('Boshlanish sanasi', 'Дата начала', 'Start date')} value={start} onChange={setStart} />
          <button type="button" className="btn btn-line btn-sm bg-white lg:hidden" aria-expanded={more} onClick={() => setMore(!more)}><Icon name={more ? 'close' : 'sliders'} />{more ? t('Yopish', 'Свернуть', 'Close') : t('Byudjet, gid, sana', 'Бюджет, гид, дата', 'Budget, guide, date')}</button>
        </form>

        <div className="grid min-w-0 gap-5 md:gap-10">
          <section className="overflow-hidden rounded-2xl bg-sand-soft" aria-live="polite">
            <div className="px-4 pt-4 md:px-8 md:pt-6"><h2>{title || t('Shahar tanlang', 'Выберите город', 'Choose a city')}</h2>
              <p className="mt-1 md:mt-2 md:text-lg">{daysText(lang, plan.days.length)}, {people(lang, ppl)}. {t('Taxminan', 'Примерно', 'About')} <strong className="font-semibold">{price(plan.costs.low)} – {price(plan.costs.high)}</strong></p></div>
            <RouteMap days={plan.days} chosen={plan.stops.map((x) => x.city)} pick={(id) => change(id, plan.stops.some((x) => x.city === id) ? 0 : cityById(id)!.nights)} />
          </section>
          {!s.fits && <Notice bad>{t('Bu shartlar byudjetga sig‘madi. Eng tejamkor hisob', 'В бюджет не уложиться. Самый экономный вариант', 'This does not fit your budget. The lowest estimate is')} {price(plan.costs.total)}. {t('Kunlarni qisqartirib ko‘ring.', 'Попробуйте сократить число дней.', 'Try fewer days.')}</Notice>}
          {s.fits && s.level !== level && <Notice>{t('Byudjetga sig‘ishi uchun qulaylik darajasi tushirildi', 'Чтобы уложиться в бюджет, мы снизили уровень комфорта', 'To fit your budget we lowered the comfort level')}: {tx(LEVEL[s.level])}.</Notice>}

          <div className="no-print sticky top-17 z-10 -mx-4 grid grid-cols-4 border-b border-line bg-white px-2 lg:hidden" role="group" aria-label={t('Reja bo‘limlari', 'Разделы плана', 'Parts of the plan')}>
            {([['days', t('Kunlar', 'Дни', 'Days')], ['stops', t('Shaharlar', 'Города', 'Stops')], ['cost', t('Xarajat', 'Расходы', 'Cost')], ['services', t('Xizmatlar', 'Услуги', 'Services')]] as [View, string][]).map(([v, name]) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="min-h-12 border-b-3 border-transparent text-[0.95rem] aria-pressed:border-gold aria-pressed:font-semibold aria-pressed:text-pine">{name}</button>)}
          </div>
          <section className={`no-print ${on('stops')}`}><h2 className="text-3xl! max-lg:sr-only">{t('Shaharlarni o‘zgartirish', 'Изменить города', 'Adjust the stops')}</h2>
            <ul className="mt-4 grid gap-3">{plan.stops.map((x) => <li key={x.city} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3"><strong className="text-lg font-semibold">{city(x.city)}</strong><span className="flex items-center gap-2"><Stepper value={x.nights} onChange={(n) => change(x.city, n)} max={7} text={nights(lang, x.nights)} label={city(x.city)} /><button type="button" className="grid size-11 place-items-center" aria-label={`${t('Olib tashlash', 'Убрать', 'Remove')}: ${city(x.city)}`} onClick={() => change(x.city, 0)}><Icon name="close" /></button></span></li>)}</ul>
            <div className="mt-4 flex flex-wrap gap-2">{CITY_IDS.filter((id) => !plan.stops.some((x) => x.city === id)).map((id) => <button key={id} type="button" className="chip" onClick={() => change(id, cityById(id)!.nights)}>+ {city(id)}</button>)}</div>
          </section>

          <section className={on('days')}><h2 className="max-lg:sr-only">{t('Kunma-kun', 'По дням', 'Day by day')}</h2>
            <ol className="lg:mt-6">
              {plan.days.map((d) => (
                <li key={d.n} className="relative grid grid-cols-[2.5rem_1fr] gap-3 pb-5 before:absolute before:top-3 before:bottom-0 before:left-[1.2rem] before:w-px before:bg-line last:before:hidden md:grid-cols-[3.5rem_1fr_11rem] md:gap-6 md:pb-9 md:before:left-[1.7rem]">
                  <span className="relative grid size-10 place-items-center rounded-full bg-pine font-display text-xl md:size-14 md:text-2xl text-white">{d.n}</span>
                  <div>
                    <p className="text-mute">{city(d.city)}{start && `, ${dayMonth(lang, dayDate(start, d.n))}`}</p>
                    {d.legs.map((l, i) => <p key={i} className="my-1 flex items-center gap-2 font-medium max-md:text-[0.95rem] text-pine"><Icon name={l.mode} />{city(l.from)} – {city(l.to)}, {hours(lang, l.hours)}</p>)}
                    <h3>{d.kind === 'return' ? t('Toshkentga qaytish', 'Возвращение в Ташкент', 'Back to Tashkent') : d.plan ? tx(d.plan.title) : t('Erkin kun', 'Свободный день', 'A free day')}</h3>
                    <p className="mt-1 max-w-[60ch] max-md:text-[0.95rem] max-md:leading-snug">{d.kind === 'return' ? t('Uchish yoki poyezd vaqtiga yarim kun zaxira qoldiring.', 'Оставьте полдня запаса до вылета или поезда.', 'Leave half a day in hand before your flight or train.') : d.plan ? tx(d.plan.text) : t('Dam olish, bozor yoki quyidagi tajribalardan biri uchun.', 'Для отдыха, базара или одного из впечатлений ниже.', 'For rest, the bazaar or one of the experiences below.')}</p>
                  </div>
                  {d.kind === 'stay' && (d.n === 1 || plan.days[d.n - 2]?.city !== d.city) && <div className="hidden aspect-[4/3] self-start overflow-hidden rounded-xl md:block"><CityPicture city={d.city} alt={false} sizes="12rem" /></div>}
                </li>
              ))}
            </ol>
          </section>

          <section className={`grid gap-4 rounded-2xl bg-sand-soft p-4 md:gap-6 md:p-8 ${on('cost')}`}><h2 className="text-3xl! max-lg:sr-only">{t('Taxminiy xarajat', 'Примерные расходы', 'Estimated cost')}</h2><CostList costs={plan.costs} />
            <p className="flex items-baseline justify-between border-t border-line pt-4 text-lg"><span>{t('Jami', 'Итого', 'Total')}</span><strong className="font-display text-3xl font-semibold tracking-tight">{price(plan.costs.total)}</strong></p>
            <p className="text-[0.95rem] text-mute">{t('O‘rtacha narxlar bo‘yicha hisob, xalqaro aviachipta kirmaydi.', 'Расчёт по средним ценам, без международных перелётов.', 'Based on average prices. International flights are not included.')}</p>
            <div className="border-t border-line pt-4"><h3>{t('Boshqa darajada qancha', 'Сколько на другом уровне', 'At another level')}</h3><div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label={t('Qulaylik darajasi', 'Уровень комфорта', 'Comfort level')}>{levels.map((x) => <button key={x.level} type="button" aria-pressed={x.level === s.level} onClick={() => setLevel(x.level)} className="grid min-h-18 content-center gap-0.5 rounded-xl border border-line bg-white px-1.5 py-2 text-center aria-pressed:border-pine aria-pressed:bg-pine aria-pressed:text-white"><span className="text-[0.9rem]">{tx(LEVEL[x.level])}</span><strong className="font-semibold tabular-nums max-sm:text-[0.95rem]">{price(x.total)}</strong>{budget !== null && x.total <= budget && <span className="text-[0.8rem]">{t('sig‘adi', 'в бюджете', 'fits')}</span>}</button>)}</div>
              {budget === null && <button type="button" className="link mt-3 min-h-11 lg:hidden" onClick={() => { setMore(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('Byudjetimni kiritish', 'Указать мой бюджет', 'Enter my budget')}</button>}</div></section>

          {picks.length > 0 && <section className={`no-print ${on('services')}`}><h2 className="max-lg:sr-only">{t('Rejaga mos xizmatlar', 'Услуги для этого плана', 'Services for this plan')}</h2>
            <ul className="lg:mt-5">{picks.map((x, i) => { const sum = estimate(x.listing.price, x.listing.unit, x.qty, ppl); return <li key={i} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-3"><span><strong className="font-semibold">{tx(x.listing.name)}</strong> <span className="text-mute">{x.listing.to ? `${city(x.listing.city)} – ${city(x.listing.to)}` : `${tx(SUB[x.listing.sub])}, ${city(x.listing.city)}`}</span></span><span className="font-semibold">{sum === null ? t('so‘rov bo‘yicha', 'по запросу', 'on request') : price(sum)}</span></li>; })}</ul>
            <div className="mt-6 flex flex-wrap gap-3 max-md:hidden"><button type="button" className="btn btn-pine" onClick={take}><Icon name="bag" />{t('Hammasini safarga qo‘shish', 'Добавить всё в поездку', 'Add everything to my trip')}</button></div></section>}

          <div className="no-print flex flex-wrap gap-2 border-t border-line pt-4 md:gap-3 md:pt-6">
            <button type="button" className="btn btn-pine" onClick={() => void save()}>{t('Rejani saqlash', 'Сохранить план', 'Save this plan')}</button>
            <button type="button" className="btn btn-line" onClick={() => void share(link, title)}><Icon name="share" />{t('Ulashish', 'Поделиться', 'Share')}</button>
            <button type="button" className="btn btn-line" onClick={calendar}><Icon name="calendar" />{t('Kalendarga', 'В календарь', 'To calendar')}</button>
            <A to="/trip/?prep=1" className="btn btn-line"><Icon name="check" />{t('Safar oldidan', 'Перед поездкой', 'Before you go')}</A>
            <button type="button" className="btn btn-line max-md:hidden" onClick={() => window.print()}>{t('Chop etish', 'Печать', 'Print')}</button>
          </div>
          <section className="no-print rounded-2xl border border-line p-4 md:p-8"><h2 className="text-2xl! md:text-3xl!">{t('Mutaxassis tuzgan premium reja', 'Премиум-план от специалиста', 'A premium plan built by an expert')}</h2><p className="mt-2 max-w-[56ch]">{t('Oila, guruh yoki alohida xohishlar uchun marshrutni mutaxassis siz bilan birga tuzadi.', 'Для семьи, группы или особых пожеланий маршрут составит специалист вместе с вами.', 'For families, groups or special wishes, an expert builds the route together with you.')}</p><A to="/contact/?topic=premium" className="btn btn-line mt-4">{t('Premium reja so‘rash', 'Запросить премиум-план', 'Ask for a premium plan')}</A></section>
        </div>
      </div>
      {picks.length > 0 && <ThumbBar><span className="leading-tight"><span className="block text-[0.85rem] text-mute">{t('Taxminan', 'Примерно', 'About')}</span><strong className="font-display text-xl font-semibold tracking-tight">{price(plan.costs.total)}</strong></span><button type="button" className="btn btn-pine" onClick={take}>{t('Safarga qo‘shish', 'В поездку', 'Add to trip')}</button></ThumbBar>}
    </>
  );
}
