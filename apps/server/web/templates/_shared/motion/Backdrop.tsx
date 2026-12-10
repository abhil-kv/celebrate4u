'use client';

/**
 * WebGLBackdrop: a CSS gradient (always drawn, the static fallback) with an optional lazily
 * loaded shader canvas on top. The canvas loads only at `full`, on desktop, when the preset's
 * `webgl` effect is on, and when the browser has WebGL (§3, §6).
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useScene } from './Scene';
import type { ShaderKind } from './ShaderCanvas';

const ShaderCanvas = lazy(() => import('./ShaderCanvas'));

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl') ?? null);
  } catch {
    return false;
  }
}

export function WebGLBackdrop({
  kind,
  fallback,
  vars = ['--t-primary', '--t-secondary', '--t-accent'],
  style,
}: {
  kind: ShaderKind;
  /** CSS background for the static fallback. */
  fallback: string;
  vars?: [string, string, string];
  style?: React.CSSProperties;
}) {
  const { level, fx, mobile } = useScene();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setOk(level === 'full' && fx.on('webgl') && !mobile && hasWebGL());
  }, [level, fx, mobile]);
  return (
    <div className="lc-abs" style={{ inset: 0, background: fallback, ...style }}>
      {ok && (
        <Suspense fallback={null}>
          <ShaderCanvas kind={kind} vars={vars} />
        </Suspense>
      )}
    </div>
  );
}
