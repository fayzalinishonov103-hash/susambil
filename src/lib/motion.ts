import { useEffect, useRef, useState, type RefObject } from 'react';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Calls `draw` with how far the element has been scrolled: 0 when its top meets the top of the screen, 1 when its bottom meets the bottom. */
export function useScene<E extends HTMLElement>(draw: (progress: number) => void): RefObject<E | null> {
  const ref = useRef<E>(null), latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    let frame = 0, last = -1;
    const run = () => {
      frame = 0;
      const box = el.getBoundingClientRect(), room = Math.max(1, box.height - innerHeight);
      const p = Math.min(1, Math.max(0, -box.top / room));
      if (p !== last) { last = p; latest.current(p); }
    };
    const ask = () => { frame ||= requestAnimationFrame(run); };
    run();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { removeEventListener('scroll', ask); removeEventListener('resize', ask); cancelAnimationFrame(frame); };
  }, []);
  return ref;
}

/** Marks children with `data-rise` once they come into view. What is already on screen is never hidden. */
export function useRise<E extends HTMLElement>(): RefObject<E | null> {
  const ref = useRef<E>(null);
  useEffect(() => {
    if (!ref.current || calm()) return;
    const seen = new IntersectionObserver((all) => { for (const x of all) if (x.isIntersecting) { x.target.setAttribute('data-rise', 'in'); seen.unobserve(x.target); } }, { rootMargin: '0px 0px -12% 0px' });
    for (const el of ref.current.querySelectorAll<HTMLElement>('[data-rise]')) if (el.getBoundingClientRect().top > innerHeight) { el.setAttribute('data-rise', 'wait'); seen.observe(el); }
    return () => seen.disconnect();
  }, []);
  return ref;
}

/** Runs from the old number to the new one. */
export function useCount(target: number) {
  const [shown, setShown] = useState(target), from = useRef(target);
  useEffect(() => {
    if (from.current === target) return;
    if (calm()) { from.current = target; setShown(target); return; }
    const start = performance.now(), a = from.current;
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / 700), v = a + (target - a) * (1 - (1 - t) ** 4);
      from.current = v; setShown(v);
      if (t < 1) frame = requestAnimationFrame(step); else { from.current = target; setShown(target); }
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}
