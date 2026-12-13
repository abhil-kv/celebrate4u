'use client';

/**
 * wedding-02 hero intro: the hero opens like a book. A sage cloth cover with a gold-foil frame,
 * the couple's names and a wedding tagline fills the hero box, holds for a moment, then swings
 * open on its left spine to reveal the photo page and the names page underneath.
 *
 * View mode only (the editor needs the hero visible), skipped for reduced motion, and removed
 * from the DOM once the cover has opened. Only transform and opacity are animated.
 */

import React, { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import type { Section } from '@lets-celebrate/shared';

const COVER = '#3F5A42';
const COVER_DARK = '#2C4230';
const FOIL = '#D9BF8C';
const IVORY = '#FBF8F1';

const HOLD_S = 2.2; // time the closed cover is shown
const OPEN_S = 1.7; // time the cover takes to swing open
const EASE = [0.5, 0, 0.2, 1] as const;

const SPRIG_LEAVES = [
  'M60 118c-18-4-26-16-26-30 16 2 26 12 26 30z',
  'M60 118c18-4 26-16 26-30-16 2-26 12-26 30z',
  'M60 86c-16-4-22-14-22-26 14 2 22 10 22 26z',
  'M60 86c16-4 22-14 22-26-14 2-22 10-22 26z',
  'M60 56c-12-4-16-12-16-22 11 2 16 8 16 22z',
  'M60 56c12-4 16-12 16-22-11 2-16 8-16 22z',
];

function FoilSprig({ color, style }: { color: string; style?: React.CSSProperties }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 130"
      fill="none"
      stroke={color}
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'block', ...style }}
    >
      <path d="M60 128V20" />
      <path d="M60 20c-4-6-4-12 0-18 4 6 4 12 0 18z" />
      {SPRIG_LEAVES.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const face: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
};

function nameOf(section: Section, id: string, fallback: string): string {
  const el = section.elements.find((e) => e.id === id);
  return (el?.kind === 'text' && el.text?.value) || fallback;
}

export function BookOpening({
  section,
  device,
  mode,
}: {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
  mode?: 'edit' | 'view';
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [done, setDone] = useState(false);

  if (mode === 'edit' || reduced || done) return null;

  const mobile = device === 'mobile';
  const name1 = nameOf(section, 'w02-hero-name1', 'Priya');
  const name2 = nameOf(section, 'w02-hero-name2', 'Rohan');
  // Sizes are in container-query units so the cover scales with the hero box.
  const u = (desktop: number, phone: number) => `${mobile ? phone : desktop}cqw`;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        perspective: 2400,
        perspectiveOrigin: '0% 50%',
        pointerEvents: 'none',
        containerType: 'inline-size',
      }}
    >
      {/* Shade cast on the pages while the cover lifts off them. */}
      <motion.div
        initial={{ opacity: 0.45 }}
        animate={{ opacity: inView ? 0 : 0.45 }}
        transition={{ delay: HOLD_S, duration: OPEN_S, ease: EASE }}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(90deg, rgba(31,51,40,0.55), rgba(31,51,40,0) 60%)',
        }}
      />

      <motion.div
        initial="closed"
        animate={inView ? 'open' : 'closed'}
        variants={{
          closed: { rotateY: 0 },
          open: {
            rotateY: -180,
            transition: { delay: HOLD_S, duration: OPEN_S, ease: EASE },
          },
        }}
        onAnimationComplete={(def) => {
          if (def === 'open') setDone(true);
        }}
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {/* Outer cover */}
        <div
          style={{
            ...face,
            background: `linear-gradient(135deg, ${COVER}, ${COVER_DARK})`,
            boxShadow: '8px 0 24px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {/* Spine */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              width: '3.5%',
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.08) 60%, rgba(0,0,0,0.18))',
            }}
          />
          {/* Gold foil frame */}
          <div
            style={{
              position: 'absolute',
              inset: mobile ? '4%' : '5% 4% 5% 6%',
              border: `1px solid ${FOIL}`,
              outline: `1px solid ${FOIL}`,
              outlineOffset: 5,
              opacity: 0.85,
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.9, ease: 'easeOut' }}
            style={{
              position: 'relative',
              textAlign: 'center',
              color: IVORY,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginLeft: '3%',
            }}
          >
            <FoilSprig
              color={FOIL}
              style={{ width: u(5, 16), marginBottom: u(1.2, 3) }}
            />
            <div
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: u(0.95, 3.1),
                fontWeight: 500,
                letterSpacing: '0.32em',
                textTransform: 'uppercase',
                color: FOIL,
              }}
            >
              The Wedding of
            </div>
            <div
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontSize: u(6.2, 15),
                lineHeight: 1.05,
                marginTop: u(1.2, 3),
              }}
            >
              {name1}
            </div>
            <div
              style={{
                fontFamily: "Allura, 'Instrument Serif', cursive",
                fontSize: u(3.6, 10),
                lineHeight: 1,
                color: FOIL,
              }}
            >
              &amp;
            </div>
            <div
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontSize: u(6.2, 15),
                lineHeight: 1.05,
              }}
            >
              {name2}
            </div>
            <div
              style={{
                width: u(9, 28),
                height: 1,
                background: FOIL,
                margin: `${u(1.8, 5)} 0 ${u(1.2, 3)}`,
              }}
            />
            <div
              style={{
                fontFamily: "'Instrument Serif', serif",
                fontStyle: 'italic',
                fontSize: u(1.9, 5.2),
                color: IVORY,
                opacity: 0.9,
              }}
            >
              Two hearts, one beautiful beginning
            </div>
          </motion.div>
        </div>

        {/* Inside of the cover, seen mid-swing */}
        <div
          style={{
            ...face,
            transform: 'rotateY(180deg)',
            background: IVORY,
            borderLeft: `1px solid ${FOIL}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FoilSprig color="#4E6B51" style={{ width: u(6, 20), opacity: 0.5 }} />
        </div>
      </motion.div>
    </div>
  );
}
