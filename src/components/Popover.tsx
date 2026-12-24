import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

/** A small window tied to its button: below it on a computer, a sheet at the bottom on a phone. The browser closes it on Escape or an outside click. */
export function Popover({ label, trigger, className = '', children }: { label: string; trigger: ReactNode; className?: string; children: (close: () => void) => ReactNode }) {
  const id = useId(), box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!open || !el) return;
    const place = () => {
      const at = button.current!.getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = el;
      const below = at.bottom + 14 + h <= innerHeight || at.top < h + 10;
      el.style.setProperty('--x', `${Math.max(12, at.left + w > innerWidth - 12 ? at.right - w : at.left)}px`);
      el.style.setProperty('--y', `${below ? at.bottom + 14 : at.top - h - 10}px`);
      el.dataset.placed = '';
    };
    place();
    const size = new ResizeObserver(place);
    size.observe(el);
    addEventListener('scroll', place, { passive: true });
    addEventListener('resize', place);
    return () => { size.disconnect(); removeEventListener('scroll', place); removeEventListener('resize', place); delete el.dataset.placed; };
  }, [open]);
  return (
    <>
      <button ref={button} type="button" popoverTarget={id} aria-label={label} aria-haspopup="dialog" aria-expanded={open} className={className}>{trigger}</button>
      <div ref={box} id={id} popover="auto" role="dialog" aria-label={label} className="pop" onToggle={(e) => { if (e.target === e.currentTarget) setOpen(e.newState === 'open'); }}>{open && children(() => { box.current?.hidePopover(); button.current?.focus(); })}</div>
    </>
  );
}
