import { useState } from 'react';
import { MONTHS } from '../content/seasons.ts';
import { iso } from '../lib/dates.ts';
import { dayMonth } from '../lib/i18n.ts';
import { useStore } from '../lib/store.tsx';
import { Icon } from './ui.tsx';

const WEEK = { uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] };

/** One month at a time, from today on. */
export function Calendar({ value, onChange }: { value: string; onChange: (day: string) => void }) {
  const { t, tx, lang } = useStore();
  const now = iso(new Date());
  const [first, setFirst] = useState(() => `${(value > now ? value : now).slice(0, 7)}-01`);
  const start = new Date(`${first}T12:00`), blank = (start.getDay() + 6) % 7, length = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const move = (n: number) => setFirst(iso(new Date(start.getFullYear(), start.getMonth() + n, 1, 12)));
  const arrow = 'grid size-10 place-items-center rounded-full hover:bg-sand-soft disabled:opacity-25';
  return (
    <div className="w-full sm:w-[19.5rem]">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className={arrow} disabled={first <= now} aria-label={t('Oldingi oy', 'Предыдущий месяц', 'Previous month')} onClick={() => move(-1)}><Icon name="arrow" className="rotate-180" /></button>
        <strong className="font-medium" aria-live="polite">{tx(MONTHS[start.getMonth()])} {start.getFullYear()}</strong>
        <button type="button" className={arrow} aria-label={t('Keyingi oy', 'Следующий месяц', 'Next month')} onClick={() => move(1)}><Icon name="arrow" /></button>
      </div>
      <div className="grid grid-cols-7 text-center">
        {WEEK[lang].map((d) => <span key={d} className="pb-1.5 text-[0.8rem] text-mute" aria-hidden="true">{d}</span>)}
        {Array.from({ length }, (_, i) => {
          const day = `${first.slice(0, 8)}${String(i + 1).padStart(2, '0')}`;
          return <button key={day} type="button" style={i ? undefined : { gridColumnStart: blank + 1 }} disabled={day < now} aria-pressed={day === value} aria-label={dayMonth(lang, new Date(`${day}T12:00`))} onClick={() => onChange(day)} className="mx-auto grid size-11 place-items-center rounded-full text-[0.95rem] tabular-nums hover:bg-pine-soft disabled:pointer-events-none disabled:opacity-30 aria-pressed:bg-pine aria-pressed:font-medium aria-pressed:text-white">{i + 1}</button>;
        })}
      </div>
      {value && <button type="button" className="mt-2 min-h-10 px-2 text-[0.95rem] text-mute hover:text-ink" onClick={() => onChange('')}>{t('Sanani olib tashlash', 'Убрать дату', 'Clear the date')}</button>}
    </div>
  );
}
