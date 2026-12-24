import { useState, type FormEvent } from 'react';
import { Price } from '../../components/ListingCard.tsx';
import { Chips, DemoTag, Empty, Field, Icon, Notice, useCityName } from '../../components/ui.tsx';
import { KIND, ROLE, STATUS, SUB } from '../../content/labels.ts';
import type { BookingStatus, Kind, Listing } from '../../lib/data/types.ts';
import { PLANNED, paymentProviders, transportProviders } from '../../lib/integrations.ts';
import { useData, useStore } from '../../lib/store.tsx';
import { BookingRow, Dash, Manage, Stat, useAct, useDate, useMore } from './common.tsx';
import { ListingForm, ListingStatus, earned } from './Partner.tsx';

function Requests() {
  const { t, tx, price } = useStore();
  const [show, setShow] = useState<BookingStatus | 'all'>('all');
  const [shown, more] = useMore();
  const list = useData((api) => api.bookings('all'));
  const act = useAct(list.reload);
  if (!list.data) return null;
  const { turnover, commission } = earned(list.data);
  const rows = list.data.filter((b) => show === 'all' || b.status === show);
  return <>
    <dl className="mb-5 grid grid-cols-2 gap-x-5 gap-y-4 md:mb-8 lg:grid-cols-4"><Stat label={t('Barcha so‘rovlar', 'Все заявки', 'All requests')} value={list.data.length} /><Stat label={t('Javob kutmoqda', 'Ждут ответа', 'Awaiting reply')} value={list.data.filter((b) => b.status === 'pending').length} /><Stat label={t('Yakunlangan savdo', 'Завершённые продажи', 'Completed sales')} value={price(turnover)} /><Stat label={t('Komissiya', 'Комиссия', 'Commission')} value={price(commission)} /></dl>
    <Chips label={t('Holati', 'Статус', 'Status')} value={show} onChange={setShow} options={[['all', t('Hammasi', 'Все', 'All')], ...(Object.keys(STATUS) as BookingStatus[]).map((s): [BookingStatus, string] => [s, tx(STATUS[s])])]} />
    {rows.length ? <><ul className="mt-4">{rows.slice(0, shown).map((b) => <BookingRow key={b.id} b={b} contact actions={<Manage b={b} act={(s, p) => void act((api) => api.setBooking(b.id, s, p))} />} />)}</ul>{more(rows.length)}</> : <div className="mt-6"><Empty><p className="text-lg">{t('Bu yerda so‘rov yo‘q.', 'Здесь заявок нет.', 'No requests here.')}</p></Empty></div>}
  </>;
}

function Listings() {
  const { t, tx, reloadListings } = useStore();
  const city = useCityName();
  const [show, setShow] = useState<'all' | Listing['status']>('all');
  const [edit, setEdit] = useState<Listing | 'new' | null>(null);
  const [text, setText] = useState('');
  const [shown, more] = useMore();
  const list = useData((api) => api.listings('all'));
  const act = useAct(list.reload, reloadListings);
  if (edit) return <ListingForm old={edit === 'new' ? undefined : edit} done={() => { setEdit(null); list.reload(); }} />;
  const rows = (list.data ?? []).filter((l) => (show === 'all' || l.status === show) && `${tx(l.name)} ${city(l.city)}`.toLowerCase().includes(text.trim().toLowerCase())).sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'));
  return <><div className="flex flex-wrap items-center justify-between gap-3 max-sm:*:min-w-0 max-sm:flex-col max-sm:items-stretch"><Chips label={t('Holati', 'Статус', 'Status')} value={show} onChange={setShow} options={[['all', t('Hammasi', 'Все', 'All')], ['pending', t('Tekshiruvda', 'На проверке', 'In review')], ['published', t('Saytda', 'На сайте', 'Live')], ['hidden', t('Yashirilgan', 'Скрытые', 'Hidden')]]} /><button type="button" className="btn btn-gold btn-sm max-sm:order-first" onClick={() => setEdit('new')}>{t('Taklif qo‘shish', 'Добавить', 'Add a listing')}</button></div>
    <label className="mt-3 flex max-w-md items-center gap-3 rounded-lg border border-[#8d9a92] px-3"><Icon name="search" /><span className="sr-only">{t('Takliflardan qidirish', 'Поиск по предложениям', 'Search listings')}</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Nomi yoki shahar', 'Название или город', 'Name or city')} className="min-h-11 w-full min-w-0 outline-none" /></label>
    <ul className="mt-2">{rows.slice(0, shown).map((l) => <li key={l.id} className="grid gap-3 border-b border-line py-4 lg:grid-cols-[1fr_auto_auto] lg:items-center lg:gap-6"><div><p className="mb-1 flex gap-1.5"><ListingStatus l={l} />{l.demo && <DemoTag />}</p><strong className="font-semibold">{tx(l.name)}</strong><br /><span className="text-mute">{tx(SUB[l.sub])}, {l.to ? `${city(l.city)} – ${city(l.to)}` : city(l.city)}</span></div><Price listing={l} />
      <div className="flex flex-wrap gap-2">{l.status !== 'published' && <button type="button" className="btn btn-pine btn-sm" onClick={() => void act((api) => api.moderateListing(l.id, { status: 'published' }))}>{t('Saytga chiqarish', 'Опубликовать', 'Publish')}</button>}{l.status !== 'hidden' && <button type="button" className="btn btn-line btn-sm" onClick={() => void act((api) => api.moderateListing(l.id, { status: 'hidden' }))}>{t('Yashirish', 'Скрыть', 'Hide')}</button>}<button type="button" aria-pressed={l.featured} className="btn btn-line btn-sm aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-pine-deep" onClick={() => void act((api) => api.moderateListing(l.id, { featured: !l.featured }))}>{t('Tavsiya', 'Рекомендуем', 'Featured')}</button><button type="button" className="btn btn-line btn-sm" onClick={() => setEdit(l)}>{t('Tahrirlash', 'Изменить', 'Edit')}</button></div></li>)}</ul>{more(rows.length)}</>;
}

function PartnersTab() {
  const { t, tx } = useStore();
  const list = useData((api) => api.partners());
  const act = useAct(list.reload);
  return <ul>{list.data?.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-5"><div><h3>{p.company}</h3><p className="text-mute">{tx(KIND[p.kind])}{p.phone && `, ${p.phone}`}</p>{p.about && <p className="mt-1">{p.about}</p>}<p className="mt-1">{{ pending: t('Ariza kutmoqda', 'Заявка ждёт', 'Application waiting'), approved: t('Tasdiqlangan', 'Одобрен', 'Approved'), rejected: t('Rad etilgan', 'Отклонён', 'Declined') }[p.status]}</p></div><div className="flex gap-2">{p.status !== 'approved' && <button type="button" className="btn btn-pine btn-sm" onClick={() => void act((api) => api.setPartner(p.id, 'approved'))}>{t('Tasdiqlash', 'Одобрить', 'Approve')}</button>}{p.status !== 'rejected' && <button type="button" className="btn btn-line btn-sm" onClick={() => void act((api) => api.setPartner(p.id, 'rejected'))}>{t('Rad etish', 'Отклонить', 'Decline')}</button>}</div></li>)}</ul>;
}

function Messages() {
  const { t } = useStore();
  const date = useDate();
  const list = useData((api) => api.messages());
  const act = useAct(list.reload);
  if (!list.data?.length) return list.data ? <Empty><p className="text-lg">{t('Xabar yo‘q.', 'Сообщений нет.', 'No messages.')}</p></Empty> : null;
  return <ul>{list.data.map((m) => <li key={m.id} className={`grid gap-2 border-b border-line py-5 ${m.done ? 'text-mute' : ''}`}><p><strong>{m.name}</strong>, {m.contact}. {date(m.created_at)}</p><p className="whitespace-pre-line">{m.text}</p><button type="button" className="btn btn-line btn-sm justify-self-start" onClick={() => void act((api) => api.setMessage(m.id, !m.done))}>{m.done ? t('Qayta ochish', 'Открыть снова', 'Reopen') : t('Javob berildi', 'Отвечено', 'Answered')}</button></li>)}</ul>;
}

function Users() {
  const { t, tx } = useStore();
  const list = useData((api) => api.users());
  return <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t('Foydalanuvchilar', 'Пользователи', 'Users')}><table className="w-full min-w-[36rem] text-left"><thead><tr className="border-b-2 border-pine"><th scope="col" className="py-3">{t('Ism', 'Имя', 'Name')}</th><th scope="col">{t('Login', 'Логин', 'Login')}</th><th scope="col">{t('Telefon', 'Телефон', 'Phone')}</th><th scope="col">{t('Huquqi', 'Роль', 'Role')}</th></tr></thead><tbody>{list.data?.map((u) => <tr key={u.id} className="border-b border-line"><td className="py-3">{u.full_name}</td><td>{u.email}</td><td>{u.phone}</td><td>{tx(ROLE[u.role])}</td></tr>)}</tbody></table></div>;
}

function Money() {
  const { t, tx, settings, setSettings } = useStore();
  const act = useAct();
  const save = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget), n = (k: string) => Number(f.get(k)); const next = { commission: { stay: n('stay'), transport: n('transport'), experience: n('experience'), guide: n('guide') }, package_discount: n('discount') }; void act((api) => api.saveSettings(next)).then((ok) => ok && setSettings(next)); };
  return <form className="grid max-w-2xl gap-5 sm:grid-cols-2" onSubmit={save}><h2 className="sm:col-span-2">{t('Komissiya, %', 'Комиссия, %', 'Commission, %')}</h2>{(['stay', 'transport', 'experience', 'guide'] as Kind[]).map((k) => <Field key={k} label={tx(KIND[k])} name={k} type="number" min={0} max={50} step="0.5" required defaultValue={settings.commission[k]} />)}<div className="sm:col-span-2"><Field label={t('Paket chegirmasi, %', 'Скидка на пакет, %', 'Package discount, %')} name="discount" type="number" min={0} max={50} step="0.5" required defaultValue={settings.package_discount} hint={t('Uch va undan ortiq xil xizmat tanlansa qo‘llanadi.', 'Применяется, если выбрано три и более вида услуг.', 'Applies when three or more kinds of service are chosen.')} /></div><p className="text-mute sm:col-span-2">{t('Yangi foiz faqat keyingi so‘rovlarga ta’sir qiladi.', 'Новый процент действует только для следующих заявок.', 'A new rate only affects later requests.')}</p><button className="btn btn-gold justify-self-start">{t('Saqlash', 'Сохранить', 'Save')}</button></form>;
}

function Integrations() {
  const { t, tx } = useStore();
  const live = new Set([...transportProviders, ...paymentProviders].map((p) => p.id));
  return <div className="grid max-w-3xl gap-6"><Notice>{t('Tashqi xizmatlar hali ulanmagan. Ulanganda jonli jadval va to‘lov shu yerdan yoqiladi, sayt sahifalari o‘zgarmaydi.', 'Внешние сервисы пока не подключены. После подключения появятся живое расписание и оплата, страницы сайта менять не придётся.', 'Outside services are not connected yet. Once they are, live timetables and payment appear without changing any page.')}</Notice><ul>{PLANNED.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4"><div><h3>{tx(p.name)}</h3><p className="text-mute">{tx(p.note)}</p></div><span className={`tag ${live.has(p.id) ? 'bg-pine text-white' : 'bg-sand text-pine-deep'}`}>{live.has(p.id) ? t('Ulangan', 'Подключено', 'Connected') : t('Ulanmagan', 'Не подключено', 'Not connected')}</span></li>)}</ul></div>;
}

export function Admin() {
  const { t } = useStore();
  return <Dash role="admin" title={t('Boshqaruv paneli', 'Панель управления', 'Admin dashboard')} tabs={[
    ['requests', t('So‘rovlar', 'Заявки', 'Requests'), () => <Requests />], ['listings', t('Takliflar', 'Предложения', 'Listings'), () => <Listings />], ['partners', t('Hamkorlar', 'Партнёры', 'Partners'), () => <PartnersTab />],
    ['messages', t('Xabarlar', 'Сообщения', 'Messages'), () => <Messages />], ['users', t('Foydalanuvchilar', 'Пользователи', 'Users'), () => <Users />], ['money', t('Komissiya', 'Комиссия', 'Commission'), () => <Money />], ['integrations', t('Integratsiyalar', 'Интеграции', 'Integrations'), () => <Integrations />],
  ]} />;
}
