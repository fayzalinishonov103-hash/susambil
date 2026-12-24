import { useEffect, useRef, useState } from 'react';
import { PREP } from '../content/prep.ts';
import { saveCalendar } from '../lib/calendar.ts';
import { addDays } from '../lib/dates.ts';
import { dayMonth, days } from '../lib/i18n.ts';
import { prepState, savePrep, type PrepState } from '../lib/local.ts';
import { useQuery, useStore } from '../lib/store.tsx';
import { A, DateField, Icon, today } from './ui.tsx';

/** What to settle before leaving. Give the day of departure and every line gets its own date. */
export function Checklist({ start }: { start?: string }) {
  const { t, tx, lang } = useStore();
  const [state, setState] = useState<PrepState | null>(null); // null while the page is still the one drawn on the server
  useEffect(() => setState(prepState()), []);
  const [q] = useQuery(), box = useRef<HTMLElement>(null), asked = q.has('prep');
  useEffect(() => { if (asked) requestAnimationFrame(() => box.current?.scrollIntoView()); }, [asked]); // the link from the planner leads straight here
  const { date: own, done } = state ?? { date: '', done: [] };
  const change = (s: PrepState) => { setState(s); savePrep(s); };
  const date = own || start || '', now = state ? today() : '';
  const due = (before: number) => addDays(date, -before);
  const left = date && now ? Math.round((Date.parse(date) - Date.parse(now)) / 864e5) : null;
  const open = PREP.filter((p) => !done.includes(p.id));
  return (
    <section ref={box} className="scroll-mt-20">
      <div className="grid items-end gap-4 md:grid-cols-[1fr_15rem] md:gap-8">
        <div><h2>{left !== null && left > 0 ? t(`Safargacha ${days(lang, left)}`, `До поездки ${days(lang, left)}`, `${days(lang, left)} until your trip`) : t('Safar oldidan', 'Перед поездкой', 'Before you go')}</h2>
          <p className="mt-2 text-mute" aria-live="polite">{open.length ? t(`${PREP.length} ishdan ${done.length} tasi tayyor`, `Готово ${done.length} из ${PREP.length}`, `${done.length} of ${PREP.length} done`) : t('Hammasi tayyor. Oq yo‘l!', 'Всё готово. Счастливого пути!', 'All set. Have a good trip!')}</p></div>
        <DateField label={t('Yo‘lga chiqish kuni', 'День выезда', 'Day you leave')} value={date} onChange={(v) => change({ done, date: v })} />
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-sand" aria-hidden="true"><div className="h-full origin-left rounded-full bg-pine transition-transform duration-700" style={{ transform: `scaleX(${done.length / PREP.length})` }} /></div>
      <ul className="mt-2 md:columns-2 md:gap-12">{PREP.map((p) => {
        const on = done.includes(p.id), late = !on && date && now && due(p.before) < now;
        return (
          <li key={p.id} className="flex break-inside-avoid gap-1 border-b border-line py-2.5">
            <label className="flex min-w-0 flex-1 cursor-pointer gap-3.5 py-1">
              <input type="checkbox" checked={on} onChange={() => change({ date: own, done: on ? done.filter((x) => x !== p.id) : [...done, p.id] })} className="mt-0.5 size-6 flex-none accent-pine" />
              <span><span className={`font-semibold transition-colors ${on ? 'text-mute line-through' : ''}`}>{tx(p.name)}</span><span className="block text-[0.95rem] leading-snug text-mute">{tx(p.note)}</span>
                {!on && date && <span className={`mt-0.5 block text-[0.95rem] font-medium ${late ? 'text-bad' : 'text-pine'}`}>{late ? t('Hozir qiling', 'Пора сделать сейчас', 'Do it now') : t(`${dayMonth(lang, new Date(`${due(p.before)}T12:00`))}gacha`, `до ${dayMonth(lang, new Date(`${due(p.before)}T12:00`))}`, `by ${dayMonth(lang, new Date(`${due(p.before)}T12:00`))}`)}</span>}</span>
            </label>
            {p.to && <A to={p.to} className="grid size-11 flex-none place-items-center text-pine" aria-label={`${t('Ochish', 'Открыть', 'Open')}: ${tx(p.name)}`}><Icon name="arrow" /></A>}
            {p.url && <a href={p.url} target="_blank" rel="noopener" className="grid size-11 flex-none place-items-center text-pine" aria-label={`${t('Rasmiy sayt', 'Официальный сайт', 'Official site')}: ${tx(p.name)}`}><Icon name="globe" /></a>}
          </li>
        );
      })}</ul>
      {date && open.length > 0 && <button type="button" className="btn btn-line mt-5" onClick={() => saveCalendar(open.map((p) => ({ day: due(p.before) < now ? now : due(p.before), title: tx(p.name), text: tx(p.note) })))}><Icon name="calendar" />{t('Eslatmalarni kalendarga saqlash', 'Добавить напоминания в календарь', 'Add reminders to my calendar')}</button>}
    </section>
  );
}
