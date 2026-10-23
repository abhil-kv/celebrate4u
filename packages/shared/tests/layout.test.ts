import { describe, expect, it } from 'vitest';
import {
  clamp,
  layoutToPx,
  percentToPx,
  pxToLayout,
  pxToPercent,
  resolveLayout,
  roundPercent,
  sectionHeightFor,
} from '../src';

describe('layout math', () => {
  it('converts percent <-> px', () => {
    expect(percentToPx(25, 800)).toBe(200);
    expect(pxToPercent(200, 800)).toBe(25);
    expect(pxToPercent(10, 0)).toBe(0);
  });

  it('round-trips a layout through px without drift', () => {
    const box = { width: 375, height: 500 };
    const layout = { x: 12.345, y: 40, w: 33.333, h: 20, z: 1, rotation: 0 };
    const back = pxToLayout(layoutToPx(layout, box), box);
    expect(back).toEqual({ x: 12.345, y: 40, w: 33.333, h: 20 });
  });

  it('applies the mobile override only on mobile', () => {
    const layout = {
      x: 10,
      y: 10,
      w: 50,
      h: 20,
      z: 1,
      rotation: 0,
      breakpoints: { mobile: { x: 5, w: 90 } },
    };
    expect(resolveLayout(layout, 'desktop')).toEqual({
      x: 10,
      y: 10,
      w: 50,
      h: 20,
      z: 1,
      rotation: 0,
    });
    expect(resolveLayout(layout, 'tablet').w).toBe(50);
    expect(resolveLayout(layout, 'mobile')).toEqual({
      x: 5,
      y: 10,
      w: 90,
      h: 20,
      z: 1,
      rotation: 0,
    });
  });

  it('clamps, rounds and derives section height', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(roundPercent(1.23456)).toBe(1.235);
    expect(sectionHeightFor(600, 0.75)).toBe(800);
  });
});
