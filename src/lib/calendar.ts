import { addDays } from './dates.ts';

export interface DayEvent { day: string; title: string; text: string }

const clean = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
/** Calendar files allow 75 bytes to a line; a longer one goes on after a space. */
function fold(line: string) {
  const out: string[] = [], size = (s: string) => new TextEncoder().encode(s).length;
  let now = '';
  for (const c of line) { if (size(now + c) > 73) { out.push(now); now = c; } else now += c; }
  return [...out, now].join('\r\n ');
}

/** All-day events as an iCalendar file, which every phone's calendar opens. */
export function toIcs(events: DayEvent[], stamp = new Date()) {
  const flat = (day: string) => day.replaceAll('-', ''), at = `${stamp.toISOString().replace(/[-:]|\.\d+/g, '')}`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SUSAMBIL//Trip//UZ', 'CALSCALE:GREGORIAN',
    ...events.flatMap((e, i) => ['BEGIN:VEVENT', `UID:${flat(e.day)}-${i}-${stamp.getTime()}@susambil`, `DTSTAMP:${at}`, `DTSTART;VALUE=DATE:${flat(e.day)}`, `DTEND;VALUE=DATE:${flat(addDays(e.day, 1))}`, `SUMMARY:${clean(e.title)}`, `DESCRIPTION:${clean(e.text)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT']),
    'END:VCALENDAR', ''].map(fold).join('\r\n');
}

export function saveCalendar(events: DayEvent[]) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([toIcs(events)], { type: 'text/calendar' }));
  link.download = 'susambil.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
