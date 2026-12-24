import { useState, type FormEvent } from 'react';
import { getApi, isDemo } from '../lib/data/index.ts';
import type { BookingItem } from '../lib/data/types.ts';
import { keep } from '../lib/requests.ts';
import { useStore } from '../lib/store.tsx';
import { A, Field, Icon, Notice } from './ui.tsx';

/** Sends the chosen services. A name and a phone number are enough, no account is needed. */
export function RequestForm({ items, done }: { items: BookingItem[]; done: (code: string) => void }) {
  const { t, lang, user, explain, checkReplies } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget), v = (k: string) => String(form.get(k)).trim();
    setBusy(true); setError('');
    try {
      const code = await (await getApi()).requestBookings(items, { contact_name: v('name'), phone: v('phone'), note: v('note'), lang });
      if (!user) keep({ code, phone: v('phone') });
      checkReplies();
      done(code);
    } catch (err) { setError(explain(err)); setBusy(false); }
  };
  return (
    <form key={user?.id} className="grid gap-4 border-t border-line pt-5" onSubmit={(e) => void send(e)}>
      <Field label={t('Ismingiz', 'Ваше имя', 'Your name')} name="name" required maxLength={100} autoComplete="name" defaultValue={user?.full_name} />
      <Field label={t('Telefon', 'Телефон', 'Phone')} name="phone" type="tel" required minLength={7} maxLength={30} pattern="[+\d\s\(\)\-]*(\d[\s\(\)\-]*){7,}" autoComplete="tel" defaultValue={user?.phone} placeholder="+998 90 123 45 67" />
      <label className="field">{t('Izoh', 'Комментарий', 'Note')}<textarea name="note" rows={2} maxLength={1000} placeholder={t('Ixtiyoriy', 'Необязательно', 'Optional')} /></label>
      {error && <Notice bad>{error}</Notice>}
      <button className="btn btn-pine" disabled={busy}><Icon name="send" />{t('So‘rovni yuborish', 'Отправить заявку', 'Send request')}</button>
      {!user && <p className="text-[0.95rem] text-mute">{t('Hisob ochish shart emas.', 'Аккаунт не нужен.', 'You do not need an account.')}</p>}
    </form>
  );
}

export function Sent({ code }: { code: string }) {
  const { t, user } = useStore();
  return (
    <div>
      <Icon name="check" look="duo" className="size-12! text-pine" />
      <h2 className="mt-3">{t('So‘rov qabul qilindi', 'Заявка принята', 'Request received')}</h2>
      <p className="mt-3 text-lg">{t('So‘rov raqami', 'Номер заявки', 'Request number')}: <strong className="font-display text-xl font-semibold tracking-tight text-pine">{code}</strong></p>
      <p className="mt-2">{isDemo ? t('Bu demo: so‘rov faqat shu brauzerda turadi va hech kimga yuborilmadi. Uni hamkor yoki admin hisobiga kirib tasdiqlab ko‘rishingiz mumkin.', 'Это демо: заявка хранится только в этом браузере и никому не отправлена. Её можно подтвердить, войдя как партнёр или администратор.', 'This is a demo: the request stays in this browser and was sent to nobody. You can confirm it by signing in as the partner or the admin.')
        : t('Bu hali tasdiqlangan bron emas. Javob holat sahifasida ko‘rinadi, raqamni saqlab qo‘ying.', 'Это ещё не подтверждённая бронь. Ответ появится на странице заявки, сохраните номер.', 'This is not a confirmed booking yet. The reply appears on the status page, so keep the number.')}</p>
      <div className="mt-6 flex flex-wrap gap-3"><A to={user ? '/dashboard/' : '/request/'} className="btn btn-pine">{t('Holatini ko‘rish', 'Посмотреть статус', 'See its status')}</A></div>
    </div>
  );
}
