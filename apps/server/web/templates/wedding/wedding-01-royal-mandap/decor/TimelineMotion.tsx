'use client';

/**
 * TimelineMotion — scroll behaviour for the Event Timeline (the CSS lives in TimelineRail.tsx).
 *
 * It renders nothing. In the published view only, it marks the section box with
 * `data-tl-motion="1"`, which switches the rail's hidden-until-revealed styles on, then keeps
 * three things in sync with the scroll position:
 *   --tl-draw       0..1, how much of the gold spine is drawn (scrubbed, so it reverses on scroll up)
 *   data-tl-lit     diamond nodes the spine has reached ("1 2 3")
 *   data-tl-in      one-shot reveals: events ("e1") and day headers ("d1") that entered the viewport
 *
 * With reduced motion, in the editor, or before hydration, none of the attributes exist, so every
 * element simply shows in its final state. On low-power devices the 3D rotation is switched off
 * (`--tl-k: 0`) and only the fade and slide remain.
 */

import { useEffect, useRef } from 'react';
import { detectMotionLevel } from '../../../_shared/motion/level';

/** Viewport fraction at which the spine "arrives": the reading line. */
const READ_LINE = 0.6;

export function TimelineMotion() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = ref.current?.closest<HTMLElement>('[data-section-id]');
    if (!box || box.closest('[data-template-mode="edit"]')) return;
    const level = detectMotionLevel();
    if (level === 'off') return;

    const spine = box.querySelector<HTMLElement>('[data-tl-spine]');
    const nodes = Array.from(box.querySelectorAll<HTMLElement>('[data-tl-node]'));
    const units = Array.from(box.querySelectorAll<HTMLElement>('[data-tl-unit]'));
    const seen = new Set<string>();
    let lit = '';
    let raf = 0;

    const update = () => {
      raf = 0;
      const line = window.innerHeight * READ_LINE;
      if (spine) {
        const r = spine.getBoundingClientRect();
        const draw = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height)));
        box.style.setProperty('--tl-draw', draw.toFixed(3));
      }
      const reached = new Set<string>();
      for (const n of nodes) {
        const r = n.getBoundingClientRect();
        if (r.top + r.height / 2 <= line) reached.add(n.dataset.tlNode ?? '');
      }
      const next = [...reached].sort().join(' ');
      if (next !== lit) {
        lit = next;
        box.dataset.tlLit = next;
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // Switch the hidden styles on without a visible fade-out of what is already on screen.
    box.dataset.tlPrep = '1';
    box.dataset.tlMotion = '1';
    box.dataset.tlIn = '';
    box.style.setProperty('--tl-k', level === 'full' ? '1' : '0');
    update();
    void box.offsetHeight;
    delete box.dataset.tlPrep;

    const io = new IntersectionObserver(
      (entries) => {
        let changed = false;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = (e.target as HTMLElement).dataset.tlUnit;
          if (id) seen.add(id);
          io.unobserve(e.target);
          changed = true;
        }
        if (changed) box.dataset.tlIn = [...seen].join(' ');
      },
      { threshold: 0.35 },
    );
    units.forEach((u) => io.observe(u));

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      io.disconnect();
      delete box.dataset.tlMotion;
      delete box.dataset.tlIn;
      delete box.dataset.tlLit;
      delete box.dataset.tlPrep;
      box.style.removeProperty('--tl-draw');
      box.style.removeProperty('--tl-k');
    };
  }, []);

  return <span ref={ref} hidden />;
}
