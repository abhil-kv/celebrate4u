'use client';

/**
 * Baseline (README §1): the effects shared by all 10 templates, each switched by an effect id
 * so a template can trim it (wedding-10 turns most of it off, §4 "Not allowed").
 *
 *   layers   4 depth layers of soft colour fields scrolling at different rates (true parallax)
 *   floor    perspective grid floor + pulsing light beams (hero only)
 *   motes    light motes twinkling at 3 depths
 */

import React from 'react';
import { Layer, useScene } from './Scene';
import { Beams, GridFloor, Particles, seeded } from './parts';

export interface BaselineProps {
  /** Palette colours used for the depth layers. */
  colors: string[];
  moteColor?: string;
  moteBand?: [number, number];
}

export function Baseline({ colors, moteColor, moteBand }: BaselineProps) {
  const { section, fx, mobile } = useScene();
  const hero = section.type === 'hero';
  const rnd = seeded(`${section.id}:field`);
  const depths = [0.12, 0.35, 0.6, 0.9];
  return (
    <>
      {fx.on('layers') &&
        depths.map((d, li) => (
          <Layer key={li} depth={d} drift={fx.num('layers', 'drift', 1)}>
            {Array.from({ length: mobile ? 2 : 3 }, (_, i) => {
              const size = 22 + rnd() * 26 + d * 14;
              return (
                <span
                  key={i}
                  className="lc-abs"
                  style={{
                    left: `${Math.round(rnd() * 90)}%`,
                    top: `${Math.round(rnd() * 90)}%`,
                    width: `${size}%`,
                    aspectRatio: '1',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${colors[(li + i) % colors.length]}, transparent 66%)`,
                    opacity: fx.num('layers', 'opacity', 0.1) * (0.6 + d),
                    filter:
                      d < 0.3 || d > 0.8 ? `blur(${d > 0.8 ? 3 : 1.5}px)` : undefined,
                  }}
                />
              );
            })}
          </Layer>
        ))}
      {hero && fx.on('floor') && (
        <GridFloor color={colors[0]} opacity={fx.num('floor', 'opacity', 0.22)} />
      )}
      {hero && fx.on('beams') && (
        <Beams
          count={fx.num('beams', 'count', 3)}
          color={colors[0]}
          opacity={fx.num('beams', 'opacity', 0.16)}
        />
      )}
      <Particles
        kind="mote"
        fxId="motes"
        count={fx.num('motes', 'count', 22)}
        depths={3}
        color={moteColor ?? colors[0]}
        dof={1.4}
        band={moteBand}
        seed="motes"
      />
    </>
  );
}
