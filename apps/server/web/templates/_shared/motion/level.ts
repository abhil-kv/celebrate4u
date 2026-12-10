'use client';

/**
 * Motion level resolution (§3 "Auto-downgrade").
 *
 *   prefers-reduced-motion                     -> off (cannot be overridden)
 *   Save-Data, 2g/3g, <= 4 cores, <= 4 GB      -> low
 *   otherwise                                  -> full
 *
 * `?motion=off|low|full` overrides the automatic choice for QA, but never beats reduced motion.
 * Server render and the first client render use `off`, so the markup always matches and every
 * effect starts from its static fallback.
 */

import { useSyncExternalStore } from 'react';
import { matchesSlot } from './sacred';
import type { EffectConfig, Fx, MotionLevel } from './types';

export function detectMotionLevel(): MotionLevel {
  if (typeof window === 'undefined') return 'off';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';

  const forced = new URLSearchParams(window.location.search).get('motion');
  if (forced === 'off' || forced === 'low' || forced === 'full') return forced;

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return 'low';
  const net = nav.connection?.effectiveType ?? '';
  if (net === 'slow-2g' || net === '2g' || net === '3g') return 'low';
  if ((navigator.hardwareConcurrency ?? 8) <= 4) return 'low';
  if ((nav.deviceMemory ?? 8) <= 4) return 'low';
  return 'full';
}

function subscribe(onChange: () => void): () => void {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

export function useSystemMotionLevel(): MotionLevel {
  return useSyncExternalStore<MotionLevel>(subscribe, detectMotionLevel, () => 'off');
}

/** Pure resolver: `fx.on('motes')` is true only when configured and allowed at this level. */
export function makeFx(effects: EffectConfig[], level: MotionLevel): Fx {
  const find = (id: string) => effects.find((e) => e.id === id);
  const param = (id: string, key: string) => find(id)?.params?.[key];
  return {
    level,
    on: (id) => !!find(id)?.levels.includes(level),
    allows: (id, slot) => !matchesSlot(find(id)?.forbiddenOn, slot),
    num: (id, key, fallback) => {
      const v = param(id, key);
      return typeof v === 'number' ? v : fallback;
    },
    str: (id, key, fallback) => {
      const v = param(id, key);
      return typeof v === 'string' ? v : fallback;
    },
    bool: (id, key, fallback) => {
      const v = param(id, key);
      return typeof v === 'boolean' ? v : fallback;
    },
  };
}
