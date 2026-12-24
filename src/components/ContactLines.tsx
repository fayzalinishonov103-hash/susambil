import { useStore } from '../lib/store.tsx';
import { Icon } from './ui.tsx';

/** How to reach the team. The administrator fills these in; empty ones are left out. */
export function ContactLines({ className = '' }: { className?: string }) {
  const { settings: { contact: c } } = useStore();
  const row = 'flex min-h-11 items-center gap-3';
  if (!Object.values(c).some(Boolean)) return null;
  return (
    <ul className={className}>
      {c.phone && <li><a className={`${row} hover:underline`} href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}><Icon name="phone" />{c.phone}</a></li>}
      {c.telegram && <li><a className={`${row} hover:underline`} href={`https://t.me/${encodeURIComponent(c.telegram)}`} target="_blank" rel="noreferrer"><Icon name="telegram" />@{c.telegram}</a></li>}
      {c.address && <li className={row}><Icon name="pin" />{c.address}</li>}
      {c.hours && <li className={row}><Icon name="clock" />{c.hours}</li>}
    </ul>
  );
}
