import { useState, type FormEvent } from 'react';
import { Price } from '../../components/ListingCard.tsx';
import { Chips, DemoTag, Empty, Field, Icon, Notice, useCityName, type IconName } from '../../components/ui.tsx';
import { KIND, ROLE, STATUS, SUB } from '../../content/labels.ts';
import type { BookingStatus, Kind, Listing } from '../../lib/data/types.ts';
import { isDemo } from '../../lib/data/index.ts';
import { PLANNED, paymentProviders, transportProviders } from '../../lib/integrations.ts';
import { useData, useQuery, useStore } from '../../lib/store.tsx';
import { BookingRow, Dash, Manage, Stat, useAct, useDate, useMore } from './common.tsx';
import { ListingForm, ListingStatus, earned } from './Partner.tsx';

/** The first thing to open in the morning: whatever is waiting for the administrator. */
function Today() {
  const { t } = useStore();
  const [, set] = useQuery();
  const list = useData(async (api) => { const [bookings, listings, partners, messages] = await Promise.all([api.bookings('all'), api.listings('all'), api.partners(), api.messages()]); return { bookings: bookings.filter((b) => b.status === 'pending').reverse(), listings: listings.filter((l) => l.status === 'pending').length, partners: partners.filter((p) => p.status === 'pending').length, messages: messages.filter((m) => !m.done).length }; });
  const act = useAct(list.reload);
  if (!list.data) return null;
  const { bookings, listings, partners, messages } = list.data;
  const jobs: [string, IconName, number, string][] = [
    ['requests', 'bag', bookings.length, t('so‘rov javob kutmoqda', 'заявок ждут ответа', 'requests waiting for a reply')], ['listings', 'bed', listings, t('taklifni tekshirish kerak', 'предложений на проверку', 'listings to check')],
    ['partners', 'partner', partners, t('hamkor arizasi', 'анкет партнёров', 'partner applications')], ['messages', 'chat', messages, t('xabarga javob berilmagan', 'сообщений без ответа', 'messages without an answer')],
  ];
  return <>
    <h2>{jobs.some((j) => j[2]) ? t('Bugun nima qilish kerak', 'Что сделать сегодня', 'What to do today') : t('Hammasi bajarilgan', 'Всё сделано', 'All done')}</h2>
    <ul className="mt-4 grid grid-cols-2 gap-3 md:mt-6 lg:grid-cols-4">{jobs.map(([tab, icon, n, name]) => <li key={tab}><button type="button" onClick={() => set({ tab })} className={`grid size-full content-start justify-items-start gap-1 rounded-2xl border p-4 text-left ${n ? 'border-pine/40 bg-pine-soft' : 'border-line text-mute'}`}><Icon name={n ? icon : 'check'} look="duo" className="size-8! text-pine" /><strong className="font-display text-4xl font-semibold tracking-tight">{n}</strong><span className="leading-snug">{name}</span></button></li>)}</ul>
    {bookings.length > 0 && <><h2 className="mt-8 text-2xl! md:mt-12 md:text-3xl!">{t('Eng uzoq kutayotganlari', 'Ждут дольше всех', 'Waiting the longest')}</h2><ul>{bookings.slice(0, 5).map((b) => <BookingRow key={b.id} b={b} contact actions={<Manage b={b} act={(s, p) => void act((api) => api.setBooking(b.id, s, p))} />} />)}</ul></>}
  </>;
}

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
  return <><div className="flex flex-wrap items-center justify-between gap-3 max-sm:*:min-w-0 max-sm:flex-col max-sm:items-stretch"><Chips label={t('Holati', 'Статус', 'Status')} value={show} onChange={setShow} options={[['all', t('Hammasi', 'Все', 'All')], ['pending', t('Tekshiruvda', 'На проверке', 'In review')], ['published', t('Saytda', 'На сайте', 'Live')], ['hidden', t('Yashirilgan', 'Скрытые', 'Hidden')]]} /><button type="button" className="btn btn-pine btn-sm max-sm:order-first" onClick={() => setEdit('new')}>{t('Taklif qo‘shish', 'Добавить', 'Add a listing')}</button></div>
    <label className="mt-3 flex max-w-md items-center gap-3 rounded-xl border border-[#8b979a] px-3"><Icon name="search" /><span className="sr-only">{t('Takliflardan qidirish', 'Поиск по предложениям', 'Search listings')}</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Nomi yoki shahar', 'Название или город', 'Name or city')} className="min-h-11 w-full min-w-0 outline-none" /></label>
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
  const save = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget), n = (k: string) => Number(f.get(k)); const next = { commission: { stay: n('stay'), transport: n('transport'), experience: n('experience'), guide: n('guide') }, package_discount: n('discount'), contact: settings.contact }; void act((api) => api.saveSettings(next)).then((ok) => ok && setSettings(next)); };
  const contacts = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k)).trim(); const next = { ...settings, contact: { phone: v('phone'), telegram: v('telegram').replace(/^(https?:\/\/)?(t\.me\/)?@?/, ''), address: v('address'), hours: v('hours') } }; void act((api) => api.saveSettings(next)).then((ok) => ok && setSettings(next)); };
  const c = settings.contact;
  return <div className="grid gap-12"><form className="grid max-w-2xl gap-5 sm:grid-cols-2" onSubmit={contacts}><div className="sm:col-span-2"><h2>{t('Aloqa ma’lumotlari', 'Контакты', 'Contact details')}</h2><p className="mt-2 text-mute">{t('Aloqa sahifasida va sayt pastida chiqadi. Bo‘sh qolgani ko‘rinmaydi.', 'Показываются на странице контактов и внизу сайта. Пустые поля не видны.', 'Shown on the contact page and at the foot of the site. Empty ones stay hidden.')}</p></div>
    <Field label={t('Telefon', 'Телефон', 'Phone')} name="phone" type="tel" maxLength={30} defaultValue={c.phone} placeholder="+998" /><Field label="Telegram" name="telegram" maxLength={60} defaultValue={c.telegram && `@${c.telegram}`} placeholder="@" autoCapitalize="none" /><Field label={t('Manzil', 'Адрес', 'Address')} name="address" maxLength={200} defaultValue={c.address} /><Field label={t('Ish vaqti', 'Часы работы', 'Opening hours')} name="hours" maxLength={100} defaultValue={c.hours} /><button className="btn btn-pine justify-self-start">{t('Aloqani saqlash', 'Сохранить контакты', 'Save contacts')}</button></form>
    <form className="grid max-w-2xl gap-5 sm:grid-cols-2" onSubmit={save}><h2 className="sm:col-span-2">{t('Komissiya, %', 'Комиссия, %', 'Commission, %')}</h2>{(['stay', 'transport', 'experience', 'guide'] as Kind[]).map((k) => <Field key={k} label={tx(KIND[k])} name={k} type="number" min={0} max={50} step="0.5" required defaultValue={settings.commission[k]} />)}<div className="sm:col-span-2"><Field label={t('Paket chegirmasi, %', 'Скидка на пакет, %', 'Package discount, %')} name="discount" type="number" min={0} max={50} step="0.5" required defaultValue={settings.package_discount} hint={t('Uch va undan ortiq xil xizmat tanlansa qo‘llanadi.', 'Применяется, если выбрано три и более вида услуг.', 'Applies when three or more kinds of service are chosen.')} /></div><p className="text-mute sm:col-span-2">{t('Yangi foiz faqat keyingi so‘rovlarga ta’sir qiladi.', 'Новый процент действует только для следующих заявок.', 'A new rate only affects later requests.')}</p><button className="btn btn-pine justify-self-start">{t('Saqlash', 'Сохранить', 'Save')}</button></form></div>;
}

function Telegram() {
  const { t } = useStore();
  const now = useData((api) => api.telegram());
  const act = useAct(now.reload);
  const save = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); void act((api) => api.saveTelegram(String(f.get('token')).trim(), String(f.get('chat')).trim())); };
  if (isDemo) return <section className="grid gap-3"><h2 className="text-3xl!">{t('Telegram xabarlari', 'Уведомления в Telegram', 'Telegram alerts')}</h2><Notice>{t('Yangi so‘rov, xabar va hamkor arizasi Telegram’ingizga keladi. Bu sayt Supabase’ga ulangach shu yerdan yoqiladi.', 'Новые заявки, сообщения и анкеты партнёров будут приходить в Telegram. Включается здесь после подключения Supabase.', 'New requests, messages and partner applications will reach your Telegram. Turn it on here once Supabase is connected.')}</Notice></section>;
  if (!now.data) return null;
  const { on, code } = now.data;
  return <section className="grid gap-4"><h2 className="text-3xl!">{t('Telegram xabarlari', 'Уведомления в Telegram', 'Telegram alerts')}</h2>
    {on ? <>
      <p className="text-lg" role="status">{code === 200 ? t('Yoqilgan. Oxirgi xabar yetib bordi.', 'Включено. Последнее сообщение доставлено.', 'On. The latest alert was delivered.') : code === null ? t('Yoqilgan. Telegram javobi kutilmoqda, bir necha soniyadan keyin tekshiring.', 'Включено. Ждём ответа Telegram, проверьте через несколько секунд.', 'On. Waiting for Telegram, check again in a few seconds.') : t(`Telegram xabarni qabul qilmadi (${code}). Tokenni va chat raqamini tekshiring, botga Start bosilganiga ishonch hosil qiling.`, `Telegram не принял сообщение (${code}). Проверьте токен и номер чата и нажмите Start в боте.`, `Telegram refused the message (${code}). Check the token and chat id, and press Start in the bot.`)}</p>
      <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-pine btn-sm" onClick={now.reload}>{t('Tekshirish', 'Проверить', 'Check')}</button><button type="button" className="btn btn-line btn-sm" onClick={() => void act((api) => api.saveTelegram('', ''))}>{t('O‘chirish', 'Отключить', 'Turn off')}</button></div>
    </> : <form className="grid gap-4 sm:grid-cols-2" onSubmit={save}>
      <ol className="grid list-decimal gap-1 pl-5 sm:col-span-2"><li>{t('Telegram’da @BotFather’ga /newbot yozing va bergan tokenini shu yerga qo‘ying.', 'Напишите /newbot боту @BotFather и вставьте сюда токен.', 'Send /newbot to @BotFather in Telegram and paste the token here.')}</li><li>{t('Yangi botingizni ochib, Start bosing.', 'Откройте нового бота и нажмите Start.', 'Open your new bot and press Start.')}</li><li>{t('Chat raqamingizni @userinfobot aytib beradi (Id).', 'Номер чата подскажет @userinfobot (Id).', 'Your chat id is the Id that @userinfobot tells you.')}</li></ol>
      <Field label={t('Bot tokeni', 'Токен бота', 'Bot token')} name="token" required autoComplete="off" pattern="[0-9]+:[A-Za-z0-9_\-]{20,}" /><Field label={t('Chat raqami', 'Номер чата', 'Chat id')} name="chat" required autoComplete="off" pattern="-?[0-9]+" />
      <button className="btn btn-pine justify-self-start">{t('Yoqish va sinov xabari yuborish', 'Включить и отправить пробное', 'Turn on and send a test')}</button>
    </form>}
  </section>;
}

function Integrations() {
  const { t, tx } = useStore();
  const live = new Set([...transportProviders, ...paymentProviders].map((p) => p.id));
  return <div className="grid max-w-3xl gap-6"><Telegram /><h2 className="mt-4 text-3xl!">{t('Tashqi xizmatlar', 'Внешние сервисы', 'Outside services')}</h2><Notice>{t('Tashqi xizmatlar hali ulanmagan. Ulanganda jonli jadval va to‘lov shu yerdan yoqiladi, sayt sahifalari o‘zgarmaydi.', 'Внешние сервисы пока не подключены. После подключения появятся живое расписание и оплата, страницы сайта менять не придётся.', 'Outside services are not connected yet. Once they are, live timetables and payment appear without changing any page.')}</Notice><ul>{PLANNED.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4"><div><h3>{tx(p.name)}</h3><p className="text-mute">{tx(p.note)}</p></div><span className={`tag ${live.has(p.id) ? 'bg-pine text-white' : 'bg-sand text-pine-deep'}`}>{live.has(p.id) ? t('Ulangan', 'Подключено', 'Connected') : t('Ulanmagan', 'Не подключено', 'Not connected')}</span></li>)}</ul></div>;
}

export function Admin() {
  const { t } = useStore();
  return <Dash role="admin" title={t('Boshqaruv paneli', 'Панель управления', 'Admin dashboard')} tabs={[
    ['today', t('Bugun', 'Сегодня', 'Today'), () => <Today />], ['requests', t('So‘rovlar', 'Заявки', 'Requests'), () => <Requests />], ['listings', t('Takliflar', 'Предложения', 'Listings'), () => <Listings />], ['partners', t('Hamkorlar', 'Партнёры', 'Partners'), () => <PartnersTab />],
    ['messages', t('Xabarlar', 'Сообщения', 'Messages'), () => <Messages />], ['users', t('Foydalanuvchilar', 'Пользователи', 'Users'), () => <Users />], ['money', t('Sozlamalar', 'Настройки', 'Settings'), () => <Money />], ['integrations', t('Integratsiyalar', 'Интеграции', 'Integrations'), () => <Integrations />],
  ]} />;
}
