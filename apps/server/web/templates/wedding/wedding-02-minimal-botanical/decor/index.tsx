'use client';

/**
 * wedding-02 Minimal Botanical decor. The DNA is "no animation beyond a quick fade, no shadows,
 * no containers": the only decoration is a 1px botanical line-art sprig in the corner of two
 * sections. Static SVG, no scene, no particles.
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import { BookOpening } from './BookOpening';
import { resolveLayout } from '@/components/template/SectionRenderer';

const SPRIG_LEAVES = [
  'M60 118c-18-4-26-16-26-30 16 2 26 12 26 30z',
  'M60 118c18-4 26-16 26-30-16 2-26 12-26 30z',
  'M60 86c-16-4-22-14-22-26 14 2 22 10 22 26z',
  'M60 86c16-4 22-14 22-26-14 2-22 10-22 26z',
  'M60 56c-12-4-16-12-16-22 11 2 16 8 16 22z',
  'M60 56c12-4 16-12 16-22-11 2-16 8-16 22z',
];

/** A single upright sprig: a stem with three leaf pairs. */
function Sprig({ style }: { style: React.CSSProperties }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 130"
      fill="none"
      stroke="var(--t-primary)"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ position: 'absolute', pointerEvents: 'none', opacity: 0.55, ...style }}
    >
      <path d="M60 128V20" />
      <path d="M60 20c-4-6-4-12 0-18 4 6 4 12 0 18z" />
      {SPRIG_LEAVES.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function Hero({ section, device, mode }: DecorOverlayProps) {
  const mobile = device === 'mobile';
  return (
    <>
      <Sprig
        style={
          mobile
            ? { right: '6%', top: '50%', width: '14%', transform: 'rotate(12deg)' }
            : { right: '6%', top: '6%', width: '9%', transform: 'rotate(12deg)' }
        }
      />
      <BookOpening section={section} device={device} mode={mode} />
    </>
  );
}

/** Scale of a whole story frame (mat, photo and caption) while hovered. */
const STORY_HOVER_SCALE = 1.5;

/**
 * Hover behaviour for the story gallery (view mode only). Hovering a photo, or its caption strip,
 * scales the whole frame (mat, photo and caption) as one unit around the frame centre and lifts
 * it above its neighbours. Captions are hidden until then on hover-capable devices.
 * `origins` are the per-element transform-origins that make the three pieces share one centre.
 */
function storyHoverCss(frames: { n: number; photo: string; caption: string }[]): string {
  const view = '[data-template-mode="view"]';
  const sec = `${view} [data-section-id="w02-story"]`;
  return frames
    .map(({ n, photo, caption }) => {
      const hot = `${sec}:has(:is([data-element-id="w02-story-p${n}"], [data-element-wrapper="w02-story-p${n}-caption"]):hover)`;
      const P = `${view} [data-element-wrapper="w02-story-p${n}"]`;
      const C = `${view} [data-element-wrapper="w02-story-p${n}-caption"]`;
      const M = `${sec} [data-story-mat="${n}"]`;
      return `
${P}, ${C}, ${M} { transition: transform 600ms cubic-bezier(0.2, 0.7, 0.2, 1), opacity 400ms ease; }
${P} { transform-origin: ${photo}; }
${C} { transform-origin: ${caption}; }
${hot} [data-story-mat="${n}"], ${hot} [data-element-wrapper="w02-story-p${n}"], ${hot} [data-element-wrapper="w02-story-p${n}-caption"] { transform: scale(${STORY_HOVER_SCALE}); }
${hot} [data-story-mat="${n}"] { z-index: 4 !important; }
${hot} [data-element-wrapper="w02-story-p${n}"], ${hot} [data-element-wrapper="w02-story-p${n}-caption"] { z-index: 5 !important; }
@media (hover: hover) {
  ${C} { opacity: 0; }
  ${hot} [data-element-wrapper="w02-story-p${n}-caption"] { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  ${P}, ${C}, ${M} { transition: none; }
  ${hot} [data-story-mat="${n}"], ${hot} [data-element-wrapper="w02-story-p${n}"], ${hot} [data-element-wrapper="w02-story-p${n}-caption"] { transform: none; }
}`;
    })
    .join('\n');
}

/**
 * Gallery-wall mats: a white mat with a soft shadow behind every story photo (no border). Sized
 * from the photo's own box (8px mat at the sides and top, 26px at the bottom for the caption), in
 * container-width units so it scales with the section and follows a resized photo.
 */
function Story({ section, device }: DecorOverlayProps) {
  const mobile = device === 'mobile';
  const design = mobile ? 390 : 1200;
  const designH =
    design /
    (mobile ? (section.mobileAspectRatio ?? section.aspectRatio) : section.aspectRatio);
  const cq = (px: number) => `${((px / design) * 100).toFixed(3)}cqw`;

  // Design-px rectangle of an element, from its layout percentages.
  const rect = (id: string) => {
    const el = section.elements.find((e) => e.id === id);
    if (!el) return null;
    const l = resolveLayout(el, mobile);
    return {
      x: (l.x / 100) * design,
      y: (l.y / 100) * designH,
      w: (l.w / 100) * design,
      h: (l.h / 100) * designH,
    };
  };

  const photos = section.elements.filter((e) => e.kind === 'image');
  const frames = photos.flatMap((el) => {
    const n = Number(el.id.replace('w02-story-p', ''));
    const p = rect(el.id);
    const c = rect(`${el.id}-caption`);
    if (!p || !c || !Number.isFinite(n)) return [];
    // Frame centre: photo expanded by the 8px mat (26px at the bottom).
    const cx = p.x + p.w / 2;
    const cy = p.y - 8 + (p.h + 34) / 2;
    const origin = (r: { x: number; y: number; w: number; h: number }) =>
      `${(((cx - r.x) / r.w) * 100).toFixed(2)}% ${(((cy - r.y) / r.h) * 100).toFixed(2)}%`;
    return [{ n, photo: origin(p), caption: origin(c) }];
  });

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        containerType: 'inline-size',
      }}
    >
      <style>{storyHoverCss(frames)}</style>
      {photos.map((el) => {
        const l = resolveLayout(el, mobile);
        const n = el.id.replace('w02-story-p', '');
        return (
          <div
            key={el.id}
            data-story-mat={n}
            style={{
              position: 'absolute',
              left: `calc(${l.x}% - ${cq(8)})`,
              top: `calc(${l.y}% - ${cq(8)})`,
              width: `calc(${l.w}% + ${cq(16)})`,
              height: `calc(${l.h}% + ${cq(34)})`,
              background: '#FFFFFF',
              boxShadow: '0 10px 24px rgba(31,51,40,0.14)',
              transformOrigin: '50% 50%',
            }}
          />
        );
      })}
    </div>
  );
}

const MAP_BLUE = '#1A73E8';
const MAP_RED = '#EA4335';
const PIN_PX = 18;
/** Height of one location text line: 15px font x 1.65 line height. */
const LOC_LINE_PX = 15 * 1.65;
const PIN_PATH =
  'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z';

/**
 * Google Maps pins: a pin before every location line (text elements whose id ends "-loc" or
 * "-where"). In view mode the pin and the location text are one link that opens Google Maps for
 * that text; hovering turns both blue. In the editor the pin is shown but is not clickable, so
 * the text can still be selected and edited. `rowOf` tags a link with the schedule row it is in.
 */
function MapPins({
  section,
  device,
  mode,
  rowOf,
  slotPx = 24,
  revealOnHover = false,
  singleLine = false,
}: DecorOverlayProps & {
  /** One-line locations: the pin is centred in the link box with no top margin. */
  singleLine?: boolean;
  /**
   * Hidden-until-hover pins. The location text rests at its own position with no pin (and no
   * space for one). On hover or focus it slides right by `slotPx` while the pin fades in
   * in the freed space. Touch devices have no hover, so they show the pin and shifted text.
   */
  revealOnHover?: boolean;
  rowOf?: (id: string) => string | undefined;
  /** Width reserved left of the text for the pin and the gap, in design px. */
  slotPx?: number;
}) {
  const mobile = device === 'mobile';
  const design = mobile ? 390 : 1200;
  const cq = (px: number) => `${((px / design) * 100).toFixed(3)}cqw`;
  const view = mode !== 'edit';
  const sec = `[data-section-id="${section.id}"]`;
  const locs = section.elements.filter(
    (e) => e.kind === 'text' && (e.id.endsWith('-loc') || e.id.endsWith('-where')),
  );

  const reveal = revealOnHover && view;
  const css = locs
    .map((el) => {
      const hot = `${sec}:has(:is([data-map-link="${el.id}"]:hover, [data-map-link="${el.id}"]:focus-visible))`;
      const wrap = `[data-element-wrapper="${el.id}"]`;
      const pin = `[data-map-pin="${el.id}"]`;
      // translateX is relative to the text box's own width, so convert the slot to that.
      const l = resolveLayout(el, mobile);
      const shift = (((slotPx / design) * 100) / l.w) * 100;
      return `
${hot} [data-element-id="${el.id}"] { color: ${MAP_BLUE} !important; }
${hot} ${pin} { color: ${MAP_BLUE}; }${
        reveal
          ? `
${sec} ${wrap} { transition: transform 350ms cubic-bezier(0.2,0.7,0.2,1); }
${sec} ${pin} { opacity: 0; visibility: hidden; transform: translateX(-8px) scale(0.6); transition: opacity 300ms ease, transform 350ms cubic-bezier(0.2,0.7,0.2,1), visibility 0s linear 350ms, color 200ms ease; }
${hot} ${wrap} { transform: translateX(${shift.toFixed(3)}%); }
${hot} ${pin} { opacity: 1; visibility: visible; transform: none; transition-delay: 0s; }
@media (hover: none) {
  ${sec} ${wrap} { transform: translateX(${shift.toFixed(3)}%); }
  ${sec} ${pin} { opacity: 1; visibility: visible; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  ${sec} ${wrap}, ${sec} ${pin} { transition: none; }
}`
          : ''
      }`;
    })
    .join('\n');

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        containerType: 'inline-size',
        zIndex: 5,
      }}
    >
      <style>{css}</style>
      {locs.map((el) => {
        if (el.kind !== 'text' || !el.text) return null;
        const l = resolveLayout(el, mobile);
        const query = el.text.value.split('\n').join(', ');
        const pin = (
          <svg
            data-map-pin={el.id}
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{
              display: 'block',
              flex: 'none',
              marginTop: singleLine ? 0 : cq((LOC_LINE_PX - PIN_PX) / 2),
              width: cq(PIN_PX),
              height: cq(PIN_PX),
              color: MAP_RED,
              transition: 'color 200ms ease, opacity 200ms ease',
            }}
          >
            <path d={PIN_PATH} />
          </svg>
        );
        const box: React.CSSProperties = {
          position: 'absolute',
          // Reveal mode: the box starts at the resting text position; the pin appears at its left
          // edge and the text slides right to make room. Otherwise the slot is left of the text.
          left: reveal ? `${l.x}%` : `calc(${l.x}% - ${cq(slotPx)})`,
          top: `${l.y}%`,
          width: reveal ? `${l.w}%` : `calc(${l.w}% + ${cq(slotPx)})`,
          height: `${l.h}%`,
          // The pin sits in the slot left of the text, centred on the first text line.
          display: 'flex',
          alignItems: singleLine ? 'center' : 'flex-start',
          justifyContent: 'flex-start',
        };
        return view ? (
          <a
            key={el.id}
            data-map-link={el.id}
            data-map-row={rowOf?.(el.id)}
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${query} in Google Maps`}
            style={{ ...box, pointerEvents: 'auto', cursor: 'pointer', outlineOffset: 2 }}
          >
            {pin}
          </a>
        ) : (
          <div key={el.id} style={box}>
            {!reveal && pin}
          </div>
        );
      })}
    </div>
  );
}

function Details(props: DecorOverlayProps) {
  return <MapPins {...props} revealOnHover slotPx={PIN_PX + 8} />;
}

/**
 * Schedule: each event row gets a card that fades in on hover with a soft shadow that grows
 * (animated), plus a map pin on the location. A transparent hit layer above the text drives the
 * hover; the card itself sits behind the text. View mode only (the editor keeps rows clickable).
 */
function Schedule(props: DecorOverlayProps) {
  const { section, device, mode } = props;
  const mobile = device === 'mobile';
  const view = mode !== 'edit';
  const sec = `[data-section-id="${section.id}"]`;
  // The card wraps the row's elements (union of their boxes) with equal padding above and below,
  // so whatever is in the row stays vertically centred in it.
  const pad = mobile ? 1.5 : 4.25;
  const rows = section.elements
    .filter((e) => e.id.endsWith('-time'))
    .map((e) => {
      const id = e.id.replace('w02-sched-', '').replace('-time', '');
      const boxes = section.elements
        .filter((o) => o.id.startsWith(`w02-sched-${id}-`))
        .map((o) => resolveLayout(o, mobile));
      const top = Math.min(...boxes.map((b) => b.y));
      const bottom = Math.max(...boxes.map((b) => b.y + b.h));
      return {
        id,
        x: mobile ? 4 : 8,
        w: mobile ? 92 : 86,
        y: top - pad,
        h: bottom - top + 2 * pad,
      };
    });

  const css = rows
    .map((r) => {
      const hot = `${sec}:has(:is([data-row-hit="${r.id}"], [data-map-row="${r.id}"]):hover)`;
      return `
${hot} [data-row-card="${r.id}"] { background-color: #FFFFFF; box-shadow: 0 14px 34px rgba(31,51,40,0.13), 0 2px 6px rgba(31,51,40,0.06); transform: translateY(-2px); }`;
    })
    .join('\n');

  const rect = (r: (typeof rows)[number]): React.CSSProperties => ({
    position: 'absolute',
    left: `${r.x}%`,
    top: `${r.y}%`,
    width: `${r.w}%`,
    height: `${r.h}%`,
  });

  return (
    <>
      {view && (
        <div
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <style>{`
${sec} [data-row-card] { background-color: rgba(255,255,255,0); box-shadow: 0 0 0 rgba(31,51,40,0); transition: box-shadow 450ms cubic-bezier(0.2,0.7,0.2,1), background-color 450ms ease, transform 450ms cubic-bezier(0.2,0.7,0.2,1); }
@media (prefers-reduced-motion: reduce) { ${sec} [data-row-card] { transition: none; transform: none !important; } }
${css}`}</style>
          {rows.map((r) => (
            <div
              key={r.id}
              data-row-card={r.id}
              style={{ ...rect(r), borderRadius: 8 }}
            />
          ))}
        </div>
      )}
      {view && (
        <div
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}
        >
          {rows.map((r) => (
            <div
              key={r.id}
              data-row-hit={r.id}
              style={{ ...rect(r), pointerEvents: 'auto' }}
            />
          ))}
        </div>
      )}
      <MapPins
        singleLine
        {...props}
        slotPx={PIN_PX + 8} /* pin + 0.5rem gap */
        rowOf={(id) => id.replace('w02-sched-', '').replace('-where', '')}
      />
    </>
  );
}

function Rsvp({ device }: DecorOverlayProps) {
  const mobile = device === 'mobile';
  return (
    <>
      <Sprig
        style={
          mobile
            ? { left: '6%', bottom: '6%', width: '14%', transform: 'rotate(-12deg)' }
            : { left: '8%', bottom: '10%', width: '7%', transform: 'rotate(-12deg)' }
        }
      />
      <Sprig
        style={
          mobile
            ? { right: '6%', bottom: '6%', width: '14%', transform: 'rotate(12deg)' }
            : { right: '8%', bottom: '10%', width: '7%', transform: 'rotate(12deg)' }
        }
      />
    </>
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  hero: Hero,
  story: Story,
  eventDetails: Details,
  schedule: Schedule,
  rsvp: Rsvp,
};
