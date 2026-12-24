import { useRef, useState, type ReactNode } from 'react';
import { useStore } from '../lib/store.tsx';
import { Icon } from './ui.tsx';

export interface Shot { src: string; text: string }

/** Full-screen photo viewer. Give it the pictures and it returns a way to open one and the viewer itself. */
export function useViewer(shots: Shot[]): [(i: number) => void, ReactNode] {
  const { t } = useStore();
  const box = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const start = useRef(0);
  const open = (i: number) => { setAt(i); box.current!.showModal(); };
  const step = (n: number) => setAt((i) => ((i ?? 0) + n + shots.length) % shots.length);
  const shot = at === null ? undefined : shots[at];
  const arrow = 'absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/30 md:grid';
  return [open, (
    <dialog ref={box} aria-label={t('Suratlar', 'Фотографии', 'Photographs')} onClose={() => setAt(null)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
      onTouchStart={(e) => { start.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - start.current; if (Math.abs(d) > 45) step(d < 0 ? 1 : -1); }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-pine-deep text-white backdrop:bg-pine-deep">
      {shot && <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-center justify-between px-4 pt-[max(0.5rem,env(safe-area-inset-top))]"><span className="tabular-nums">{at! + 1} / {shots.length}</span><button type="button" autoFocus className="grid size-12 place-items-center" aria-label={t('Yopish', 'Закрыть', 'Close')} onClick={() => box.current!.close()}><Icon name="close" className="size-7!" /></button></div>
        <img src={shot.src} alt={shot.text} className="size-full object-contain md:px-20" />
        <div className="flex items-center justify-between gap-4 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:justify-center"><p aria-live="polite">{shot.text}</p>
          <span className="flex flex-none gap-2 md:hidden"><button type="button" className="grid size-12 rotate-180 place-items-center rounded-full bg-white/15" aria-label={t('Oldingi', 'Назад', 'Previous')} onClick={() => step(-1)}><Icon name="arrow" /></button><button type="button" className="grid size-12 place-items-center rounded-full bg-white/15" aria-label={t('Keyingi', 'Вперёд', 'Next')} onClick={() => step(1)}><Icon name="arrow" /></button></span></div>
        <button type="button" className={`${arrow} left-4 rotate-180`} aria-label={t('Oldingi', 'Назад', 'Previous')} onClick={() => step(-1)}><Icon name="arrow" /></button>
        <button type="button" className={`${arrow} right-4`} aria-label={t('Keyingi', 'Вперёд', 'Next')} onClick={() => step(1)}><Icon name="arrow" /></button>
      </div>}
    </dialog>
  )];
}

/** A row of cards that swipes on a phone and has arrow buttons where there is a mouse. */
export function Rail({ title, link, label, children }: { title: string; link?: ReactNode; label: string; children: ReactNode }) {
  const { t } = useStore();
  const row = useRef<HTMLUListElement>(null);
  const move = (way: number) => row.current!.scrollBy({ left: way * row.current!.clientWidth * 0.8, behavior: 'smooth' });
  const button = 'grid size-12 place-items-center rounded-full border border-pine/40 text-pine hover:border-pine hover:bg-pine-soft';
  return (
    <>
      <div className="wrap flex flex-wrap items-end justify-between gap-4"><h2>{title}</h2>
        <div className="flex items-center gap-5">{link}<span className="hidden gap-2 md:flex"><button type="button" className={`${button} rotate-180`} aria-label={`${label}: ${t('oldingi', 'назад', 'previous')}`} onClick={() => move(-1)}><Icon name="arrow" /></button><button type="button" className={button} aria-label={`${label}: ${t('keyingi', 'вперёд', 'next')}`} onClick={() => move(1)}><Icon name="arrow" /></button></span></div></div>
      <ul ref={row} className="scroll-x mx-auto mt-5 snap-x scroll-px-4 gap-3! px-4 pb-2 md:mt-8 md:gap-5! xl:w-[78rem] xl:scroll-px-0 xl:px-0" tabIndex={0} aria-label={label}>{children}</ul>
    </>
  );
}
