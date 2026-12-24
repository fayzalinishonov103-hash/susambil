import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { CostList } from '../components/Costs.tsx';
import { FavButton, Grid } from '../components/ListingCard.tsx';
import { Rail, useViewer } from '../components/Gallery.tsx';
import { MonthStrip } from '../components/MonthStrip.tsx';
import { RouteCard, tourPlan } from '../components/RouteCard.tsx';
import { RouteMap } from '../components/RouteMap.tsx';
import { A, Chips, Head, Icon, Picture, Stepper, ThumbBar, useCityName, type IconName } from '../components/ui.tsx';
import { LEVEL } from '../content/labels.ts';
import { COVER, GALLERY, PHOTOS, SIGHT_PHOTOS, photoUrl, type Photo } from '../content/photos.ts';
import { TOURS, type Tour } from '../content/tours.ts';
import { days, hours, nights, people } from '../lib/i18n.ts';
import type { Level } from '../lib/plan.ts';
import { countable } from '../lib/price.ts';
import { useShare } from '../lib/share.ts';
import { useStore } from '../lib/store.tsx';
import { servicesFor } from '../lib/suggest.ts';
import { NotFound } from './Info.tsx';

export function RouteList() {
  const { t } = useStore();
  return (
    <>
      <Head title={t('Tayyor marshrutlar', 'Готовые маршруты', 'Ready-made routes')} lead={t('Kunma-kun reja, xarita va to‘liq hisob bilan. Yoqqanini oling yoki o‘zingizga moslang.', 'С планом по дням, картой и полным расчётом. Возьмите готовый или измените под себя.', 'With a day-by-day plan, a map and the full cost. Take one as it is or make it yours.')} />
      <div className="wrap py-5 md:py-14">
        <h2 className="sr-only">{t('Marshrutlar', 'Маршруты', 'Routes')}</h2>
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">{TOURS.map((r) => <RouteCard key={r.slug} route={r} />)}
          <li className="grid content-center justify-items-start gap-4 rounded-xl bg-sand-soft p-6 md:p-8"><h2 className="text-3xl!">{t('O‘zingizniki kerakmi?', 'Нужен свой маршрут?', 'Want your own?')}</h2><p>{t('Qiziqish, kun va byudjetni ayting, aqlli reja marshrutni tuzib beradi.', 'Укажите интересы, дни и бюджет, и умный план составит маршрут.', 'Give your interests, days and budget and the planner will build a route.')}</p><A to="/planner/" className="btn btn-gold"><Icon name="route" />{t('Reja tuzish', 'Составить план', 'Build a plan')}</A></li></ul>
      </div>
    </>
  );
}

const LEVELS: Level[] = ['budget', 'mid', 'high'];
type PartId = 'days' | 'price' | 'stays' | 'when';

const Part = ({ id, title, children }: { id: PartId; title: string; children: ReactNode }) => <section id={`part-${id}`} className="scroll-mt-32 md:scroll-mt-36"><h2 className="mb-4 md:mb-6">{title}</h2>{children}</section>;

export function RoutePage({ slug }: { slug: string }) {
  const r = TOURS.find((x) => x.slug === slug);
  return r ? <Route key={slug} r={r} /> : <NotFound />;
}

function Route({ r }: { r: Tour }) {
  const { t, tx, lang, price, listings, addToTrip, to } = useStore();
  const city = useCityName();
  const go = useNavigate();
  const share = useShare();
  const [ppl, setPpl] = useState(2);
  const [level, setLevel] = useState<Level>('mid');
  const [all, setAll] = useState(false);
  const [guide, setGuide] = useState(false);

  const plan = tourPlan(r, ppl, level, guide);
  const picks = servicesFor(plan, listings, level, guide, []);
  const stays = picks.filter((x) => x.listing.kind === 'stay').map((x) => x.listing);
  const ids = r.stops.map(([c]) => c);
  const photos = [...new Set<Photo>([PHOTOS[r.photo], ...ids.flatMap((c) => [COVER[c], SIGHT_PHOTOS[c][1], GALLERY[c]?.[0], SIGHT_PHOTOS[c][0]]).filter((p): p is Photo => Boolean(p))])].slice(0, 9);
  const [view, viewer] = useViewer(photos.map((p) => ({ src: photoUrl(p), text: tx(p.alt) })));
  const trains = plan.days.flatMap((d) => d.legs);
  const road = trains.reduce((sum, l) => sum + l.hours, 0);
  const own = `/planner/?s=${r.stops.map(([c, n]) => `${c}-${n}`).join(',')}&p=${ppl}&l=${level}&g=${guide ? 1 : 0}`;
  const take = () => {
    addToTrip(picks.map((x) => ({ listing_id: x.listing.id, qty: countable(x.listing) ? x.qty : 1, people: ppl, start_date: null, day: x.day })));
    void go(to('/trip/'));
  };
  const parts: [PartId, string][] = [['days', t('Kunma-kun', 'По дням', 'Day by day')], ['price', t('Narx', 'Цена', 'Price')], ['stays', t('Turar joy', 'Жильё', 'Stays')], ['when', t('Qachon', 'Когда', 'When')]];
  const facts: [IconName, string, string][] = [
    ['calendar', t('Muddat', 'Срок', 'Length'), `${days(lang, plan.days.length)}, ${nights(lang, plan.nights)}`],
    ['pin', t('Shaharlar', 'Города', 'Stops'), String(ids.length)],
    ['clock', t('Yo‘lda', 'В дороге', 'On the road'), hours(lang, Math.round(road))],
    ['people', t('Kimga', 'Для кого', 'Good for'), tx(r.for)],
  ];
  const list = (items: string[], icon: 'check' | 'close') => <ul className="mt-3 grid gap-2">{items.map((x) => <li key={x} className="flex gap-2.5"><Icon name={icon} look="duo" className={`mt-0.5 ${icon === 'check' ? 'text-pine' : 'text-mute'}`} />{x}</li>)}</ul>;
  const perPerson = price(plan.costs.total / ppl);

  return (
    <>
      <div className="bg-pine-deep text-white">
        <div className="wrap pt-4 pb-5 md:pt-10 md:pb-12">
          <A to="/routes/" className="link text-white/85 hover:text-gold!">{t('Barcha marshrutlar', 'Все маршруты', 'All routes')}</A>
          <div className="mt-3 flex items-start justify-between gap-4"><h1>{tx(r.name)}</h1><FavButton id={`route:${r.slug}`} label={tx(r.name)} className="flex-none md:mt-2" /></div>
          <p className="mt-2 max-w-[58ch] text-white/90 md:mt-4 md:text-lg">{tx(r.about)}</p>
          <ul className="max-md:scroll-x mt-5 snap-x max-md:-mx-4 max-md:px-4 md:mt-8 md:grid md:h-[27rem] md:grid-cols-4 md:grid-rows-2 md:gap-3" tabIndex={0} aria-label={t('Marshrut suratlari', 'Фотографии маршрута', 'Photographs of the route')}>
            {photos.map((p, i) => <li key={p.file} className={`flex-none snap-center overflow-hidden rounded-xl max-md:h-60 max-md:w-[82%] ${i === 0 ? 'md:col-span-2 md:row-span-2' : ''} ${i > 4 ? 'md:hidden' : ''}`}><button type="button" className="group relative block size-full" aria-label={`${t('Kattalashtirish', 'Увеличить', 'Enlarge')}: ${tx(p.alt)}`} onClick={() => view(i)}><Picture photo={p} alt={false} eager={i < 2} sizes={i ? '(max-width: 48rem) 82vw, 20rem' : '(max-width: 48rem) 82vw, 40rem'} className="transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-pine-deep/90 to-transparent px-3 pt-8 pb-2 text-left text-[0.9rem]"><span className={i ? 'md:hidden' : ''}>{tx(p.alt)}</span><span className="flex-none tabular-nums md:hidden">{i + 1}/{photos.length}</span>{i === 4 && <span className="ml-auto flex items-center gap-1.5 max-md:hidden"><Icon name="images" />{t('Barcha suratlar', 'Все фото', 'All photos')} ({photos.length})</span>}</span></button></li>)}
          </ul>
          {viewer}
        </div>
      </div>

      <div className="sticky top-14 z-20 border-b border-line bg-white md:top-17">
        <div className="wrap grid grid-cols-4 md:flex md:gap-8" role="group" aria-label={t('Sahifa bo‘limlari', 'Разделы страницы', 'Parts of this page')}>
          {parts.map(([id, name]) => <button key={id} type="button" className="min-h-12 border-b-3 border-transparent font-medium hover:border-gold hover:text-pine max-md:text-[0.95rem]" onClick={() => document.getElementById(`part-${id}`)!.scrollIntoView()}>{name}</button>)}
        </div>
      </div>

      <div className="wrap grid gap-8 pt-5 pb-28 md:py-14 lg:grid-cols-[1fr_21rem] lg:items-start lg:gap-14">
        <div className="grid min-w-0 gap-10 md:gap-16">
          <dl className="grid grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-4">{facts.map(([icon, k, v]) => <div key={k} className="grid grid-cols-[auto_1fr] content-start items-start gap-x-3"><Icon name={icon} look="duo" className="row-span-2 size-9! text-pine" /><dt className="text-[0.9rem] text-mute">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          <Part id="days" title={t('Kunma-kun', 'По дням', 'Day by day')}>
            <div className="mb-5 overflow-hidden rounded-xl bg-pine"><RouteMap days={plan.days} chosen={ids} /></div>
            <p className="text-right"><button type="button" className="link min-h-11" onClick={() => setAll(!all)}>{all ? t('Hammasini yopish', 'Свернуть все', 'Close all days') : t('Hamma kunni ochish', 'Открыть все дни', 'Open all days')}</button></p>
            <ol key={String(all)}>{plan.days.map((d) => (
              <li key={d.n} className="border-b border-line">
                <details open={all || d.n === 1} className="group">
                  <summary className="grid cursor-pointer list-none grid-cols-[2.75rem_1fr_auto] items-center gap-3 py-3.5 md:grid-cols-[3.5rem_1fr_auto]">
                    <span className="grid size-11 place-items-center rounded-full bg-pine font-display text-xl text-white">{d.n}</span>
                    <span><span className="block text-[0.9rem] text-mute">{city(d.city)}</span><span className="font-display text-xl leading-tight">{d.kind === 'return' ? t('Toshkentga qaytish', 'Возвращение в Ташкент', 'Back to Tashkent') : d.plan ? tx(d.plan.title) : t('Erkin kun', 'Свободный день', 'A free day')}</span></span>
                    <Icon name="plus" className="text-gold-ink transition-transform group-open:rotate-45" />
                  </summary>
                  <div className="pb-5 pl-14 md:pl-[4.25rem]">
                    {d.legs.map((l, i) => <p key={i} className="mb-2 flex items-center gap-2 font-medium text-pine"><Icon name={l.mode} />{city(l.from)} – {city(l.to)}, {hours(lang, l.hours)}</p>)}
                    <p className="max-w-[60ch]">{d.kind === 'return' ? t('Uchish yoki poyezd vaqtiga yarim kun zaxira qoldiring.', 'Оставьте полдня запаса до вылета или поезда.', 'Leave half a day in hand before your flight or train.') : d.plan ? tx(d.plan.text) : t('Dam olish, bozor yoki mahalliy tajribalar uchun.', 'Для отдыха, базара или местных впечатлений.', 'For rest, the bazaar or a local experience.')}</p>
                  </div>
                </details>
              </li>))}</ol>
          </Part>
          <Part id="price" title={t('Narxga nima kiradi', 'Что входит в цену', 'What the price covers')}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div><h3>{t('Hisobga kiradi', 'В расчёте', 'Counted in')}</h3>{list([
                t('Ikki kishilik xonada turar joy', 'Проживание в двухместном номере', 'Stays in a double room'), t('Shaharlararo poyezd va avtomobil', 'Поезда и машина между городами', 'Trains and cars between cities'),
                t('Shahar ichida transport', 'Транспорт по городу', 'Getting around town'), t('Ovqat', 'Питание', 'Food'), t('Asosiy obidalarga chipta', 'Билеты на главные памятники', 'Tickets for the main sights'),
                ...(guide ? [t('Har kuni mahalliy gid', 'Местный гид каждый день', 'A local guide every day')] : [])], 'check')}</div>
              <div><h3>{t('Alohida to‘lanadi', 'Оплачивается отдельно', 'Paid separately')}</h3>{list([
                t('Xalqaro aviachipta', 'Международный перелёт', 'International flights'), t('Viza va sug‘urta', 'Виза и страховка', 'Visa and insurance'),
                ...(guide ? [] : [t('Gid (narx yonida yoqiladi)', 'Гид (включается рядом с ценой)', 'A guide (switch it on beside the price)')]), t('Sovg‘a va shaxsiy xarajat', 'Сувениры и личные расходы', 'Gifts and personal spending')], 'close')}</div>
            </div>
            <div className="mt-6 rounded-xl bg-sand-soft p-4 md:p-7"><CostList costs={plan.costs} /><p className="mt-4 text-[0.95rem] text-mute">{t('Bu o‘rtacha narxlar bo‘yicha taxminiy hisob. Aniq narx so‘rovingiz tasdiqlanganda aytiladi.', 'Это примерный расчёт по средним ценам. Точную цену сообщим при подтверждении заявки.', 'This is an estimate from average prices. The exact price comes when your request is confirmed.')}</p></div>
          </Part>
          <Part id="stays" title={t('Qayerda turasiz', 'Где вы остановитесь', 'Where you stay')}>
            {stays.length ? <Grid items={stays} query={`&p=${ppl}`} /> : <p>{t('Turar joyni so‘rovingizdan keyin birga tanlaymiz.', 'Жильё подберём вместе после заявки.', 'We will choose stays with you after your request.')}</p>}
          </Part>
          <Part id="when" title={t('Qachon borish', 'Когда ехать', 'When to go')}><MonthStrip /></Part>
        </div>

        <aside className="grid gap-4 rounded-xl border border-gold bg-sand-soft p-4 max-lg:order-first md:p-6 lg:sticky lg:top-36">
          <p><span className="font-display text-4xl">~{perPerson}</span> <span className="text-mute">{t('bir kishiga', 'на одного', 'per person')}</span><br /><span className="text-mute">{t('Jami', 'Всего', 'Total')} ~{price(plan.costs.total)}</span></p>
          <div className="field"><span>{t('Necha kishi', 'Сколько человек', 'How many people')}</span><Stepper value={ppl} onChange={setPpl} text={people(lang, ppl)} label={t('Necha kishi', 'Сколько человек', 'How many people')} /></div>
          <div className="field"><span>{t('Qulaylik', 'Уровень комфорта', 'Comfort')}</span><Chips wrap label={t('Qulaylik', 'Уровень комфорта', 'Comfort')} options={LEVELS.map((x) => [x, tx(LEVEL[x])])} value={level} onChange={setLevel} /></div>
          <label className="flex min-h-11 items-center gap-3 font-medium"><input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} className="size-5 accent-pine" />{t('Mahalliy gid bilan', 'С местным гидом', 'With a local guide')}</label>
          <button type="button" className="btn btn-gold max-md:hidden" onClick={take}><Icon name="bag" />{t('Safarga qo‘shish', 'Добавить в поездку', 'Add to my trip')}</button>
          <div className="grid grid-cols-2 gap-2"><A to={own} className="btn btn-line btn-sm bg-white"><Icon name="edit" />{t('O‘zgartirish', 'Изменить', 'Customise')}</A><button type="button" className="btn btn-line btn-sm bg-white" onClick={() => void share(`/routes/${r.slug}/`, tx(r.name))}><Icon name="share" />{t('Ulashish', 'Поделиться', 'Share')}</button></div>
        </aside>
      </div>

      <section className="bg-sand-soft py-9 max-md:pb-28 md:py-20"><Rail title={t('Yana marshrutlar', 'Ещё маршруты', 'More routes')} label={t('Yana marshrutlar', 'Ещё маршруты', 'More routes')}>{TOURS.filter((x) => x !== r).map((x) => <RouteCard key={x.slug} route={x} className="w-64 flex-none snap-start md:w-72" />)}</Rail></section>
      <ThumbBar><span className="leading-tight"><span className="block text-[0.85rem] text-mute">{t('Bir kishiga', 'На одного', 'Per person')}</span><strong className="font-display text-2xl font-normal">~{perPerson}</strong></span><button type="button" className="btn btn-gold" onClick={take}>{t('Safarga qo‘shish', 'В поездку', 'Add to trip')}</button></ThumbBar>
    </>
  );
}
