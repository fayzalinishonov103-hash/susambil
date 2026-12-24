import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useSearchParams, type SetURLSearchParams } from 'react-router';
import { DEMO_LISTINGS } from '../content/listings.ts';
import { getApi, isDemo } from './data/index.ts';
import { AppError, DEFAULT_SETTINGS, type Api, type BookingItem, type Listing, type Settings, type User } from './data/types.ts';
import { href, splitPath, type L, type Lang } from './i18n.ts';
import { kept, sentRequests, unseen } from './requests.ts';
import { defaultCurrency, money, type Currency } from './money.ts';

/** `day` is the day of the plan the service came from, so one start date can fill in all the others. */
export interface Line extends BookingItem { id: string; day?: number }
type T = (uz: string, ru: string, en: string) => string;

interface Store {
  /** Read through useQuery(). Taken here, outside <Routes>, because <Routes> is given the path without its language. */
  params: URLSearchParams; setParams: SetURLSearchParams;
  lang: Lang; path: string; t: T; tx: (l: L) => string; to: (path: string) => string;
  currency: Currency; setCurrency: (c: Currency) => void; price: (usd: number) => string;
  user: User | null; ready: boolean; setUser: (u: User | null) => void;
  listings: Listing[]; reloadListings: () => Promise<void>; settings: Settings; setSettings: (s: Settings) => void;
  favorites: string[]; toggleFavorite: (id: string) => void;
  trip: Line[]; setTrip: (fn: (t: Line[]) => Line[]) => void; addToTrip: (items: Omit<Line, 'id'>[]) => void;
  compare: string[]; toggleCompare: (id: string) => void;
  /** Requests sent from this browser without an account, and answers nobody has read yet. */
  guest: boolean; replies: number; checkReplies: () => void;
  toast: string; say: (text: string) => void; explain: (e: unknown) => string;
}
const Context = createContext<Store | null>(null);
export const useStore = () => useContext(Context)!;

const load = <V,>(key: string, fallback: V): V => { try { return JSON.parse(localStorage.getItem(`susambil.${key}`) ?? 'null') ?? fallback; } catch { return fallback; } };
const save = (key: string, value: unknown) => { try { localStorage.setItem(`susambil.${key}`, JSON.stringify(value)); } catch { /* storage is off */ } };
const lineId = () => Math.random().toString(36).slice(2);

export function Provider({ pathname, children }: { pathname: string; children: ReactNode }) {
  const [lang, path] = splitPath(pathname);
  const [params, setParams] = useSearchParams();
  const [currency, setCurrencyState] = useState<Currency | null>(null);
  const [user, setUserState] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [listings, setListings] = useState<Listing[]>(isDemo ? DEMO_LISTINGS : []);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [trip, setTripState] = useState<Line[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [toast, setToast] = useState('');

  const t = useCallback<T>((uz, ru, en) => ({ uz, ru, en })[lang], [lang]);
  const cur = currency ?? defaultCurrency(lang);

  const [guest, setGuest] = useState(false);
  const [replies, setReplies] = useState(0);
  const checkReplies = useCallback(() => {
    setGuest(!user && kept().length > 0);
    if (user ? user.role !== 'traveller' : !kept().length) return setReplies(0);
    sentRequests(user).then((rows) => setReplies(unseen(rows)), () => {});
  }, [user]);
  useEffect(() => { if (ready) checkReplies(); }, [ready, path, checkReplies]);

  const reloadListings = useCallback(async () => setListings(await (await getApi()).listings('mine')), []);
  const setUser = useCallback((u: User | null) => {
    setUserState(u);
    void getApi().then((api) => api.favorites()).then(setFavorites, () => setFavorites([]));
  }, []);

  useEffect(() => {
    setCurrencyState(load<Currency | null>('currency', null));
    setTripState(load<Line[]>('trip', []));
    void (async () => {
      const api = await getApi();
      await Promise.allSettled([reloadListings(), api.settings().then(setSettings), api.currentUser().then(setUser)]);
      setReady(true);
    })();
  }, [reloadListings, setUser]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 3500); return () => clearTimeout(timer); }, [toast]);

  const setTrip = useCallback((fn: (l: Line[]) => Line[]) => setTripState((old) => { const next = fn(old); save('trip', next); return next; }), []);

  const value = useMemo<Store>(() => ({
    params, setParams, lang, path, t, tx: (l) => l[lang], to: (p) => href(lang, p),
    currency: cur, setCurrency: (c) => { save('currency', c); setCurrencyState(c); }, price: (usd) => money(lang, cur, usd),
    user, ready, setUser, listings, reloadListings, settings, setSettings, favorites,
    toggleFavorite: (id) => {
      const on = !favorites.includes(id);
      setFavorites((f) => (on ? [...f, id] : f.filter((x) => x !== id)));
      void getApi().then((api) => api.setFavorite(id, on));
      setToast(on ? t('Saqlandi. Kabinetdagi sevimlilarda turadi.', 'Сохранено. Ищите в избранном в кабинете.', 'Saved. You will find it under favourites.') : t('Sevimlilardan olindi', 'Убрано из избранного', 'Removed from favourites'));
    },
    trip, setTrip,
    addToTrip: (items) => {
      setTrip((old) => [...old, ...items.map((i) => ({ ...i, id: lineId() }))]);
      setToast(t('Safaringizga qo‘shildi', 'Добавлено в поездку', 'Added to your trip'));
    },
    compare,
    toggleCompare: (id) => {
      if (!compare.includes(id) && compare.length === 3) return setToast(t('Bir vaqtda 3 tagacha solishtiriladi', 'Сравнить можно до 3 вариантов', 'You can compare up to 3 options'));
      setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
    },
    guest, replies, checkReplies, toast, say: setToast,
    explain: (e) => {
      const code = e instanceof AppError ? e.code : 'failed';
      return {
        login: t('Login yoki parol noto‘g‘ri.', 'Неверный логин или пароль.', 'Wrong email or password.'),
        taken: t('Bu manzil bilan hisob bor. Kirib ko‘ring.', 'Такой аккаунт уже есть. Попробуйте войти.', 'This email already has an account. Try signing in.'),
        weak: t('Parol kamida 8 belgi bo‘lsin.', 'Пароль должен быть не короче 8 знаков.', 'Use a password of at least 8 characters.'),
        confirm: t('Emailingizga tasdiqlash xati yuborildi. Undagi havolani bosing, keyin kiring.', 'Мы отправили письмо для подтверждения. Перейдите по ссылке в нём и войдите.', 'We sent a confirmation email. Open the link in it, then sign in.'),
        auth: t('Avval hisobingizga kiring.', 'Сначала войдите в аккаунт.', 'Sign in first.'),
        forbidden: t('Bu amalga ruxsat yo‘q.', 'На это действие нет прав.', 'You are not allowed to do this.'),
        closed: t('Tanlangan kunlardan biri band. Boshqa sana tanlang.', 'Один из выбранных дней занят. Выберите другую дату.', 'One of the chosen days is taken. Pick another date.'),
        failed: t('Bajarilmadi. Internetni tekshirib, qayta urinib ko‘ring.', 'Не получилось. Проверьте интернет и попробуйте ещё раз.', 'That did not work. Check your connection and try again.'),
      }[code];
    },
  }), [params, setParams, lang, path, t, cur, user, ready, setUser, listings, reloadListings, settings, favorites, trip, setTrip, compare, guest, replies, checkReplies, toast]);

  return <Context value={value}>{children}</Context>;
}

/** Loads something from the backend and keeps it until reload() is called. */
export function useData<V>(fetcher: (api: Api) => Promise<V>, deps: unknown[] = []): { data: V | undefined; error: unknown; reload: () => void } {
  const [state, setState] = useState<{ data?: V; error?: unknown }>({});
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    getApi().then(fetcher).then((data) => live && setState({ data }), (error) => live && setState({ error }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);
  return { data: state.data, error: state.error, reload: () => setTick((n) => n + 1) };
}

const never = () => () => {};
const EMPTY = new URLSearchParams();
/** The address query. Empty while a prerendered page wakes up, so the first render matches the HTML. */
export function useQuery() {
  const { params, setParams } = useStore();
  const awake = useSyncExternalStore(never, () => true, () => false);
  const query = awake ? params : EMPTY;
  return [query, (change: Record<string, string>) => setParams((old) => {
    const next = new URLSearchParams(old);
    for (const [k, v] of Object.entries(change)) v ? next.set(k, v) : next.delete(k);
    return next;
  }, { replace: true, preventScrollReset: true }), awake] as const;
}
