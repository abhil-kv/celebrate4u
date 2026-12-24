/**
 * TimelineRail — the editorial frame of the multi-day Event Timeline.
 *
 * Everything is derived from the section's slotted elements (`timeline.<part>.<n>`), so adding,
 * removing or moving an event in the editor keeps the decor in sync:
 *   - a central gold spine (x=50% desktop, x=9% mobile) with a diamond node per `title` slot,
 *     the "wedding" node being larger and double-framed
 *   - one glass card per event (1px gold hairline, L-shaped corner ticks) behind its elements,
 *     with a connector to the spine; desktop cards zig-zag around the spine
 *   - a recessed brass stamp behind each `when` text, a pin beside each `venue` text, a thin gold
 *     rule above the footer row, a gold dot before each `dress` footnote, a label plate behind
 *     each `day` header
 *   - the Calendar / Maps buttons restyled as hairline icon chips (gold fill + maroon text only on
 *     hover or focus, no glow); on touch they are always visible and 40px tall
 *   - a radial vignette that softens the damask lattice behind the text, and an inset archival
 *     frame with corner brackets
 *
 * Scroll motion (published view only; TimelineMotion.tsx sets the attributes the CSS keys on):
 *   - the spine fill is scrubbed with scroll (`--tl-draw`), and each diamond lights when reached
 *   - each event is one reveal group (`e<n>`): the card, its pill/tag/pin and its text wrappers
 *     slide in from their side with a small rotateY settle, staggered 55ms per part, once
 *   - day headers (`d<n>`) settle in from 12px below
 *   - Calendar / Maps chips give press feedback (scale .97); a faint glow breathes and drifts behind
 *   - without those attributes (editor, reduced motion, before hydration) everything is static
 *
 * Stacking: the theme pattern sits at z=1 and elements at z=3, so the decor uses z=2.
 * Decor and wrappers carry no inline `transform`, so the reveal can own it.
 */

import React from 'react';
import type { Section } from '@lets-celebrate/shared';
import { resolveLayout } from '@/components/template/SectionRenderer';

/** Half a line of the 22px title, so the node lines up with the first line of text. */
const NODE_OFFSET_PX = 15;
const GOLD = 'var(--t-secondary)';
const SLOT_RE = /^timeline\.(when|title|venue|dress|cal|map|day)\.(\d+)$/;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
/** Stagger inside a card: pill, title, venue, dress code, actions. */
const STAGGER_MS: Record<string, number> = {
  when: 55,
  title: 110,
  venue: 165,
  dress: 220,
  cal: 275,
  map: 275,
};

type Part = 'when' | 'title' | 'venue' | 'dress' | 'cal' | 'map' | 'day';
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Item {
  part: Part;
  n: string;
  id: string;
  box: Box;
}
interface Card {
  n: string;
  box: Box;
  left: boolean;
  titleY?: number;
  members: Item[];
}

const wrap = (id: string) => `[data-element-wrapper="${id}"]`;

/**
 * Hover-to-reveal Calendar / Maps (published view). Opacity sits on the button itself, so the
 * wrapper stays free for the scroll reveal. Touch screens have no hover, so they always show.
 */
function actionButtonCss(section: Section, cards: Card[]): string {
  const scope = `[data-template-mode="view"] [data-section-id="${section.id}"]`;
  const withButtons = cards
    .map((c) => ({
      c,
      btns: c.members.filter((m) => m.part === 'cal' || m.part === 'map'),
    }))
    .filter((x) => x.btns.length > 0);
  if (withButtons.length === 0) return '';
  const all = withButtons.flatMap((x) => x.btns.map((b) => wrap(b.id)));
  const hiddenKid = all.map((s) => `${scope} ${s} > *`).join(',');
  const hiddenWrap = all.map((s) => `${scope} ${s}`).join(',');
  const shownKid: string[] = [];
  const shownWrap: string[] = [];
  for (const { c, btns } of withButtons) {
    const hover = [`[data-tl-unit="e${c.n}"]`, ...c.members.map((m) => wrap(m.id))]
      .map((s) => `${s}:hover`)
      .join(', ');
    for (const b of btns) {
      shownKid.push(`${scope}:has(${hover}) ${wrap(b.id)} > *`);
      shownWrap.push(`${scope}:has(${hover}) ${wrap(b.id)}`);
    }
  }
  const focusKid = all.map((s) => `${scope} ${s}:focus-within > *`).join(',');
  const focusWrap = all.map((s) => `${scope} ${s}:focus-within`).join(',');
  return `${hiddenKid}{opacity:0}
${hiddenWrap}{pointer-events:none}
${shownKid.join(',')},${focusKid}{opacity:1}
${shownWrap.join(',')},${focusWrap}{pointer-events:auto}
@media (hover:none){${hiddenKid}{opacity:1}${hiddenWrap}{pointer-events:auto}}`;
}

/** Hidden / revealed states for the scroll motion. Only applies once TimelineMotion has run. */
function motionCss(
  section: Section,
  cards: Card[],
  days: Item[],
  isMobile: boolean,
): string {
  const S = `[data-section-id="${section.id}"][data-tl-motion="1"]`;
  const out: string[] = [];

  out.push(`${S} .tl-node{transform:rotate(0deg) scale(.55);opacity:.45}`);
  out.push(`${S} .tl-fill{transform:scaleY(var(--tl-draw,0))}`);
  out.push(
    `${S} .tl-glow{animation:tl-breathe 9s ease-in-out infinite;translate:0 calc((var(--tl-draw,.5) - .5) * -36px)}`,
  );
  out.push(`@keyframes tl-breathe{0%,100%{opacity:.5}50%{opacity:1}}`);

  const hide = (selectors: string[], dx: number, dy: number, ry: number) => {
    const t = `perspective(900px) translate3d(${dx}px,${dy}px,0) rotateY(calc(var(--tl-k,1) * ${ry}deg))`;
    out.push(
      `${selectors.map((s) => `${S} ${s}`).join(',')}{opacity:0;transform:${t};backface-visibility:hidden;transition:opacity 700ms ${EASE} var(--tl-d,0ms),transform 700ms ${EASE} var(--tl-d,0ms),translate 350ms ease 0ms,border-color 200ms ease,box-shadow 200ms ease}`,
    );
  };
  const show = (key: string, selectors: string[]) => {
    out.push(
      `${selectors.map((s) => `${S}[data-tl-in~="${key}"] ${s}`).join(',')}{opacity:1;transform:none}`,
    );
  };

  const wrappers: string[] = [];
  for (const c of cards) {
    const key = `e${c.n}`;
    const side = c.left ? -1 : 1;
    const sel = [`[data-tl-grp="${key}"]`, ...c.members.map((m) => wrap(m.id))];
    wrappers.push(...c.members.map((m) => wrap(m.id)));
    hide(sel, isMobile ? 0 : side * 24, isMobile ? 18 : 0, isMobile ? 0 : -side * 6);
    show(key, sel);
    for (const m of c.members) {
      out.push(`${S} ${wrap(m.id)}{--tl-d:${STAGGER_MS[m.part] ?? 0}ms}`);
    }
    // Hover: lift the whole card (individual `translate` property, independent of the reveal).
    const hover = [`[data-tl-unit="${key}"]`, ...c.members.map((m) => wrap(m.id))]
      .map((s) => `${s}:hover`)
      .join(', ');
    const lifted = `${S}[data-tl-in~="${key}"]:has(${hover})`;
    out.push(`${sel.map((s) => `${lifted} ${s}`).join(',')}{translate:0 -2px}`);
  }
  for (const [kind, ms] of Object.entries(STAGGER_MS)) {
    out.push(`${S} [data-tl-kind="${kind}"]{--tl-d:${ms}ms}`);
  }
  for (const d of days) {
    const key = `d${d.n}`;
    const sel = [`[data-tl-grp="${key}"]`, wrap(d.id)];
    wrappers.push(wrap(d.id));
    hide(sel, 0, 12, 0);
    show(key, sel);
  }
  // The engine's own entrance fade would fight the reveal.
  if (wrappers.length) {
    out.push(`${wrappers.map((w) => `${S} ${w}`).join(',')}{animation:none !important}`);
  }

  // Lit nodes.
  for (const c of cards) {
    out.push(
      `${S}[data-tl-lit~="${c.n}"] .tl-node[data-tl-node="${c.n}"]{transform:rotate(45deg) scale(1);opacity:1}`,
    );
  }
  // No transitions while the hidden state is first applied.
  out.push(
    `[data-section-id="${section.id}"][data-tl-prep="1"] *{transition:none !important}`,
  );

  return out.join('\n');
}

const BASE_CSS = `
.tl-node{translate:-50% -50%;transform:rotate(45deg);transition:transform 520ms ${EASE},opacity 420ms ease}
.tl-fill{transform-origin:top;translate:-50% 0;transition:transform 140ms linear}
.tl-card{transition:border-color 200ms ease,box-shadow 200ms ease}
`;

const ICON_CAL =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M8 2v4M16 2v4'/%3E%3Cpath d='M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8'/%3E%3Cpath d='M3 10h18'/%3E%3Cpath d='M16 19h6M19 16v6'/%3E%3C/svg%3E\")";
const ICON_PIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z'/%3E%3Ccircle cx='12' cy='10' r='3'/%3E%3C/svg%3E\")";

/**
 * Calendar / Maps as hairline chips. The button element paints a solid gold fill (and a hover
 * bloom) inline, so these rules override it with !important. Hover / focus: crisp gold fill,
 * deep maroon text, arrow nudged 2px; press: scale .97. Touch: always visible, 40px tall.
 */
function chipCss(section: Section, cards: Card[]): string {
  const chips = cards.flatMap((c) =>
    c.members.filter((m) => m.part === 'cal' || m.part === 'map'),
  );
  if (chips.length === 0) return '';
  const at = (m: Item) => `[data-section-id="${section.id}"] [data-element-id="${m.id}"]`;
  const all = chips.map(at);
  const view = chips.map((m) => `[data-template-mode="view"] ${at(m)}`);
  const maps = chips.filter((m) => m.part === 'map').map(at);
  const cal = chips.filter((m) => m.part === 'cal').map(at);
  const on = (list: string[], pseudo: string) =>
    list.map((x) => `${x}${pseudo}`).join(',');
  return `${all.join(',')}{background:color-mix(in srgb,var(--t-secondary) 8%,transparent) !important;color:var(--t-secondary) !important;border:1px solid color-mix(in srgb,var(--t-secondary) 55%,transparent) !important;border-radius:2px !important;box-shadow:none !important;transform:none !important;padding:0 .6em !important;gap:.4em !important;letter-spacing:.06em !important;font-weight:500 !important;transition:background-color 180ms ease,color 180ms ease,border-color 180ms ease,translate 180ms ease,scale 120ms ease !important}
${view.join(',')}{outline:none !important}
${on(all, '::before')}{content:"";width:1.05em;height:1.05em;flex:none;background:currentColor;-webkit-mask:center/contain no-repeat;mask:center/contain no-repeat}
${on(cal, '::before')}{-webkit-mask-image:${ICON_CAL};mask-image:${ICON_CAL}}
${on(maps, '::before')}{-webkit-mask-image:${ICON_PIN};mask-image:${ICON_PIN}}
${on(maps, '::after')}{content:"\\2197";display:inline-block;transition:translate 180ms ease}
${on(all, ':hover')},${on(all, ':focus-visible')}{background:#d4af37 !important;color:#2b070c !important;border-color:#d4af37 !important;translate:0 -1px}
${on(maps, ':hover::after')},${on(maps, ':focus-visible::after')}{translate:2px -2px}
${on(all, ':active')}{scale:.97}
@media (hover:none){${all.join(',')}{min-height:40px}}`;
}

/** Card hover (view): border 55% -> 90%, soft dark shadow, no bloom. The lift is in motionCss. */
function cardHoverCss(section: Section, cards: Card[]): string {
  const scope = `[data-template-mode="view"] [data-section-id="${section.id}"]`;
  return cards
    .map((c) => {
      const hover = [`[data-tl-unit="e${c.n}"]`, ...c.members.map((m) => wrap(m.id))]
        .map((s) => `${s}:hover`)
        .join(', ');
      return `${scope}:has(${hover}) [data-tl-unit="e${c.n}"]{border-color:color-mix(in srgb,var(--t-secondary) 90%,transparent) !important;box-shadow:0 16px 30px rgba(0,0,0,.38) !important}`;
    })
    .join('\n');
}

function Pin({ box, grp }: { box: Box; grp: string }) {
  return (
    <svg
      width="11"
      height="14"
      viewBox="0 0 11 14"
      data-tl-grp={grp}
      data-tl-kind="venue"
      style={{
        position: 'absolute',
        left: `calc(${box.x}% - 18px)`,
        top: `calc(${box.y + box.h / 2}% - 7px)`,
        zIndex: 3,
      }}
    >
      <path
        d="M5.5 0.7C2.9 0.7 0.9 2.7 0.9 5.2c0 3.3 4.6 8 4.6 8s4.6-4.7 4.6-8C10.1 2.7 8.1 0.7 5.5 0.7z"
        fill="none"
        stroke={GOLD}
        strokeWidth="1"
      />
      <circle cx="5.5" cy="5.2" r="1.6" fill={GOLD} />
    </svg>
  );
}

export function TimelineRail({
  section,
  device,
}: {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
}) {
  const isMobile = device === 'mobile';

  const parts: Item[] = [];
  for (const el of section.elements) {
    const m = el.slot ? SLOT_RE.exec(el.slot) : null;
    if (!m) continue;
    const { x, y, w, h } = resolveLayout(el, isMobile);
    parts.push({ part: m[1] as Part, n: m[2]!, id: el.id, box: { x, y, w, h } });
  }
  const titles = parts
    .filter((p) => p.part === 'title')
    .sort((a, b) => a.box.y - b.box.y);
  if (titles.length === 0) return null;
  const days = parts.filter((p) => p.part === 'day');

  const spineX = isMobile ? 9 : 50;
  const padX = isMobile ? 12 : 30;
  const padY = isMobile ? 14 : 18;
  const first = titles[0]!.box.y;
  const last = titles[titles.length - 1]!.box.y;

  // One card per event: the union of its member boxes.
  const cards: Card[] = [
    ...new Set(parts.filter((p) => p.part !== 'day').map((p) => p.n)),
  ].map((n) => {
    const members = parts.filter((p) => p.n === n && p.part !== 'day');
    const x0 = Math.min(...members.map((p) => p.box.x));
    const y0 = Math.min(...members.map((p) => p.box.y));
    const x1 = Math.max(...members.map((p) => p.box.x + p.box.w));
    const y1 = Math.max(...members.map((p) => p.box.y + p.box.h));
    const title = members.find((p) => p.part === 'title');
    return {
      n,
      members,
      box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 },
      left: x0 + (x1 - x0) / 2 < spineX,
      titleY: title?.box.y,
    };
  });

  const hairline = '1px solid color-mix(in srgb, var(--t-secondary) 55%, transparent)';
  const spineGradient =
    'linear-gradient(to bottom, color-mix(in srgb, var(--t-secondary) 30%, transparent), var(--t-secondary) 18%, var(--t-secondary) 82%, color-mix(in srgb, var(--t-secondary) 30%, transparent))';
  const spineBox: React.CSSProperties = {
    position: 'absolute',
    left: `${spineX}%`,
    top: `calc(${first}% + ${NODE_OFFSET_PX}px)`,
    height: `${last - first}%`,
    width: 1,
    zIndex: 2,
  };

  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <style>
        {BASE_CSS +
          chipCss(section, cards) +
          cardHoverCss(section, cards) +
          actionButtonCss(section, cards) +
          motionCss(section, cards, days, isMobile)}
      </style>

      {/* Slow breathing glow that drifts against the scroll (background parallax). */}
      <div
        className="tl-glow"
        style={{
          position: 'absolute',
          inset: '-40px 0',
          zIndex: 2,
          background:
            'radial-gradient(circle at 16% 24%, color-mix(in srgb, var(--t-secondary) 16%, transparent), transparent 38%), radial-gradient(circle at 84% 72%, color-mix(in srgb, var(--t-secondary) 14%, transparent), transparent 40%)',
        }}
      />

      {/* Radial vignette: softens the lattice behind the text, darkens the edges. */}
      <div
        style={{
          position: 'absolute',
          inset: '26px 0 0 0',
          zIndex: 2,
          background:
            'radial-gradient(ellipse 64% 60% at 50% 50%, color-mix(in srgb, var(--t-surface) 85%, transparent) 0%, color-mix(in srgb, var(--t-surface) 55%, transparent) 55%, transparent 100%), radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.38) 100%)',
        }}
      />

      {/* Archival frame with corner brackets. */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          bottom: isMobile ? 12 : 24,
          left: isMobile ? 10 : 24,
          right: isMobile ? 10 : 24,
          border: '1px solid color-mix(in srgb, var(--t-secondary) 30%, transparent)',
          zIndex: 2,
        }}
      >
        {(
          [
            { top: -3, left: -3, borderWidth: '2px 0 0 2px' },
            { top: -3, right: -3, borderWidth: '2px 2px 0 0' },
            { bottom: -3, left: -3, borderWidth: '0 0 2px 2px' },
            { bottom: -3, right: -3, borderWidth: '0 2px 2px 0' },
          ] as React.CSSProperties[]
        ).map((pos, i) => (
          <span
            key={i}
            style={{
              position: 'absolute',
              width: 22,
              height: 22,
              borderStyle: 'solid',
              borderColor: GOLD,
              ...pos,
            }}
          />
        ))}
      </div>

      {/* Spine: a faint track, and a fill that scroll scrubs from top to bottom. */}
      <div
        data-tl-spine=""
        style={{
          ...spineBox,
          transform: 'translateX(-50%)',
          opacity: 0.28,
          background: spineGradient,
        }}
      />
      <div className="tl-fill" style={{ ...spineBox, background: spineGradient }} />

      {/* Day headers: a label plate on the spine (desktop). */}
      {days.map((p) => (
        <div
          key={p.id}
          data-tl-unit={`d${p.n}`}
          data-tl-grp={`d${p.n}`}
          style={{
            position: 'absolute',
            left: `calc(${p.box.x}% - 16px)`,
            top: `${p.box.y}%`,
            width: `calc(${p.box.w}% + 32px)`,
            height: `${p.box.h}%`,
            zIndex: 2,
            ...(isMobile
              ? {}
              : {
                  background: 'var(--t-surface)',
                  border:
                    '1px solid color-mix(in srgb, var(--t-secondary) 45%, transparent)',
                }),
          }}
        />
      ))}

      {/* Cards, connectors. */}
      {cards.map((c) => (
        <React.Fragment key={c.n}>
          <div
            className="tl-card"
            data-tl-unit={`e${c.n}`}
            data-tl-grp={`e${c.n}`}
            style={{
              position: 'absolute',
              left: `calc(${c.box.x}% - ${padX}px)`,
              top: `calc(${c.box.y}% - ${padY}px)`,
              width: `calc(${c.box.w}% + ${padX * 2}px)`,
              height: `calc(${c.box.h}% + ${padY * 2}px)`,
              boxSizing: 'border-box',
              background:
                'linear-gradient(135deg, color-mix(in srgb, var(--t-bg) 60%, transparent), color-mix(in srgb, var(--t-surface) 78%, transparent))',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              border: hairline,
              boxShadow: '0 10px 24px rgba(0,0,0,0.25)',
              pointerEvents: 'auto',
              zIndex: 2,
            }}
          >
            {(
              [
                { top: -1, left: -1, borderWidth: '2px 0 0 2px' },
                { top: -1, right: -1, borderWidth: '2px 2px 0 0' },
                { bottom: -1, left: -1, borderWidth: '0 0 2px 2px' },
                { bottom: -1, right: -1, borderWidth: '0 2px 2px 0' },
              ] as React.CSSProperties[]
            ).map((pos, i) => (
              <span
                key={i}
                style={{
                  position: 'absolute',
                  width: 9,
                  height: 9,
                  borderStyle: 'solid',
                  borderColor: GOLD,
                  ...pos,
                }}
              />
            ))}
          </div>
          {c.titleY !== undefined && (
            <div
              data-tl-grp={`e${c.n}`}
              style={{
                position: 'absolute',
                top: `calc(${c.titleY}% + ${NODE_OFFSET_PX}px)`,
                height: 1,
                zIndex: 2,
                background: 'color-mix(in srgb, var(--t-secondary) 55%, transparent)',
                ...(isMobile
                  ? {
                      left: `${spineX}%`,
                      width: `calc(${c.box.x - spineX}% - ${padX}px)`,
                    }
                  : c.left
                    ? {
                        left: `calc(${c.box.x + c.box.w}% + ${padX}px)`,
                        width: `calc(${spineX - c.box.x - c.box.w}% - ${padX}px)`,
                      }
                    : {
                        left: `${spineX}%`,
                        width: `calc(${c.box.x - spineX}% - ${padX}px)`,
                      }),
              }}
            />
          )}
        </React.Fragment>
      ))}

      {/* Stamps, rules, dress dots, pins. */}
      {parts
        .filter((p) => p.part === 'when')
        .map((p) => (
          <div
            key={p.id}
            data-tl-grp={`e${p.n}`}
            data-tl-kind="when"
            style={{
              position: 'absolute',
              left: `${p.box.x}%`,
              top: `${p.box.y}%`,
              width: `${p.box.w}%`,
              height: `${p.box.h}%`,
              boxSizing: 'border-box',
              border: '1px solid color-mix(in srgb, var(--t-secondary) 55%, transparent)',
              background: 'color-mix(in srgb, var(--t-secondary) 12%, transparent)',
              borderRadius: 1,
              zIndex: 2,
            }}
          />
        ))}
      {parts
        .filter((p) => p.part === 'dress')
        .map((p) => {
          const card = cards.find((c) => c.n === p.n)!;
          return (
            <React.Fragment key={p.id}>
              <div
                data-tl-grp={`e${p.n}`}
                data-tl-kind="dress"
                style={{
                  position: 'absolute',
                  left: `${card.box.x}%`,
                  width: `${card.box.w}%`,
                  top: `calc(${p.box.y}% - 7px)`,
                  height: 1,
                  background:
                    'linear-gradient(to right, color-mix(in srgb, var(--t-secondary) 55%, transparent), transparent)',
                  zIndex: 2,
                }}
              />
              <div
                data-tl-grp={`e${p.n}`}
                data-tl-kind="dress"
                style={{
                  position: 'absolute',
                  left: `calc(${p.box.x}% - 15px)`,
                  top: `calc(${p.box.y}% + ${isMobile ? 11 : 12}px)`,
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: GOLD,
                  zIndex: 3,
                }}
              />
            </React.Fragment>
          );
        })}
      {parts
        .filter((p) => p.part === 'venue')
        .map((p) => (
          <Pin key={p.id} box={p.box} grp={`e${p.n}`} />
        ))}

      {/* Nodes: the Wedding is larger and double-framed. They light as the spine reaches them. */}
      {titles.map((p) => {
        const featured = /-wedding-title$/.test(p.id);
        const at: React.CSSProperties = {
          position: 'absolute',
          left: `${spineX}%`,
          top: `calc(${p.box.y}% + ${NODE_OFFSET_PX}px)`,
          zIndex: 3,
        };
        return (
          <React.Fragment key={p.id}>
            {featured && (
              <div
                className="tl-node"
                data-tl-node={p.n}
                style={{
                  ...at,
                  width: 30,
                  height: 30,
                  border: `1px solid ${GOLD}`,
                  background: 'var(--t-surface)',
                }}
              />
            )}
            <div
              className="tl-node"
              data-tl-node={p.n}
              style={{
                ...at,
                width: featured ? 15 : 13,
                height: featured ? 15 : 13,
                background: GOLD,
                boxShadow: featured
                  ? '0 0 18px color-mix(in srgb, var(--t-secondary) 70%, transparent)'
                  : '0 0 0 3px var(--t-surface), 0 0 14px color-mix(in srgb, var(--t-secondary) 55%, transparent)',
              }}
            />
          </React.Fragment>
        );
      })}
    </div>
  );
}
