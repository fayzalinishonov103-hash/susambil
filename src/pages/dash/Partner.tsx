import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Price } from '../../components/ListingCard.tsx';
import { A, CitySelect, Empty, Field, Icon, Notice, today, useCityName } from '../../components/ui.tsx';
import { AMENITY, CANCEL_TEXT, KIND, SPOKEN, SUB, UNIT } from '../../content/labels.ts';
import type { CityId } from '../../content/cities.ts';
import { getApi, isDemo } from '../../lib/data/index.ts';
import { iso } from '../../lib/dates.ts';
import { LANGS, type Lang } from '../../lib/i18n.ts';
import { MONTHS } from '../../content/seasons.ts';
import { AMENITIES, CANCEL, MAX_PHOTOS, SUBS, type Amenity, type Booking, type Cancel, type Kind, type Listing, type ListingInput, type Sub, type Unit } from '../../lib/data/types.ts';
import { preparePhoto } from '../../lib/photo.ts';
import { useData, useStore } from '../../lib/store.tsx';
import { BookingRow, Dash, Manage, Stat, useAct, useMore } from './common.tsx';

export const earned = (list: Booking[]) => list.filter((b) => b.status === 'completed').reduce((s, b) => { const v = b.final_price ?? b.estimate ?? 0; return { turnover: s.turnover + v, commission: s.commission + (v * b.commission_rate) / 100 }; }, { turnover: 0, commission: 0 });

function Requests() {
  const { t, price } = useStore();
  const list = useData((api) => api.bookings('partner'));
  const act = useAct(list.reload);
  if (!list.data) return null;
  const { turnover, commission } = earned(list.data);
  return <>
    <dl className="mb-5 grid grid-cols-2 gap-x-5 gap-y-4 md:mb-8 lg:grid-cols-4"><Stat label={t('Yangi so‘rovlar', 'Новые заявки', 'New requests')} value={list.data.filter((b) => b.status === 'pending').length} /><Stat label={t('Tasdiqlangan', 'Подтверждено', 'Confirmed')} value={list.data.filter((b) => b.status === 'confirmed').length} /><Stat label={t('Yakunlangan savdo', 'Завершённые продажи', 'Completed sales')} value={price(turnover)} /><Stat label={t('Platforma komissiyasi', 'Комиссия платформы', 'Platform commission')} value={price(commission)} /></dl>
    {list.data.length ? <ul>{list.data.map((b) => <BookingRow key={b.id} b={b} contact actions={<Manage b={b} act={(s, p) => void act((api) => api.setBooking(b.id, s, p))} />} />)}</ul> : <Empty><p className="text-lg">{t('Hali so‘rov kelmagan. Taklifingiz to‘liq va narxi aniq bo‘lsa, so‘rov tezroq keladi.', 'Заявок пока нет. Полное описание и понятная цена помогают получить первую.', 'No requests yet. A full description and a clear price help bring the first one.')}</p></Empty>}
  </>;
}

/** Picks, shrinks and uploads the partner's own photographs. The first one is the cover. */
function Photos({ list, setList, busy, setBusy }: { list: string[]; busy: boolean; setBusy: (on: boolean) => void; setList: (fn: (now: string[]) => string[]) => void }) {
  const { t } = useStore();
  const [failed, setFailed] = useState(false);
  const add = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])].slice(0, MAX_PHOTOS - list.length);
    e.target.value = '';
    setBusy(true);
    let bad = false;
    for (const file of files) {
      try { const url = await (await getApi()).uploadPhoto(await preparePhoto(file, isDemo ? 800 : 1400)); setList((now) => [...now, url]); } catch { bad = true; }
    }
    setFailed(bad);
    setBusy(false);
  };
  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-2 font-medium">{t('Suratlar', 'Фотографии', 'Photographs')} ({list.length}/{MAX_PHOTOS})</legend>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {list.map((src, i) => (
          <li key={src} className="relative aspect-square overflow-hidden rounded-xl border border-line bg-white">
            <button type="button" className="size-full" aria-pressed={i === 0} aria-label={t(`${i + 1}-suratni muqova qilish`, `Сделать фото ${i + 1} обложкой`, `Make photo ${i + 1} the cover`)} onClick={() => setList((now) => [src, ...now.filter((x) => x !== src)])}><img src={src} alt="" className="size-full object-cover" /></button>
            {i === 0 && <span className="tag pointer-events-none absolute bottom-1 left-1 bg-gold text-pine-deep">{t('Muqova', 'Обложка', 'Cover')}</span>}
            <button type="button" className="absolute top-0 right-0 grid size-11 place-items-start justify-items-end p-1" aria-label={t(`${i + 1}-suratni olib tashlash`, `Убрать фото ${i + 1}`, `Remove photo ${i + 1}`)} onClick={() => setList((now) => now.filter((x) => x !== src))}><span className="grid size-7 place-items-center rounded-full bg-white text-pine shadow-sm"><Icon name="close" className="size-4!" /></span></button>
          </li>
        ))}
        {list.length < MAX_PHOTOS && <li className="aspect-square"><label className="grid size-full cursor-pointer place-content-center rounded-xl border-2 border-dashed border-[#8d9a92] bg-white p-2 text-center text-[0.95rem] font-medium text-pine focus-within:outline-2 focus-within:outline-pine">{busy ? t('Yuklanmoqda…', 'Загрузка…', 'Uploading…') : t('Surat qo‘shish', 'Добавить фото', 'Add photos')}<input type="file" accept="image/*" multiple disabled={busy} className="sr-only" onChange={(e) => void add(e)} /></label></li>}
      </ul>
      <p className="mt-2 text-mute">{t('Faqat o‘z suratlaringizni qo‘ying. Muqova qilish uchun suratni bosing.', 'Только свои фотографии. Нажмите на фото, чтобы сделать его обложкой.', 'Use only your own photographs. Tap one to make it the cover.')}</p>
      {failed && <p role="alert" className="mt-1 font-medium text-bad">{t('Ba’zi suratlar yuklanmadi. JPG yoki PNG bilan yana urinib ko‘ring.', 'Не все фото загрузились. Попробуйте JPG или PNG.', 'Some photos did not upload. Try again with JPG or PNG.')}</p>}
    </fieldset>
  );
}

const NAMES = { uz: 'O‘zbekcha', ru: 'Русский', en: 'English' } as const;

/** A month where the partner taps the days that are already taken. */
function ClosedDays({ listing: l, done }: { listing: Listing; done: () => void }) {
  const { t, tx, lang, reloadListings } = useStore();
  const [days, setDays] = useState(l.closed);
  const [ahead, setAhead] = useState(0);
  const act = useAct(reloadListings);
  const now = today(), first = new Date(`${now.slice(0, 7)}-01T12:00`);
  first.setMonth(first.getMonth() + ahead);
  const month = iso(first).slice(0, 7), length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), blank = (first.getDay() + 6) % 7;
  const names = { uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] }[lang];
  const arrow = 'grid size-11 place-items-center rounded-xl border border-line bg-white disabled:opacity-35';
  return (
    <section className="grid max-w-md gap-4 rounded-2xl bg-sand-soft p-4 md:p-8">
      <h2 className="text-3xl!">{tx(l.name)}</h2>
      <p>{t('Mehmon ololmaydigan kunlarni bosing. Bu kunlarga so‘rov yuborib bo‘lmaydi.', 'Нажмите дни, когда не можете принять гостей. На них нельзя будет отправить заявку.', 'Tap the days you cannot take guests. No request can be sent for them.')}</p>
      <div className="flex items-center justify-between">
        <button type="button" className={`${arrow} rotate-180`} disabled={ahead === 0} aria-label={t('Oldingi oy', 'Предыдущий месяц', 'Previous month')} onClick={() => setAhead(ahead - 1)}><Icon name="arrow" /></button>
        <strong className="font-display text-xl font-semibold tracking-tight" aria-live="polite">{tx(MONTHS[first.getMonth()])} {first.getFullYear()}</strong>
        <button type="button" className={arrow} disabled={ahead === 11} aria-label={t('Keyingi oy', 'Следующий месяц', 'Next month')} onClick={() => setAhead(ahead + 1)}><Icon name="arrow" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {names.map((n) => <span key={n} className="text-[0.85rem] text-mute">{n}</span>)}
        {Array.from({ length }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`).map((d, i) => <button key={d} type="button" style={i ? undefined : { gridColumnStart: blank + 1 }} disabled={d < now} aria-pressed={days.includes(d)} onClick={() => setDays((all) => (all.includes(d) ? all.filter((x) => x !== d) : [...all, d]))} className="min-h-11 rounded-xl border border-line bg-white tabular-nums disabled:opacity-35 aria-pressed:border-bad aria-pressed:bg-bad aria-pressed:text-white aria-pressed:line-through">{i + 1}</button>)}
      </div>
      <div className="flex gap-3"><button type="button" className="btn btn-pine" onClick={() => void act((api) => api.setClosed(l.id, days.filter((d) => d >= now).sort())).then((ok) => ok && done())}>{t('Saqlash', 'Сохранить', 'Save')}</button><button type="button" className="btn btn-line" onClick={done}>{t('Bekor qilish', 'Отмена', 'Cancel')}</button></div>
    </section>
  );
}

const UNITS: Record<Kind, Unit[]> = { stay: ['night'], transport: ['person', 'car', 'day'], experience: ['person'], guide: ['day'] };
export function ListingForm({ old, done }: { old?: Listing; done: () => void }) {
  const { t, tx, lang, reloadListings } = useStore();
  const [kind, setKind] = useState<Kind>(old?.kind ?? 'stay');
  const [city, setCity] = useState<string>(old?.city ?? 'samarkand');
  const [dest, setDest] = useState<string>(old?.to ?? '');
  const [photos, setPhotos] = useState<string[]>(old?.photos ?? []);
  const [busy, setBusy] = useState(false);
  const act = useAct(reloadListings);
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? '').trim();
    const three = (k: string) => { const base = v(`${k}.uz`) || v(`${k}.ru`) || v(`${k}.en`); return { uz: v(`${k}.uz`) || base, ru: v(`${k}.ru`) || base, en: v(`${k}.en`) || base }; };
    const input: ListingInput = { id: old?.id, kind, sub: v('sub') as Sub, city: city as CityId, to: kind === 'transport' && dest ? (dest as CityId) : null, name: three('name'), about: three('about'), price: v('price') === '' ? null : Number(v('price')), unit: v('unit') as Unit, hours: v('hours') === '' ? null : Number(v('hours')), languages: f.getAll('languages').map(String), photos, amenities: f.getAll('amenities').map(String) as Amenity[], cancel: (v('cancel') || null) as Cancel | null };
    if (await act((api) => api.saveListing(input))) done();
  };
  const others = LANGS.filter((l) => l !== lang);
  const texts = (l: Lang, main = false) => <>
    <Field label={`${t('Nomi', 'Название', 'Name')}${main ? '' : ` (${NAMES[l]})`}`} name={`name.${l}`} required={main} maxLength={120} defaultValue={old && (main || old.name[l] !== old.name[lang]) ? old.name[l] : ''} />
    <label className="field">{`${t('Tavsif', 'Описание', 'Description')}${main ? '' : ` (${NAMES[l]})`}`}<textarea name={`about.${l}`} rows={3} required={main} maxLength={600} defaultValue={old && (main || old.about[l] !== old.about[lang]) ? old.about[l] : ''} /></label>
  </>;
  return (
    <form className="grid max-w-3xl gap-4 rounded-2xl bg-sand-soft p-4 sm:grid-cols-2 md:p-8" onSubmit={(e) => void send(e)}>
      <h2 className="text-3xl! sm:col-span-2">{old ? t('Taklifni tahrirlash', 'Изменить предложение', 'Edit listing') : t('Yangi taklif', 'Новое предложение', 'New listing')}</h2>
      <label className="field">{t('Xizmat', 'Услуга', 'Service')}<select value={kind} disabled={Boolean(old)} onChange={(e) => setKind(e.target.value as Kind)}>{(Object.keys(SUBS) as Kind[]).map((k) => <option key={k} value={k}>{tx(KIND[k])}</option>)}</select></label>
      <label key={kind} className="field">{t('Turi', 'Тип', 'Type')}<select name="sub" defaultValue={old?.sub}>{SUBS[kind].map((s) => <option key={s} value={s}>{tx(SUB[s])}</option>)}</select></label>
      <CitySelect label={t('Shahar', 'Город', 'City')} value={city} onChange={setCity} />
      {kind === 'transport' && <CitySelect label={t('Qayerga', 'Куда', 'To')} value={dest} onChange={setDest} all={t('Yo‘nalishsiz', 'Без маршрута', 'No route')} />}
      <Photos list={photos} setList={setPhotos} busy={busy} setBusy={setBusy} />
      <div className="grid gap-4 sm:col-span-2">{texts(lang, true)}</div>
      <details className="sm:col-span-2" open={Boolean(old && others.some((l) => old.name[l] !== old.name[lang]))}>
        <summary className="link min-h-11 cursor-pointer py-2">{t('Boshqa tillarda ham yozish (ixtiyoriy)', 'Добавить другие языки (необязательно)', 'Add other languages (optional)')}</summary>
        <div className="mt-2 grid gap-4">{others.map((l) => <div key={l} className="grid gap-4">{texts(l)}</div>)}</div>
        <p className="mt-2 text-mute">{t('Bo‘sh qolsa, shu matnning o‘zi ko‘rinadi.', 'Если оставить пустым, покажем тот же текст.', 'Left empty, the same text is shown.')}</p>
      </details>
      <Field label={t('Narx, $', 'Цена, $', 'Price, $')} name="price" type="number" min={0} step="0.01" defaultValue={old?.price ?? ''} hint={t('Bo‘sh qolsa «so‘rov bo‘yicha» chiqadi.', 'Пусто: покажем «по запросу».', 'Leave empty to show “on request”.')} />
      <label key={`u${kind}`} className="field">{t('Nima uchun', 'За что', 'Per')}<select name="unit" defaultValue={old?.unit}>{UNITS[kind].map((u) => <option key={u} value={u}>{tx(UNIT[u])}</option>)}</select></label>
      {(kind === 'transport' || kind === 'experience') && <Field label={t('Davomiyligi, soat', 'Длительность, ч', 'Duration, hours')} name="hours" type="number" min={0} step="0.1" defaultValue={old?.hours ?? ''} />}
      {kind === 'guide' && <fieldset className="sm:col-span-2"><legend className="mb-2 font-medium">{t('Tillar', 'Языки', 'Languages')}</legend><div className="flex flex-wrap gap-x-6 gap-y-2">{Object.entries(SPOKEN).map(([k, n]) => <label key={k} className="flex min-h-11 items-center gap-2"><input type="checkbox" name="languages" value={k} defaultChecked={old?.languages.includes(k)} className="size-5 accent-pine" />{tx(n)}</label>)}</div></fieldset>}
      <fieldset key={`a${kind}`} className="sm:col-span-2"><legend className="mb-1 font-medium">{t('Nimalar bor', 'Что есть', 'What is included')}</legend><div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">{AMENITIES[kind].map((a) => <label key={a} className="flex min-h-11 items-center gap-2"><input type="checkbox" name="amenities" value={a} defaultChecked={old?.amenities.includes(a)} className="size-5 flex-none accent-pine" />{tx(AMENITY[a])}</label>)}</div></fieldset>
      <label className="field sm:col-span-2">{t('Bekor qilish sharti', 'Условия отмены', 'Cancellation')}<select name="cancel" defaultValue={old?.cancel ?? ''}><option value="">{t('Kelishiladi', 'По договорённости', 'By agreement')}</option>{CANCEL.map((c) => <option key={c} value={c}>{tx(CANCEL_TEXT[c])}</option>)}</select></label>
      <div className="flex gap-3 sm:col-span-2"><button className="btn btn-pine" disabled={busy}>{t('Saqlash', 'Сохранить', 'Save')}</button><button type="button" className="btn btn-line" onClick={done}>{t('Bekor qilish', 'Отмена', 'Cancel')}</button></div>
    </form>
  );
}
export const ListingStatus = ({ l }: { l: Listing }) => { const { t } = useStore(); return <span className={`tag ${l.status === 'published' ? 'bg-pine text-white' : 'bg-sand text-pine-deep'}`}>{{ published: t('Saytda', 'На сайте', 'Live'), pending: t('Tekshiruvda', 'На проверке', 'In review'), hidden: t('Yashirilgan', 'Скрыто', 'Hidden') }[l.status]}</span>; };

function Offers() {
  const { t, tx } = useStore();
  const city = useCityName();
  const list = useData((api) => api.listings('partner'));
  const [edit, setEdit] = useState<Listing | 'new' | null>(null);
  const [days, setDays] = useState<Listing | null>(null);
  const [shown, more] = useMore();
  if (days) return <ClosedDays listing={days} done={() => { setDays(null); list.reload(); }} />;
  if (edit) return <ListingForm old={edit === 'new' ? undefined : edit} done={() => { setEdit(null); list.reload(); }} />;
  const rows = [...(list.data ?? [])].reverse().sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending')); // newest and unchecked first
  return <><div className="flex flex-wrap items-center gap-5"><button type="button" className="btn btn-pine" onClick={() => setEdit('new')}>{t('Taklif qo‘shish', 'Добавить предложение', 'Add a listing')}</button><p className="max-w-[50ch] text-mute">{t('Har bir o‘zgarish administrator tekshiruvidan keyin saytda chiqadi.', 'Каждое изменение появляется на сайте после проверки.', 'Every change goes live after an administrator checks it.')}</p></div>
    <ul className="mt-6">{rows.slice(0, shown).map((l) => <li key={l.id} className="grid gap-3 grid-cols-[1fr_auto] items-center border-b border-line py-3 [&>:first-child]:max-sm:col-span-2 sm:grid-cols-[1fr_auto_auto] sm:gap-6"><div><p className="mb-1"><ListingStatus l={l} /></p><strong className="font-semibold">{tx(l.name)}</strong><br /><span className="text-mute">{tx(SUB[l.sub])}, {city(l.city)}</span></div><Price listing={l} /><div className="flex flex-wrap justify-end gap-2"><button type="button" className="btn btn-line btn-sm" onClick={() => setDays(l)}><Icon name="calendar" />{t('Band kunlar', 'Занятые дни', 'Taken days')}</button><button type="button" className="btn btn-line btn-sm" onClick={() => setEdit(l)}>{t('Tahrirlash', 'Изменить', 'Edit')}</button></div></li>)}</ul>{more(rows.length)}</>;
}

export function Partner() {
  const { t } = useStore();
  return <Dash role="partner" title={t('Hamkor kabineti', 'Кабинет партнёра', 'Partner dashboard')} tabs={[
    ['requests', t('So‘rovlar', 'Заявки', 'Requests'), () => <Requests />], ['offers', t('Takliflarim', 'Мои предложения', 'My listings'), () => <Offers />],
    ['featured', t('Reklama', 'Реклама', 'Advertising'), () => <div className="grid max-w-2xl gap-5"><h2>{t('Bosh sahifada ko‘rining', 'Появитесь на главной', 'Appear on the home page')}</h2><p className="text-lg">{t('«Tavsiya» belgisi taklifingizni bosh sahifaga va ro‘yxat boshiga chiqaradi. Shartlarni administrator bilan kelishasiz.', 'Пометка «Рекомендуем» поднимает предложение на главную и в начало списка. Условия согласует администратор.', 'The featured mark puts your listing on the home page and at the top of its list. Terms are agreed with the administrator.')}</p><Notice>{t('Reklama uchun onlayn to‘lov hali ulanmagan.', 'Онлайн-оплата рекламы пока не подключена.', 'Online payment for advertising is not connected yet.')}</Notice><A to="/contact/?topic=ads" className="btn btn-pine justify-self-start">{t('So‘rov yuborish', 'Отправить запрос', 'Send a request')}</A></div>],
  ]} />;
}
