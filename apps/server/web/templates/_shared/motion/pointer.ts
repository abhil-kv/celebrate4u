'use client';

/**
 * Shared pointer / gyro store. One set of window listeners feeds every section loop.
 * Pointer effects only run for a fine pointer with hover (never on touch, §H). The gyroscope is
 * opt-in: it starts only after the visitor taps "Enable motion" (§6, never prompted on load).
 */

export interface PointerState {
  /** -1..1 across the viewport (mouse) or tilt (gyro). */
  x: number;
  y: number;
  /** Client pixels (mouse only). */
  cx: number;
  cy: number;
  /** True while a fine pointer or the gyroscope is driving the values. */
  live: boolean;
  gyro: boolean;
}

export const pointer: PointerState = {
  x: 0,
  y: 0,
  cx: -9999,
  cy: -9999,
  live: false,
  gyro: false,
};

const listeners = new Set<() => void>();
let started = false;

function emit(): void {
  listeners.forEach((fn) => fn());
}

function clamp(v: number): number {
  return Math.max(-1, Math.min(1, v));
}

function start(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || pointer.gyro) return;
        pointer.cx = e.clientX;
        pointer.cy = e.clientY;
        pointer.x = clamp((e.clientX / window.innerWidth) * 2 - 1);
        pointer.y = clamp((e.clientY / window.innerHeight) * 2 - 1);
        pointer.live = true;
        emit();
      },
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => {
      pointer.cx = -9999;
      pointer.cy = -9999;
      emit();
    });
  }
  document.addEventListener('visibilitychange', () => {
    document.documentElement.dataset.lcHidden = document.hidden ? '1' : '0';
    emit();
  });
}

/** Subscribe to pointer changes. Returns an unsubscribe function. */
export function subscribePointer(fn: () => void): () => void {
  start();
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

type OrientationCtor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

export function gyroSupported(): boolean {
  return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
}

/** Call from a user tap only. Resolves true when the gyroscope is now driving the scene. */
export async function enableGyro(): Promise<boolean> {
  if (!gyroSupported()) return false;
  if (pointer.gyro) return true;
  const ctor = DeviceOrientationEvent as OrientationCtor;
  try {
    if (typeof ctor.requestPermission === 'function') {
      const res = await ctor.requestPermission();
      if (res !== 'granted') return false;
    }
  } catch {
    return false;
  }
  pointer.gyro = true;
  pointer.live = true;
  window.addEventListener(
    'deviceorientation',
    (e) => {
      pointer.x = clamp((e.gamma ?? 0) / 35);
      pointer.y = clamp(((e.beta ?? 45) - 45) / 35);
      emit();
    },
    { passive: true },
  );
  emit();
  return true;
}
