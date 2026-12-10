'use client';

/**
 * Scene — the shared 3D / scroll / pointer engine behind every wedding template.
 *
 * A template renders one <Scene> per section from its decor overlay. The Scene:
 *   1. draws static fallbacks (card panels, children layers) at every motion level,
 *   2. at `low` runs one-time fade entrances only,
 *   3. at `full` runs ONE rAF task per visible section that writes CSS variables on the
 *      section box (--lc-p scroll, --lc-px/py pointer, --lc-d draw-on, --lc-h height) and
 *      applies stage tilt, depth push, lift shadow, card tilt / peel / cover-flow and magnetic
 *      buttons to the element wrappers that SectionRenderer already renders.
 *
 * Sacred elements (slot list, sacred sections, Devanagari / Arabic / Gurmukhi text, sacred
 * icons) are never transformed; they only get a soft fade-in (§3). The editor always renders
 * the static fallback so what you edit is what the gallery, preview and public page show.
 * Only `transform`, `opacity`, `filter` and `translate` are written, so there is no layout shift.
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { InvitationElement, LayoutBox, Section } from '@lets-celebrate/shared';
import { getShapeStyle } from '@/components/template/elements/ImageElement';
import { resolveLayout } from '@/components/template/SectionRenderer';
import { MOTION_CSS } from './css';
import { makeFx, useSystemMotionLevel } from './level';
import { addTask } from './loop';
import { pointer, subscribePointer } from './pointer';
import { isLatinText, isSacredElement } from './sacred';
import type { CardDef, EffectConfig, Fx, MotionLevel, SacredRules } from './types';

type Device = 'desktop' | 'tablet' | 'mobile';

export interface SceneCtx {
  level: MotionLevel;
  fx: Fx;
  device: Device;
  mobile: boolean;
  section: Section;
  /** Section listed as sacred / calm: only fades are allowed. */
  calm: boolean;
}

const Ctx = createContext<SceneCtx | null>(null);

const OFF_FX = makeFx([], 'off');

export function useScene(): SceneCtx {
  const c = useContext(Ctx);
  if (c) return c;
  return {
    level: 'off',
    fx: OFF_FX,
    device: 'desktop',
    mobile: false,
    section: { id: '', type: 'hero', elements: [] } as unknown as Section,
    calm: false,
  };
}

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const ease = (c: number) => c * c * (3 - 2 * c);
const f2 = (n: number) => Math.round(n * 100) / 100;

/** Entrance animation per element kind (E). `mode: fade3d` keeps it calm for serene templates. */
function entranceFor(r: { element: InvitationElement; latin: boolean }, fx: Fx): string {
  const k = r.element.kind;
  if (k === 'divider') return 'lc-extend';
  if (fx.str('entrance', 'mode', 'rich') === 'fade3d') return 'lc-fade3d';
  if (k === 'image') return fx.str('entrance', 'photo', 'lc-swing');
  if (k === 'icon') return 'lc-flip3d';
  if (k === 'text' && r.latin) return 'lc-tipup';
  return 'lc-focus';
}

// ---------------------------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------------------------

export interface SceneProps {
  section: Section;
  device: Device;
  effects: EffectConfig[];
  sacred: SacredRules;
  cards?: CardDef[];
  /** Layers drawn behind the elements. */
  back?: React.ReactNode;
  /** Layers drawn above the elements (garlands, motes, glare, frames). */
  front?: React.ReactNode;
}

interface Rec {
  el: HTMLElement;
  element: InvitationElement;
  layout: LayoutBox;
  sacred: boolean;
  latin: boolean;
  card: number;
  origin: string;
  last: string;
  lastFilter: string;
}

interface CardRt {
  def: CardDef;
  cx: number;
  cy: number;
  w: number;
  h: number;
  rx: number;
  ry: number;
  nodes: HTMLElement[];
  panel: HTMLElement | null;
  frozen: boolean;
  last: string;
}

const NO_CARDS: CardDef[] = [];

export function Scene({
  section,
  device,
  effects,
  sacred,
  cards: cardsProp = NO_CARDS,
  back,
  front,
}: SceneProps) {
  const system = useSystemMotionLevel();
  // Decor recomputes the card list every render: keep the identity stable while the content is equal.
  const cardsKey = JSON.stringify(cardsProp);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cards = useMemo(() => cardsProp, [cardsKey]);
  const rootRef = useRef<HTMLDivElement>(null);
  const [inEditor, setInEditor] = useState(false);

  useLayoutEffect(() => {
    setInEditor(!!rootRef.current?.closest('[data-template-mode="edit"]'));
  }, []);

  const level: MotionLevel = inEditor ? 'off' : system;
  const mobile = device === 'mobile';
  const calm = !!sacred.sections?.includes(section.id);
  const still = !!sacred.still?.includes(section.id);
  // Calm sections keep fades only; still sections get no animation at all (§3, wedding-10 Shabad).
  const eff: MotionLevel = still ? 'off' : calm && level === 'full' ? 'low' : level;
  const fx = useMemo(() => makeFx(effects, eff), [effects, eff]);
  const ctx = useMemo<SceneCtx>(
    () => ({ level: eff, fx, device, mobile, section, calm }),
    [eff, fx, device, mobile, section, calm],
  );

  // Card panels: union box of the member layouts (static fallback at every level).
  const panels = useMemo(
    () =>
      cards
        .map((def, i) => {
          const boxes = def.ids
            .map((id) => section.elements.find((e) => e.id === id))
            .filter((e): e is InvitationElement => !!e)
            .map((e) => resolveLayout(e, mobile));
          if (!boxes.length) return null;
          const [px, py] = def.pad ?? [2.5, 2.5];
          const x0 = Math.min(...boxes.map((b) => b.x)) - px;
          const y0 = Math.min(...boxes.map((b) => b.y)) - py;
          const x1 = Math.max(...boxes.map((b) => b.x + b.w)) + px;
          const y1 = Math.max(...boxes.map((b) => b.y + b.h)) + py;
          const rot = section.elements.find((e) => e.id === def.ids[0]);
          return {
            def,
            i,
            x: x0,
            y: y0,
            w: x1 - x0,
            h: y1 - y0,
            rot: rot ? resolveLayout(rot, mobile).rotation : 0,
          };
        })
        .filter((p): p is NonNullable<typeof p> => !!p),
    [cards, section.elements, mobile],
  );

  // The engine: one task per visible section.
  useEffect(() => {
    const root = rootRef.current;
    const box = root?.parentElement;
    if (!root || !box || eff === 'off') return;
    if (box.closest('[data-template-mode="edit"]')) return;

    if (sacred.still?.includes(section.id)) return;
    const wrappers = Array.from(
      box.querySelectorAll<HTMLElement>(':scope > [data-element-wrapper]'),
    );
    const recs: Rec[] = [];
    for (const el of wrappers) {
      const element = section.elements.find((e) => e.id === el.dataset.elementWrapper);
      if (!element) continue;
      const card = cards.findIndex((c) => c.ids.includes(element.id));
      recs.push({
        el,
        element,
        layout: resolveLayout(element, mobile),
        sacred: calm || isSacredElement(element, section, sacred),
        latin: isLatinText(element),
        card,
        origin: '',
        last: '',
        lastFilter: '',
      });
    }
    const byId = new Map(recs.map((r) => [r.element.id, r]));
    const live = (r: Rec, id: string) =>
      !r.sacred && fx.on(id) && fx.allows(id, r.element.slot);

    // ---- entrance (E): swing / flip / tip-up / focus-pull at full, fades at low, fade for sacred.
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting);
        box.dataset.lcLive = hit ? '1' : '0';
        if (hit && !box.dataset.lcEntered) {
          box.dataset.lcEntered = '1';
          recs.forEach((r, i) => {
            const full =
              eff === 'full' &&
              fx.on('entrance') &&
              !r.sacred &&
              fx.allows('entrance', r.element.slot);
            const name = full ? entranceFor(r, fx) : 'lc-fade';
            const dur = fx.num('entrance', 'ms', name === 'lc-fade' ? 600 : 800);
            r.el.style.transformOrigin = '50% 50%';
            r.el.style.animation = `${name} ${dur}ms cubic-bezier(.2,.7,.2,1) ${Math.min(i, 12) * 55}ms backwards`;
            const done = () => {
              r.el.style.animation = '';
              if (r.origin) r.el.style.transformOrigin = r.origin;
              r.el.removeEventListener('animationend', done);
            };
            r.el.addEventListener('animationend', done);
          });
        }
      },
      { threshold: 0.12 },
    );
    io.observe(box);

    const classed: Array<[HTMLElement, string]> = [];
    const addClass = (el: HTMLElement, cls: string) => {
      el.classList.add(cls);
      classed.push([el, cls]);
    };
    const extrudeSlots = fx.str('extrude', 'slots', '').split(',').filter(Boolean);
    for (const r of recs) {
      if (
        fx.on('extrude') &&
        r.latin &&
        !r.sacred &&
        r.element.slot &&
        extrudeSlots.includes(r.element.slot)
      ) {
        addClass(r.el, 'lc-extrude');
      }
      if (eff === 'full' && fx.on('magnetic') && r.element.kind === 'button' && !r.sacred)
        addClass(r.el, 'lc-press');
      if (eff === 'full' && fx.on('emboss') && r.element.kind === 'divider')
        addClass(r.el, 'lc-emboss');
    }
    const cleanClasses = () => classed.forEach(([el, cls]) => el.classList.remove(cls));

    if (eff !== 'full') {
      return () => {
        io.disconnect();
        cleanClasses();
      };
    }

    // ---- geometry cache
    const follows = Array.from(box.querySelectorAll<HTMLElement>('[data-lc-follow]'));
    const followBase = follows.map(
      (f) => [f.style.transform, f.style.transformOrigin, f.style.filter] as const,
    );
    const maxDeg = fx.num('stage', 'maxDeg', 2.5);
    const pushZ = fx.num('depth', 'z', 26);
    const pushK = fx.num('depth', 'scale', 0.035);
    const magMax = fx.num('magnetic', 'maxPull', 12);
    const discSlot = fx.str('disc', 'slot', '');
    const discDeg = fx.num('disc', 'deg', 16);
    let boxW = 0;
    let boxH = 0;
    const cardRt: CardRt[] = [];
    const measure = () => {
      boxW = box.offsetWidth;
      boxH = box.offsetHeight;
      box.style.setProperty('--lc-h', `${boxH}px`);
      for (const r of recs) {
        const stageOx = boxW / 2 - r.el.offsetLeft;
        const stageOy = boxH / 2 - r.el.offsetTop;
        r.origin =
          r.element.slot === discSlot && fx.on('disc')
            ? '50% 50%'
            : `${f2(stageOx)}px ${f2(stageOy)}px`;
        if (!r.el.style.animation) r.el.style.transformOrigin = r.origin;
      }
      cardRt.length = 0;
      cards.forEach((def, i) => {
        const members = recs.filter((r) => r.card === i);
        if (!members.length) return;
        const x0 = Math.min(...members.map((m) => m.layout.x));
        const y0 = Math.min(...members.map((m) => m.layout.y));
        const x1 = Math.max(...members.map((m) => m.layout.x + m.layout.w));
        const y1 = Math.max(...members.map((m) => m.layout.y + m.layout.h));
        const panel = root.querySelector<HTMLElement>(`[data-lc-card="${def.key}"]`);
        const nodes = members.map((m) => m.el);
        if (panel) nodes.push(panel);
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        for (const n of nodes) {
          const own =
            n === panel
              ? { left: panel!.offsetLeft, top: panel!.offsetTop }
              : { left: n.offsetLeft, top: n.offsetTop };
          n.style.transformOrigin = `${f2((cx / 100) * boxW - own.left)}px ${f2((cy / 100) * boxH - own.top)}px`;
        }
        cardRt.push({
          def,
          cx,
          cy,
          w: x1 - x0,
          h: y1 - y0,
          rx: 0,
          ry: 0,
          nodes,
          panel,
          frozen: members.some((m) => m.sacred),
          last: '',
        });
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);

    box.style.perspective = `${fx.num('stage', 'perspective', 900)}px`;
    box.style.perspectiveOrigin = '50% 50%';
    box.style.setProperty('--lc-persp', `${fx.num('stage', 'perspective', 900)}px`);

    let sx = 0;
    let sy = 0;
    let lastSig = '';
    let idle = 0;

    const tick = () => {
      if (box.dataset.lcLive === '0') return;
      const r = box.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh - r.top) / (vh + r.height));
      sx += (pointer.x - sx) * 0.09;
      sy += (pointer.y - sy) * 0.09;
      const sig = `${p.toFixed(3)}|${sx.toFixed(3)}|${sy.toFixed(3)}|${pointer.cx}|${pointer.cy}`;
      if (sig === lastSig && idle > 20) return;
      idle = sig === lastSig ? idle + 1 : 0;
      lastSig = sig;

      box.style.setProperty('--lc-p', p.toFixed(3));
      box.style.setProperty('--lc-px', sx.toFixed(3));
      box.style.setProperty('--lc-py', sy.toFixed(3));
      box.style.setProperty('--lc-d', clamp((p - 0.12) / 0.5).toFixed(3));
      box.style.setProperty(
        '--lc-sx',
        `${f2(clamp((pointer.cx - r.left) / r.width, -1, 2) * 100)}%`,
      );
      box.style.setProperty(
        '--lc-sy',
        `${f2(clamp((pointer.cy - r.top) / r.height, -1, 2) * 100)}%`,
      );

      const stageX = fx.on('stage') ? sx * maxDeg * 0.5 : 0;
      const stageY = fx.on('stage') ? (0.5 - p) * maxDeg * 1.2 - sy * maxDeg * 0.35 : 0;

      // ---- cards
      for (const c of cardRt) {
        const mode = c.def.mode ?? 'tilt';
        if (mode === 'none' || c.frozen || !fx.on('cards')) continue;
        const cyPx = r.top + (c.cy / 100) * r.height;
        const cxPx = r.left + (c.cx / 100) * r.width;
        let tx = 0;
        let ty = 0;
        let tz = 0;
        let sc = 1;
        let hover = false;
        if (mode === 'tilt') {
          const nx = (pointer.cx - cxPx) / ((c.w / 100) * r.width);
          const ny = (pointer.cy - cyPx) / ((c.h / 100) * r.height);
          hover = pointer.live && Math.abs(nx) < 0.62 && Math.abs(ny) < 0.62;
          const max = c.def.max ?? 6;
          tx = hover ? clamp(ny, -0.5, 0.5) * -2 * max : 0;
          ty = hover ? clamp(nx, -0.5, 0.5) * 2 * max : 0;
          tz = hover ? 14 : 0;
        } else if (mode === 'peel') {
          const off = clamp((cyPx - vh / 2) / vh, -1, 1);
          tx = off * 16;
          tz = -Math.abs(off) * 46;
          sc = 1 - Math.abs(off) * 0.05;
        } else {
          // cover-flow / wheel: focus travels across the cards as the section scrolls
          const xs = cardRt.map((k) => k.cx);
          const ys = cardRt.map((k) => k.cy);
          const horizontal =
            Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys);
          const t = clamp((p - 0.2) / 0.55);
          const axis = horizontal ? xs : ys;
          const lo = Math.min(...axis);
          const hi = Math.max(...axis);
          const focus = lo + (hi - lo) * t;
          const span = Math.max(1, (hi - lo) / 2);
          const d = clamp(((horizontal ? c.cx : c.cy) - focus) / span, -1.2, 1.2);
          if (horizontal) ty = -d * 34;
          else tx = d * 30;
          tz = -Math.abs(d) * 70;
          sc = 1 - Math.abs(d) * 0.07;
        }
        c.rx += (tx - c.rx) * 0.16;
        c.ry += (ty - c.ry) * 0.16;
        const str = `translate3d(0,0,${f2(tz)}px) rotateX(${f2(c.rx)}deg) rotateY(${f2(c.ry)}deg) scale(${f2(sc)})`;
        if (c.panel) c.panel.dataset.hover = hover ? '1' : '0';
        if (str !== c.last) {
          c.last = str;
          // member wrappers append their own rotation below
        }
      }

      // ---- elements
      for (const rec of recs) {
        const L = rec.layout;
        const kind = rec.element.kind;
        let str = '';
        let filter = '';
        if (!rec.sacred) {
          const cyPx = r.top + ((L.y + L.h / 2) / 100) * r.height;
          const c = ease(clamp(1 - Math.abs((cyPx - vh / 2) / (vh * 0.55))));
          const card =
            rec.card >= 0 ? cardRt.find((k) => k.def === cards[rec.card]) : undefined;
          const textK = kind === 'text' ? 0.45 : 1;
          if (card && card.def.mode !== 'none' && fx.on('cards')) {
            str = card.last ? `${card.last} ` : '';
          } else {
            if (
              live(rec, 'depth') &&
              kind !== 'text' &&
              kind !== 'button' &&
              kind !== 'countdown'
            ) {
              str += `translate3d(0,0,${f2(c * pushZ)}px) scale(${f2(1 + c * pushK)}) `;
            }
            if (live(rec, 'stage')) {
              str += `rotateX(${f2(stageY * textK)}deg) rotateY(${f2(stageX * textK)}deg) `;
            }
            if (live(rec, 'disc') && rec.element.slot === discSlot) {
              str += `rotateX(${f2((0.5 - p) * discDeg * 0.8 - sy * discDeg)}deg) rotateY(${f2(sx * discDeg)}deg) `;
            }
          }
          if (
            live(rec, 'lift') &&
            (kind === 'image' || kind === 'icon' || kind === 'divider')
          ) {
            filter = `drop-shadow(0 ${f2(4 + c * 12)}px ${f2(8 + c * 18)}px rgba(0,0,0,${f2(0.16 + c * 0.26)}))`;
            if (fx.bool('lift', 'glow', true)) {
              filter += ` drop-shadow(0 0 ${f2(c * 18)}px color-mix(in srgb, var(--t-accent) ${Math.round(c * 70)}%, transparent))`;
            }
          }
          rec.el.style.setProperty('--lc-c', c.toFixed(3));
        }
        if (str) {
          if (L.rotation) str += `rotate(${L.rotation}deg)`;
        }
        str = str.trim();
        if (str !== rec.last) {
          rec.last = str;
          rec.el.style.transform = str || (L.rotation ? `rotate(${L.rotation}deg)` : '');
        }
        if (filter !== rec.lastFilter) {
          rec.lastFilter = filter;
          rec.el.style.filter = filter;
        }

        // magnetic buttons (D)
        if (
          kind === 'button' &&
          !rec.sacred &&
          fx.on('magnetic') &&
          pointer.live &&
          !pointer.gyro
        ) {
          const bx = r.left + ((L.x + L.w / 2) / 100) * r.width;
          const by = r.top + ((L.y + L.h / 2) / 100) * r.height;
          const dx = pointer.cx - bx;
          const dy = pointer.cy - by;
          const dist = Math.hypot(dx, dy);
          const reach = 150;
          const pull = dist < reach ? 1 - dist / reach : 0;
          const tx = clamp(dx * pull * 0.3, -magMax, magMax);
          const ty = clamp(dy * pull * 0.3, -magMax, magMax);
          rec.el.style.translate = `${f2(tx)}px ${f2(ty)}px`;
          rec.el.style.transition = 'translate .18s ease-out';
        }
      }

      // card panels take the card transform
      for (const c of cardRt) {
        if (c.panel && c.last && fx.on('cards') && (c.def.mode ?? 'tilt') !== 'none') {
          const rot = Number(c.panel.dataset.rot ?? 0);
          c.panel.style.transform = rot ? `${c.last} rotate(${rot}deg)` : c.last;
        }
      }

      // followers (frames, glare, shadows) mirror their element
      for (const f of follows) {
        const rec = byId.get(f.dataset.lcFollow ?? '');
        if (!rec) continue;
        f.style.setProperty('--lc-c', rec.el.style.getPropertyValue('--lc-c') || '0');
        if (f.dataset.lcMirror !== '0') {
          f.style.transform = rec.el.style.transform;
          f.style.transformOrigin = rec.el.style.transformOrigin;
          f.style.filter = rec.el.style.filter;
        }
      }
    };

    const stop = addTask(tick);
    const unsub = subscribePointer(() => {
      idle = 0;
    });
    const onScroll = () => {
      idle = 0;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      stop();
      unsub();
      window.removeEventListener('scroll', onScroll);
      ro.disconnect();
      io.disconnect();
      cleanClasses();
      follows.forEach((f, i) => {
        f.style.transform = followBase[i][0];
        f.style.transformOrigin = followBase[i][1];
        f.style.filter = followBase[i][2];
      });
      box.style.perspective = '';
      for (const rec of recs) {
        rec.el.style.transform = rec.layout.rotation
          ? `rotate(${rec.layout.rotation}deg)`
          : '';
        rec.el.style.filter = '';
        rec.el.style.translate = '';
        rec.el.style.transformOrigin = '';
      }
    };
  }, [eff, fx, section, cards, sacred, mobile, calm]);

  // 3D flip digits (G): the real text stays in the DOM, only the tile and a flip are added.
  useEffect(() => {
    const root = rootRef.current;
    const box = root?.parentElement;
    if (
      !box ||
      eff !== 'full' ||
      !fx.on('flip') ||
      box.closest('[data-template-mode="edit"]')
    )
      return;
    const timers = Array.from(
      box.querySelectorAll<HTMLElement>('[data-kind="countdown"] span'),
    ).filter((s) => /^\d+$/.test(s.textContent ?? ''));
    const last = new Map<HTMLElement, string>();
    timers.forEach((s) => {
      s.classList.add('lc-fd');
      last.set(s, s.textContent ?? '');
    });
    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        const s = (
          m.target.nodeType === 3 ? m.target.parentElement : (m.target as HTMLElement)
        ) as HTMLElement | null;
        if (!s || !last.has(s)) continue;
        const now = s.textContent ?? '';
        if (now !== last.get(s)) {
          last.set(s, now);
          s.classList.remove('lc-fd-go');
          void s.offsetWidth;
          s.classList.add('lc-fd-go');
        }
      }
    });
    timers.forEach((s) =>
      obs.observe(s, { childList: true, characterData: true, subtree: true }),
    );
    return () => {
      obs.disconnect();
      timers.forEach((s) => s.classList.remove('lc-fd', 'lc-fd-go'));
    };
  }, [eff, fx]);

  return (
    <Ctx.Provider value={ctx}>
      <style href="lc-motion" precedence="default">
        {MOTION_CSS}
      </style>
      <div
        ref={rootRef}
        data-lc-scene={section.id}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          transformStyle: 'preserve-3d',
        }}
      >
        {panels.map((p) => (
          <div
            key={p.def.key}
            data-lc-card={p.def.key}
            data-rot={p.rot || undefined}
            className={`lc-panel lc-panel-${p.def.panel}${p.def.light ? ' lc-light' : ''}`}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.w}%`,
              height: `${p.h}%`,
              transform: p.rot ? `rotate(${p.rot}deg)` : undefined,
              animation:
                eff === 'full' && p.def.pulse
                  ? 'lc-pulsebeat .6s ease-in-out infinite'
                  : undefined,
            }}
          >
            {p.def.panel === 'patch' && (
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <rect
                  className="lc-stitch"
                  x="3"
                  y="4"
                  width="94"
                  height="92"
                  rx="4"
                  fill="none"
                  stroke="var(--t-primary)"
                  strokeWidth="1.4"
                  strokeDasharray="5 4"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
          </div>
        ))}
        {back}
      </div>
      {front && (
        <div
          data-lc-scene={`${section.id}-front`}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 40,
            transformStyle: 'preserve-3d',
          }}
        >
          {front}
        </div>
      )}
    </Ctx.Provider>
  );
}

// ---------------------------------------------------------------------------------------------
// Layers used inside a Scene
// ---------------------------------------------------------------------------------------------

/** A parallax layer: shifts with scroll and pointer. `depth` 0 = far, 1 = near. */
export function Layer({
  depth = 0.5,
  drift = 1,
  dolly = 0,
  style,
  children,
}: {
  depth?: number;
  drift?: number;
  /** Camera dolly: scales the layer with scroll (stars rush past, far layers barely move). */
  dolly?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  const { level } = useScene();
  const live = level === 'full';
  return (
    <div
      className="lc-abs"
      style={{
        inset: '-8% -4%',
        ...(live
          ? {
              transform: `translate3d(calc(var(--lc-px, 0) * ${f2(depth * 24)}px), calc((var(--lc-p, .5) - .5) * ${f2(-depth * 130 * drift)}px), 0)${dolly ? ` scale(calc(1 + (var(--lc-p, .5) - .5) * ${dolly}))` : ''}`,
              willChange: 'transform',
            }
          : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** A node that mirrors one element's transform and lift (frames, glare, contact shadows). */
export function Follow({
  id,
  mirror = true,
  shape = false,
  className,
  style,
  children,
}: {
  id: string;
  mirror?: boolean;
  /** Clip to the element's own image shape. */
  shape?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  const { section, mobile } = useScene();
  const el = section.elements.find((e) => e.id === id);
  if (!el) return null;
  const L = resolveLayout(el, mobile);
  const shapeStyle = shape && el.image ? getShapeStyle(el.image.shape) : {};
  return (
    <div
      data-lc-follow={id}
      data-lc-mirror={mirror ? '1' : '0'}
      className={className}
      style={{
        position: 'absolute',
        left: `${L.x}%`,
        top: `${L.y}%`,
        width: `${L.w}%`,
        height: `${L.h}%`,
        pointerEvents: 'none',
        ...shapeStyle,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Shape-aware moving glare / holographic sheen over a photo (D, F). */
export function Glare({ id, holo = false }: { id: string; holo?: boolean }) {
  const { fx, level } = useScene();
  if (level !== 'full' || !fx.on('glare')) return null;
  return (
    <Follow
      id={id}
      shape
      className={`lc-gl${holo ? ' lc-holo' : ''}`}
      style={{ overflow: 'hidden' }}
    >
      <i />
    </Follow>
  );
}

/** Soft contact shadow under a floating element that tightens as the element lifts. */
export function ContactShadow({ id, spread = 0.7 }: { id: string; spread?: number }) {
  const { section, mobile, fx, level } = useScene();
  if (level === 'off' || !fx.on('contact')) return null;
  const el = section.elements.find((e) => e.id === id);
  if (!el) return null;
  const L = resolveLayout(el, mobile);
  return (
    <div
      data-lc-follow={id}
      data-lc-mirror="0"
      className="lc-shadow-ellipse"
      style={{
        left: `${L.x + (L.w * (1 - spread)) / 2}%`,
        top: `${L.y + L.h - 1.2}%`,
        width: `${L.w * spread}%`,
        height: `${Math.max(1.4, L.h * 0.08)}%`,
        opacity: level === 'full' ? 'calc(.7 - var(--lc-c, 0) * .35)' : 0.6,
        transform:
          level === 'full' ? 'scaleX(calc(1 - var(--lc-c, 0) * .16))' : undefined,
      }}
    />
  );
}

/** Glare on every photo that allows it (shape-aware). */
export function GlareAll({ holo = false }: { holo?: boolean }) {
  const { section, fx, level } = useScene();
  if (level !== 'full' || !fx.on('glare')) return null;
  return (
    <>
      {section.elements
        .filter((e) => e.kind === 'image' && fx.allows('glare', e.slot))
        .map((e) => (
          <Glare key={e.id} id={e.id} holo={holo} />
        ))}
    </>
  );
}

/** Soft contact shadow under every circle or arch photo. */
export function ContactAll({
  shapes = ['circle', 'arch', 'diamond'],
}: {
  shapes?: string[];
}) {
  const { section, fx, level } = useScene();
  if (level === 'off' || !fx.on('contact')) return null;
  return (
    <>
      {section.elements
        .filter((e) => e.kind === 'image' && e.image && shapes.includes(e.image.shape))
        .map((e) => (
          <ContactShadow key={e.id} id={e.id} />
        ))}
    </>
  );
}
