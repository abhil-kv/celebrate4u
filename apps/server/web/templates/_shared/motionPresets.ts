/**
 * Effect presets per template (wedding-3d-animation.md §6 "Config as data").
 *
 * Each template is a list of `EffectConfig`. The shared engine reads these through `makeFx`;
 * a template's decor never hard-codes which effects run. Effect ids used by the engine:
 *
 *   stage        perspective stage tilt with scroll + pointer       (maxDeg, perspective)
 *   depth        z-push toward the viewer at screen centre          (z, scale)
 *   lift         lift shadow + accent glow that rises with depth    (glow)
 *   entrance     3D focus-pull / swing / flip / tip-up              (mode, ms, photo)
 *   cards        card tilt / peel / cover-flow / wheel
 *   glare        shape-aware moving glare on photos
 *   magnetic     magnetic CTA with press-in depth                   (maxPull)
 *   flip         3D flip countdown digits
 *   disc         true 3D disc tilt on a slot (mandala, rose window) (slot, deg)
 *   extrude      layered extrusion on Latin-only name slots         (slots)
 *   emboss       lighting-aware emboss on dividers
 *   contact      soft contact shadow under floating objects
 *   gyro         opt-in "Enable motion" gyroscope tap
 *   layers, floor, beams, motes   README §1 baseline
 *   shooting, pulse, intro, door, glow         scene extras
 *
 * `forbiddenOn` lists slots that never receive the effect. Sacred content is also guarded in
 * `sacred.ts`, so a preset can not turn it on by mistake.
 */

import type { EffectConfig, SacredRules } from './motion/types';

const F: Array<'low' | 'full'> = ['full'];
const LF: Array<'low' | 'full'> = ['low', 'full'];

// ---- sacred rules (§3): slots that stay flat, sections that stay calm -------------------------

const sacred: Record<string, SacredRules> = {
  'wedding-01': {
    slots: ['hero.motif', 'blessings.shloka'],
    sections: ['w01-blessings'],
  },
  'wedding-02': { slots: [] },
  'wedding-03': {
    // The mandala is abstract geometry (it may tilt as a 3D disc); the invocation line stays flat.
    slots: ['hero.invocation', 'invocation.shloka'],
    sections: ['w03-invocation'],
  },
  // The step meanings are Sanskrit / Hindi vow lines: flat. Their cards stay still too.
  'wedding-04': { slots: ['step.meaning.'] },
  'wedding-05': {
    slots: ['hero.bismillah', 'verse.arabic', 'verse.translation', 'dua.message'],
    sections: ['w05-verse', 'w05-dua'],
  },
  'wedding-06': {
    slots: ['hero.bismillah', 'hero.moon', 'namereveal.message'],
    sections: ['w06-dua'],
  },
  'wedding-07': {
    slots: ['hero.cross', 'welcome.verse'],
    sections: ['w07-welcome'],
  },
  'wedding-08': { slots: ['vows.groom', 'vows.bride'] },
  'wedding-09': {
    slots: ['hero.ik-onkar', 'hero.gurmukhi', 'gurdwara.note.'],
    sections: ['w09-gurdwara', 'w09-countdown'],
  },
  'wedding-10': {
    slots: ['hero.ik-onkar', 'shabad.', 'etiquette.note.'],
    sections: ['w10-welcome', 'w10-etiquette'],
    still: ['w10-shabad'],
  },
};

export function sacredFor(templateId: string): SacredRules {
  return sacred[templateId] ?? { slots: [] };
}

// ---- presets ----------------------------------------------------------------------------------

export const motionPresets: Record<string, EffectConfig[]> = {
  // 01 Royal Mandap: grand and symmetric. M scene, M scroll depth, M pointer, L particles.
  'wedding-01': [
    // The timeline's card panels are static decor, so its text must not tilt away from them.
    {
      id: 'stage',
      levels: F,
      params: { maxDeg: 2.6, perspective: 900 },
      forbiddenOn: ['timeline.'],
    },
    { id: 'layers', levels: LF, params: { opacity: 0.09 } },
    { id: 'depth', levels: F, params: { z: 26, scale: 0.035 } },
    { id: 'lift', levels: F },
    { id: 'entrance', levels: F, forbiddenOn: ['hero.motif', 'blessings.shloka'] },
    { id: 'glare', levels: F },
    { id: 'beams', levels: LF, params: { count: 3, opacity: 0.12 } },
    { id: 'motes', levels: F, params: { count: 18 } },
    { id: 'foil', levels: F },
    { id: 'diya', levels: LF },
    { id: 'garlands', levels: LF },
    { id: 'drapes', levels: LF },
    { id: 'contact', levels: LF },
    { id: 'cards', levels: F },
    { id: 'extrude', levels: LF, params: { slots: 'hero.names' } },
    { id: 'intro', levels: F },
    { id: 'gyro', levels: F },
  ],

  // 02 Minimal Botanical: lightest general template. L scene, L depth, L pointer.
  'wedding-02': [
    { id: 'stage', levels: F, params: { maxDeg: 1.4, perspective: 1100 } },
    { id: 'layers', levels: LF, params: { opacity: 0.07 } },
    { id: 'depth', levels: F, params: { z: 14, scale: 0.02 } },
    { id: 'entrance', levels: F, params: { photo: 'lc-clip' } },
    { id: 'cards', levels: F },
    { id: 'contact', levels: LF },
    { id: 'motes', levels: F, params: { count: 10 } },
    { id: 'leaves', levels: LF, params: { count: 16 } },
    { id: 'lift', levels: F, params: { glow: false } },
  ],

  // 03 Neon Mandap: heavy. 3D mandala disc, glass cards, embers, flip countdown, optional WebGL.
  'wedding-03': [
    { id: 'stage', levels: F, params: { maxDeg: 3, perspective: 900 } },
    { id: 'layers', levels: LF, params: { opacity: 0.14 } },
    { id: 'depth', levels: F, params: { z: 32, scale: 0.04 } },
    { id: 'lift', levels: F },
    { id: 'entrance', levels: F, forbiddenOn: ['hero.invocation', 'invocation.shloka'] },
    { id: 'glare', levels: F },
    { id: 'disc', levels: F, params: { slot: 'hero.mandala', deg: 15 } },
    { id: 'cards', levels: F },
    { id: 'embers', levels: F, params: { count: 54 } },
    { id: 'rays', levels: LF },
    { id: 'flip', levels: F },
    { id: 'magnetic', levels: F, params: { maxPull: 12 } },
    { id: 'pulse', levels: F },
    { id: 'floor', levels: F, params: { opacity: 0.2 } },
    { id: 'beams', levels: LF, params: { count: 3, opacity: 0.12 } },
    { id: 'motes', levels: F, params: { count: 20 } },
    { id: 'contact', levels: LF },
    { id: 'webgl', levels: F },
    { id: 'gyro', levels: F },
  ],

  // 04 Cosmic Saptapadi: heavy. Starfield dolly, pinned constellation, cover-flow.
  'wedding-04': [
    { id: 'stage', levels: F, params: { maxDeg: 2.8, perspective: 900 } },
    { id: 'layers', levels: LF, params: { opacity: 0.12 } },
    { id: 'depth', levels: F, params: { z: 30, scale: 0.04 } },
    { id: 'lift', levels: F },
    { id: 'entrance', levels: F, forbiddenOn: ['step.meaning.'] },
    { id: 'glare', levels: F },
    { id: 'cards', levels: F },
    { id: 'stars', levels: F, params: { count: 90 } },
    { id: 'shooting', levels: F },
    { id: 'constellation', levels: LF },
    { id: 'beams', levels: LF, params: { count: 2, opacity: 0.1 } },
    { id: 'floor', levels: F, params: { opacity: 0.16 } },
    { id: 'motes', levels: F, params: { count: 14 } },
    { id: 'contact', levels: LF },
    { id: 'gyro', levels: F },
  ],

  // 05 Arabesque Aurora: M-H. Lattice depth, hinged mashrabiya, light patches, glass, emboss.
  'wedding-05': [
    { id: 'stage', levels: F, params: { maxDeg: 2.4, perspective: 1000 } },
    { id: 'layers', levels: LF, params: { opacity: 0.1 } },
    {
      id: 'depth',
      levels: F,
      params: { z: 22, scale: 0.03 },
      forbiddenOn: ['hero.bismillah', 'verse.arabic', 'verse.translation', 'dua.message'],
    },
    { id: 'lift', levels: F },
    { id: 'entrance', levels: F, params: { mode: 'fade3d' } },
    { id: 'cards', levels: F },
    { id: 'lattice', levels: LF },
    { id: 'mashrabiya', levels: F },
    { id: 'patches', levels: F },
    { id: 'holo', levels: F },
    { id: 'emboss', levels: LF },
    { id: 'beams', levels: LF, params: { count: 3, opacity: 0.14 } },
    { id: 'motes', levels: F, params: { count: 12 } },
    { id: 'contact', levels: LF },
    { id: 'glare', levels: F },
  ],

  // 06 Midnight Nikah: heavy. Skyline parallax, pendulum lanterns, stars, calligraphy glow.
  'wedding-06': [
    { id: 'stage', levels: F, params: { maxDeg: 2.8, perspective: 900 } },
    { id: 'layers', levels: LF, params: { opacity: 0.1 } },
    { id: 'depth', levels: F, params: { z: 26, scale: 0.035 } },
    { id: 'lift', levels: F },
    { id: 'entrance', levels: F, params: { mode: 'fade3d' } },
    { id: 'cards', levels: F },
    { id: 'skyline', levels: LF },
    { id: 'moon', levels: LF },
    { id: 'fog', levels: LF },
    { id: 'lanterns', levels: LF },
    { id: 'stars', levels: F, params: { count: 100 } },
    { id: 'shooting', levels: F },
    { id: 'calligraphy', levels: LF },
    { id: 'beams', levels: LF, params: { count: 3, opacity: 0.12 } },
    { id: 'glare', levels: F },
    { id: 'motes', levels: F, params: { count: 14 } },
    { id: 'contact', levels: LF },
    { id: 'gyro', levels: F },
  ],

  // 07 Stained Light: heavy. Rose window disc, light shafts, caustics, door-open, holographic sheen.
  'wedding-07': [
    { id: 'stage', levels: F, params: { maxDeg: 2.4, perspective: 1000 } },
    { id: 'layers', levels: LF, params: { opacity: 0.1 } },
    { id: 'depth', levels: F, params: { z: 24, scale: 0.03 } },
    { id: 'lift', levels: F },
    {
      id: 'entrance',
      levels: F,
      params: { photo: 'lc-clip' },
      forbiddenOn: ['hero.cross', 'welcome.verse'],
    },
    { id: 'cards', levels: F },
    { id: 'rose', levels: LF },
    { id: 'shafts', levels: LF },
    { id: 'dust', levels: F, params: { count: 30 } },
    { id: 'caustics', levels: F },
    { id: 'door', levels: F },
    { id: 'holo', levels: F },
    { id: 'candles', levels: LF },
    { id: 'dolly', levels: F },
    { id: 'glare', levels: F },
    { id: 'motes', levels: F, params: { count: 12 } },
    { id: 'contact', levels: LF },
    { id: 'webgl', levels: F },
  ],

  // 08 Celestial Vows: M. Doves, frosted glass, unrolling vows, envelope.
  'wedding-08': [
    { id: 'stage', levels: F, params: { maxDeg: 2, perspective: 1000 } },
    { id: 'layers', levels: LF, params: { opacity: 0.1 } },
    { id: 'depth', levels: F, params: { z: 20, scale: 0.03 } },
    { id: 'lift', levels: F },
    { id: 'entrance', levels: F, forbiddenOn: ['vows.groom', 'vows.bride'] },
    { id: 'cards', levels: F },
    { id: 'doves', levels: LF },
    { id: 'ribbon', levels: LF },
    { id: 'bokeh', levels: F, params: { count: 28 } },
    { id: 'intro', levels: F },
    { id: 'unroll', levels: F },
    { id: 'glare', levels: F },
    { id: 'contact', levels: LF },
  ],

  // 09 Phulkari Neo: M. Stitched frame, patch cards, thread sparkles, calm Gurdwara + countdown.
  'wedding-09': [
    { id: 'stage', levels: F, params: { maxDeg: 2.4, perspective: 900 } },
    { id: 'layers', levels: LF, params: { opacity: 0.1 } },
    { id: 'depth', levels: F, params: { z: 24, scale: 0.035 } },
    { id: 'lift', levels: F },
    {
      id: 'entrance',
      levels: F,
      forbiddenOn: ['hero.ik-onkar', 'hero.gurmukhi', 'gurdwara.note.'],
    },
    { id: 'cards', levels: F },
    { id: 'frame', levels: LF },
    { id: 'threads', levels: F, params: { count: 36 } },
    { id: 'glare', levels: F },
    { id: 'magnetic', levels: F, params: { maxPull: 10 } },
    { id: 'spotlight', levels: F },
    { id: 'beat', levels: F },
    { id: 'motes', levels: F, params: { count: 10 } },
    { id: 'contact', levels: LF },
  ],

  // 10 Anand Karaj Glow: lightest. Fine geometry, saffron glow, 2 rays, glass cards <= 3 deg.
  // No particles, WebGL or flips. The Shabad section has zero animation.
  'wedding-10': [
    { id: 'stage', levels: F, params: { maxDeg: 1.2, perspective: 1200 } },
    { id: 'entrance', levels: F, params: { mode: 'fade3d', ms: 300 } },
    { id: 'cards', levels: F },
    { id: 'geometry', levels: LF },
    { id: 'glow', levels: LF },
    { id: 'rays', levels: LF },
    { id: 'contact', levels: LF },
    { id: 'dividers', levels: LF },
  ],
};
