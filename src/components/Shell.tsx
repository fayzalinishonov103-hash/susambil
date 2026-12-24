import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { isDemo } from '../lib/data/index.ts';
import { LANGS, LANG_NAMES, href } from '../lib/i18n.ts';
import { UZS_LABEL } from '../lib/money.ts';
import { useQuery, useStore } from '../lib/store.tsx';
import { ContactLines } from './ContactLines.tsx';
import { A, Icon, type IconName } from './ui.tsx';

function Dot({ n }: { n: number }) {
  const { t } = useStore();
  return <span className="grid size-5 place-items-center rounded-full bg-pine text-xs font-semibold text-white"><span aria-hidden="true">{n}</span><span className="sr-only">{t('yangi javob', 'новый ответ', 'new reply')}</span></span>;
}

export function Shell({ children }: { children: ReactNode }) {
  const { t, lang, path, currency, setCurrency, user, trip, toast, guest, replies } = useStore();
  const [query] = useQuery();
  const search = query.size ? `?${query}` : '';
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const home = path === '/'; // its header lies over the picture until the page is scrolled
  const [moved, setMoved] = useState(false);
  useEffect(() => { const look = () => setMoved(scrollY > 60); look(); addEventListener('scroll', look, { passive: true }); return () => removeEventListener('scroll', look); }, []);

  const clear = home && !moved && !open;

  const main: [string, string][] = [
    ['/destinations/', t('Yo‘nalishlar', 'Направления', 'Destinations')], ['/transport/', t('Transport', 'Транспорт', 'Transport')], ['/hotels/', t('Turar joy', 'Отели', 'Hotels')],
    ['/tours/', t('Tajribalar', 'Впечатления', 'Experiences')], ['/guides/', t('Gidlar', 'Гиды', 'Guides')], ['/hidden/', t('Yashirin joylar', 'Скрытые места', 'Hidden Uzbekistan')],
  ];
  const plans: [string, string][] = [['/planner/', t('Aqlli reja', 'Умный план', 'Smart planner')], ['/routes/', t('Tayyor marshrutlar', 'Готовые маршруты', 'Ready routes')]];
  const small: [string, string][] = [['/when/', t('Qachon borish', 'Когда ехать', 'When to go')], ['/food/', t('Milliy taomlar', 'Кухня', 'Food')], ['/visa/', t('Viza', 'Виза', 'Visa')], ['/tips/', t('Maslahatlar', 'Советы', 'Tips')], ['/contact/', t('Aloqa', 'Контакты', 'Contact')], ['/request/', t('So‘rovim holati', 'Статус заявки', 'My request')]];
  const foot: [string, string][] = [...plans, ...small, ['/about/', t('Biz haqimizda', 'О нас', 'About us')], ['/partners/', t('Hamkorlik', 'Партнёрам', 'For partners')], ['/privacy/', t('Maxfiylik', 'Конфиденциальность', 'Privacy')], ['/credits/', t('Suratlar mualliflari', 'Авторы фотографий', 'Photo credits')]];
  const icons: Record<string, IconName> = { '/destinations/': 'compass', '/transport/': 'train', '/hotels/': 'bed', '/tours/': 'spark', '/guides/': 'guide', '/hidden/': 'camel', '/routes/': 'signpost', '/planner/': 'route' };
  const account = user ? { traveller: '/dashboard/', partner: '/partner/', admin: '/admin/' }[user.role] : guest ? '/request/' : '/login/';
  const accountName = user ? t('Kabinet', 'Кабинет', 'Dashboard') : guest ? t('So‘rovim', 'Заявка', 'My request') : t('Kirish', 'Войти', 'Sign in');
  const cur = (p: string) => (p !== '/' && path.startsWith(p) ? 'page' : path === p ? 'page' : undefined) as 'page' | undefined;
  const tabs: [IconName, string, string][] = [['home', '/', t('Asosiy', 'Главная', 'Home')], ['search', '/search/', t('Qidiruv', 'Поиск', 'Search')], ['route', '/planner/', t('Reja', 'План', 'Plan')], ['bag', '/trip/', t('Safarim', 'Поездка', 'My trip')], ['user', account, accountName]];
  const langLinks = <div className="flex" role="group" aria-label={t('Til', 'Язык', 'Language')}>{LANGS.map((l) => <Link key={l} to={href(l, path) + search} lang={l} title={LANG_NAMES[l]} aria-current={l === lang ? 'true' : undefined} className="px-2 py-2.5 text-sm uppercase opacity-70 aria-[current]:font-semibold aria-[current]:opacity-100 ">{l}</Link>)}</div>;
  const money = <div className="flex" role="group" aria-label={t('Valyuta', 'Валюта', 'Currency')}>{(['UZS', 'USD'] as const).map((c) => <button key={c} type="button" title={c} aria-pressed={currency === c} onClick={() => setCurrency(c)} className="px-2 py-2.5 text-sm opacity-70 aria-pressed:font-semibold aria-pressed:opacity-100">{c === 'USD' ? '$' : UZS_LABEL[lang]}</button>)}</div>;

  return (
    <>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')!.focus(); }} className="absolute -top-20 left-4 z-50 rounded-b-lg bg-pine px-4 py-3 text-white focus:top-0">{t('Asosiy qismga o‘tish', 'К содержанию', 'Skip to content')}</a>
      {isDemo && !home && <aside aria-label="Demo" className="no-print bg-sand-soft py-1 text-center text-[0.8rem] text-mute"><span className="wrap block md:hidden">{t('Demo: so‘rovlar hech kimga yuborilmaydi', 'Демо: заявки никому не отправляются', 'Demo: requests are sent to nobody')}</span><span className="wrap block max-md:hidden">{t('Demo rejim: takliflar namunaviy, so‘rovlar faqat shu brauzerda saqlanadi.', 'Демо-режим: предложения примерные, заявки хранятся только в этом браузере.', 'Demo mode: offers are samples and requests stay in this browser.')}</span></aside>}
      <header className={`${home ? 'fixed inset-x-0' : 'sticky'} top-0 z-30 border-b transition-colors duration-500 ${clear ? 'border-transparent text-white' : 'border-line bg-white text-ink'}`}>
        <div className="wrap flex min-h-14 items-center gap-3 md:min-h-17 md:gap-5">
          <A to="/" className="font-display text-[1.35rem] font-semibold tracking-tight">SUSAMBIL</A>
          <nav className="ml-1 hidden gap-4 whitespace-nowrap xl:flex min-[88rem]:gap-5" aria-label={t('Asosiy menyu', 'Главное меню', 'Main menu')}>
            {main.map(([p, name]) => <A key={p} to={p} aria-current={cur(p)} className="py-2 text-[0.93rem] decoration-current min-[88rem]:text-[0.97rem] decoration-2 underline-offset-8 hover:underline aria-[current]:underline">{name}</A>)}
          </nav>
          <div className="ml-auto flex items-center gap-1 md:gap-3">
            <div className="md:hidden">{langLinks}</div>
            <A to="/search/" className="hidden size-11 place-items-center md:grid" aria-label={t('Qidiruv', 'Поиск', 'Search')}><Icon name="search" /></A>
            <div className="hidden items-center md:flex">{money}<span className="mx-1.5 h-4 w-px bg-current opacity-20" />{langLinks}</div>
            <A to="/trip/" className="relative hidden size-11 place-items-center md:grid" aria-label={`${t('Mening safarim', 'Моя поездка', 'My trip')}: ${trip.length}`}><Icon name="bag" />{trip.length > 0 && <span className="absolute top-0.5 right-0 grid size-5 place-items-center rounded-full bg-pine text-xs font-semibold text-white">{trip.length}</span>}</A>
            <A to={account} className="btn btn-sm whitespace-nowrap border border-current/25 max-md:hidden"><Icon name="user" />{accountName}{replies > 0 && <Dot n={replies} />}</A>
            <button type="button" className="grid size-11 place-items-center" aria-expanded={open} aria-controls="menu" aria-label={t('Menyu', 'Меню', 'Menu')} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} className="size-7!" /></button>
          </div>
        </div>
        <div id="menu" hidden={!open} className="max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-line pb-24 xl:pb-6">
          <nav className="wrap grid grid-cols-2 gap-x-5 py-2 md:gap-x-8 md:py-4 lg:grid-cols-3" aria-label={t('Barcha bo‘limlar', 'Все разделы', 'All sections')}>
            {[...plans, ...main].map(([p, name]) => <A key={p} to={p} aria-current={cur(p)} className="flex items-center gap-3 border-b border-line py-3 font-display text-lg font-medium leading-tight tracking-tight md:text-xl hover:text-pine aria-[current]:text-pine"><Icon name={icons[p]} look="duo" className="size-7! text-pine" />{name}</A>)}
          </nav>
          <div className="wrap flex flex-wrap items-center gap-x-5 gap-y-1 pt-2">{small.map(([p, name]) => <A key={p} to={p} aria-current={cur(p)} className="py-2 text-mute hover:text-pine aria-[current]:text-pine">{name}</A>)}{guest && <A to="/login/" className="py-2 text-mute hover:text-pine">{t('Kirish', 'Войти', 'Sign in')}</A>}<span className="md:hidden">{money}</span></div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">{children}</main>
      <footer className="border-t border-line bg-sand-soft pb-16 md:pb-0">
        <div className="wrap grid grid-cols-2 gap-x-6 gap-y-5 py-8 md:py-14 md:grid-cols-[2fr_1fr_1fr]">
          <div className="max-md:col-span-2">
            <p className="font-display text-2xl font-semibold tracking-tight">SUSAMBIL</p>
            <p className="mt-3 max-w-[38ch] text-mute">{t('O‘zbekistonni kashf eting. Butun safaringiz bitta platformada.', 'Откройте Узбекистан. Всё путешествие на одной платформе.', 'Discover Uzbekistan. Your Journey, One Platform.')}</p>
            <ContactLines className="mt-4 text-mute" />
          </div>
          {[main, foot].map((list, i) => (
            <nav key={i} aria-label={i ? t('Boshqa sahifalar', 'Другие страницы', 'More pages') : t('Xizmatlar', 'Услуги', 'Services')}>{list.map(([p, name]) => <A key={p} to={p} className="block py-1.5 max-md:py-2 max-md:text-[0.92rem] max-xs:text-[0.86rem] hover:text-pine">{name}</A>)}</nav>
          ))}
        </div>
      </footer>
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label={t('Tezkor menyu', 'Быстрое меню', 'Quick menu')}>
        {tabs.map(([icon, p, name]) => <A key={icon} to={p} aria-current={cur(p)} className="relative grid min-h-16 content-center justify-items-center gap-0.5 text-[0.8rem] aria-[current]:font-semibold aria-[current]:text-pine"><Icon name={icon} look={cur(p) ? 'fill' : 'line'} className="size-7!" />{name}{icon === 'user' && replies > 0 && <span className="absolute top-1.5 left-1/2 ml-2"><Dot n={replies} /></span>}{icon === 'bag' && trip.length > 0 && <span className="absolute top-1.5 left-1/2 ml-2 grid size-5 place-items-center rounded-full bg-pine text-xs font-semibold text-white">{trip.length}</span>}</A>)}
      </nav>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-36 z-40 grid justify-items-center px-4 md:bottom-8">{toast && <p className="rounded-xl bg-ink px-5 py-3 text-white shadow-lg">{toast}</p>}</div>
    </>
  );
}
