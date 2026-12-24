import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Chips, Field, Notice, Picture } from '../components/ui.tsx';
import { ROLE } from '../content/labels.ts';
import { DEMO_ACCOUNTS } from '../lib/data/demo.ts';
import { getApi, isDemo } from '../lib/data/index.ts';
import type { User } from '../lib/data/types.ts';
import { useQuery, useStore } from '../lib/store.tsx';

export const homeOf = (u: User) => ({ traveller: '/dashboard/', partner: '/partner/', admin: '/admin/' })[u.role];

export function Login() {
  const { t, tx, lang, setUser, reloadListings, explain, to } = useStore();
  const go = useNavigate();
  const [q] = useQuery();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.get('mode') === 'register') setMode('up'); }, [q]);

  const enter = async (get: () => Promise<User>) => {
    setBusy(true); setError('');
    try {
      const user = await get();
      setUser(user);
      void reloadListings();
      const next = q.get('next') ?? '';
      void go(to(/^\/(?!\/)/.test(next) ? next : homeOf(user)));
    } catch (e) { setError(explain(e)); } finally { setBusy(false); }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? '');
    void enter(async () => { const api = await getApi(); return mode === 'in' ? api.signIn(v('email'), v('password')) : api.signUp({ email: v('email'), password: v('password'), full_name: v('name'), phone: v('phone'), lang }); });
  };
  return (
    <div className="wrap grid gap-10 py-5 md:py-16 lg:grid-cols-2 lg:items-center lg:gap-20">
      <div className="gate mx-auto hidden aspect-[4/5] w-full max-w-md lg:block"><Picture photo="khivaGate" sizes="28rem" /></div>
      <div className="w-full max-w-lg">
        <h1 className="mb-3 md:mb-6">{mode === 'in' ? t('Kirish', 'Вход', 'Sign in') : t('Ro‘yxatdan o‘tish', 'Регистрация', 'Create an account')}</h1>
        <Chips label={t('Tanlang', 'Выберите', 'Choose')} value={mode} onChange={(m) => { setMode(m); setError(''); }} options={[['in', t('Hisobim bor', 'У меня есть аккаунт', 'I have an account')], ['up', t('Yangi hisob', 'Новый аккаунт', 'New account')]]} />
        <form key={mode} className="mt-4 grid gap-4 md:gap-5" onSubmit={submit}>
          {mode === 'up' && <><Field label={t('Ismingiz', 'Ваше имя', 'Your name')} name="name" required maxLength={100} autoComplete="name" /><Field label={t('Telefon', 'Телефон', 'Phone')} name="phone" type="tel" maxLength={30} autoComplete="tel" placeholder="+998" /></>}
          <Field label={isDemo ? t('Login yoki email', 'Логин или email', 'Login or email') : 'Email'} name="email" type={isDemo && mode === 'in' ? 'text' : 'email'} required autoComplete="username" autoCapitalize="none" />
          <Field label={t('Parol', 'Пароль', 'Password')} name="password" type="password" required minLength={mode === 'up' ? 8 : undefined} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} hint={mode === 'up' ? t('Kamida 8 belgi.', 'Не менее 8 знаков.', 'At least 8 characters.') : undefined} />
          {error && <Notice bad>{error}</Notice>}
          <button className="btn btn-gold" disabled={busy}>{mode === 'in' ? t('Kirish', 'Войти', 'Sign in') : t('Hisob ochish', 'Создать аккаунт', 'Create account')}</button>
        </form>
        {isDemo && <section className="mt-5 rounded-xl bg-sand-soft p-4 md:p-5"><h2 className="text-2xl!">{t('Demo hisoblar', 'Демо-аккаунты', 'Demo accounts')}</h2><p className="mt-1 text-mute">{t('Bir bosishda kiring va har bir kabinetni ko‘ring.', 'Войдите одним нажатием и посмотрите каждый кабинет.', 'Sign in with one tap and look at each dashboard.')}</p>
          <ul className="mt-4 grid gap-2">{DEMO_ACCOUNTS.map((a) => <li key={a.login}><button type="button" className="btn btn-line w-full justify-between! bg-white" onClick={() => void enter(async () => (await getApi()).signIn(a.login, a.password))}><span>{tx(ROLE[a.role])}</span><span className="font-normal text-mute">{a.login} / {a.password}</span></button></li>)}</ul></section>}
      </div>
    </div>
  );
}
