import { useEffect, useState, type FormEvent } from 'react';
import { A, Field, Head, Notice } from '../components/ui.tsx';
import { getApi } from '../lib/data/index.ts';
import type { OpenBooking } from '../lib/data/types.ts';
import { forget, keep, kept, markSeen } from '../lib/requests.ts';
import { useQuery, useStore } from '../lib/store.tsx';
import { BookingRow } from './dash/common.tsx';

/** Where a guest without an account sees the answer to a request. */
export function RequestStatus() {
  const { t, explain, checkReplies } = useStore();
  const [q, , awake] = useQuery();
  const [groups, setGroups] = useState<{ code: string; phone: string; rows: OpenBooking[] }[]>([]);
  const [error, setError] = useState('');
  const load = async () => {
    const api = await getApi();
    const all = await Promise.all(kept().map(async (k) => ({ ...k, rows: await api.requestStatus(k.code, k.phone) })));
    setGroups(all.filter((g) => g.rows.length));
    markSeen(all.flatMap((g) => g.rows));
    checkReplies();
  };
  useEffect(() => { load().catch((e) => setError(explain(e))); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const find = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), code = String(f.get('code')).trim().toUpperCase(), phone = String(f.get('phone')).trim();
    setError('');
    try {
      if (!(await (await getApi()).requestStatus(code, phone)).length) return setError(t('Bunday so‘rov topilmadi. Raqam va telefonni tekshiring.', 'Заявка не найдена. Проверьте номер и телефон.', 'No such request. Check the number and the phone.'));
      keep({ code, phone });
      form.reset();
      await load();
    } catch (err) { setError(explain(err)); }
  };
  const cancel = async (g: { code: string; phone: string }, id: string) => { try { await (await getApi()).cancelRequest(g.code, g.phone, id); await load(); } catch (err) { setError(explain(err)); } };
  return (
    <>
      <Head title={t('So‘rovim holati', 'Статус заявки', 'My request')} lead={t('Hisob ochmasdan yuborgan so‘rovingizga javob shu yerda chiqadi.', 'Здесь появится ответ на заявку, отправленную без аккаунта.', 'Replies to requests sent without an account appear here.')} />
      <div className="wrap grid gap-8 py-5 md:py-12 lg:grid-cols-[1.6fr_1fr] lg:items-start lg:gap-14">
        <div>
          {!groups.length && <p className="text-lg">{t('Bu brauzerda so‘rov yo‘q. Raqamini kiritib toping.', 'В этом браузере заявок нет. Найдите её по номеру.', 'There are no requests in this browser. Find yours by its number.')}</p>}
          {groups.map((g) => <section key={g.code} className="mb-8"><div className="flex items-center justify-between gap-4"><h2 className="text-2xl! md:text-3xl!">{g.code}</h2><button type="button" className="link min-h-11 text-[0.95rem]" onClick={() => { forget(g.code); void load(); }}>{t('Bu yerdan olib tashlash', 'Убрать отсюда', 'Remove from here')}</button></div>
            <ul>{g.rows.map((b) => <BookingRow key={b.id} b={b} actions={(b.status === 'pending' || b.status === 'confirmed') && <button type="button" className="btn btn-line btn-sm" onClick={() => void cancel(g, b.id)}>{t('Bekor qilish', 'Отменить', 'Cancel')}</button>} />)}</ul></section>)}
        </div>
        <form key={String(awake)} className="grid gap-4 rounded-2xl bg-sand-soft p-4 md:p-6" onSubmit={(e) => void find(e)}>
          <h2 className="text-2xl! md:text-3xl!">{t('So‘rovni topish', 'Найти заявку', 'Find a request')}</h2>
          <Field label={t('So‘rov raqami', 'Номер заявки', 'Request number')} name="code" required minLength={6} maxLength={6} autoCapitalize="characters" autoComplete="off" defaultValue={q.get('code') ?? ''} />
          <Field label={t('Telefon', 'Телефон', 'Phone')} name="phone" type="tel" required minLength={7} maxLength={30} autoComplete="tel" placeholder="+998" />
          {error && <Notice bad>{error}</Notice>}
          <button className="btn btn-pine">{t('Ko‘rsatish', 'Показать', 'Show')}</button>
          <p className="text-[0.95rem]">{t('Hisobingiz bormi?', 'Есть аккаунт?', 'Have an account?')} <A to="/login/" className="link">{t('Kiring', 'Войдите', 'Sign in')}</A></p>
        </form>
      </div>
    </>
  );
}
