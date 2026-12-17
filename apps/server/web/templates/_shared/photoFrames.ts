/**
 * Frames each template draws around its photos. They are rendered inside the photo's own element
 * (see PhotoFrame), on the photo's edge and in its shape, so they can never drift away from it.
 */

import type { InvitationElement } from '@lets-celebrate/shared';
import type { PhotoFrameSpec } from '@/components/template/elements/PhotoFrame';

type FrameFor = (element: InvitationElement) => PhotoFrameSpec | null;

const only =
  (id: string, spec: PhotoFrameSpec): FrameFor =>
  (el) =>
    el.kind === 'image' && el.id === id ? spec : null;

const frames: Record<string, FrameFor> = {
  // Double gold line around the hero and couple photos.
  'wedding-01': (el) =>
    el.kind === 'image' && /^(hero\.couple|couple\.)/.test(el.slot ?? '')
      ? {
          color: 'var(--t-secondary)',
          width: 2,
          inner: {
            color: 'color-mix(in srgb, var(--t-secondary) 45%, transparent)',
            width: 1,
            inset: 2.5,
          },
        }
      : null,

  'wedding-03': only('w03-hero-couple', {
    color: 'var(--t-primary)',
    width: 1.5,
    glow: 'drop-shadow(0 0 6px var(--t-primary)) drop-shadow(0 0 14px color-mix(in srgb, var(--t-primary) 60%, transparent))',
  }),

  'wedding-05': only('w05-hero-couple', {
    color: 'var(--t-primary)',
    width: 1.8,
    inner: { width: 0.8, inset: 5, opacity: 0.55 },
    glow: 'drop-shadow(0 8px 10px rgba(0,0,0,.4)) drop-shadow(0 0 6px color-mix(in srgb, var(--t-primary) 55%, transparent))',
  }),

  // Window outline on every arch photo.
  'wedding-06': (el) =>
    el.kind === 'image' && el.image?.shape === 'arch'
      ? {
          color: 'var(--t-secondary)',
          width: 1.4,
          glow: 'drop-shadow(0 0 6px color-mix(in srgb, var(--t-secondary) 60%, transparent))',
        }
      : null,

  'wedding-09': only('w09-hero-couple', {
    color: 'var(--t-primary)',
    width: 1.4,
    dash: '4 3',
    glow: 'drop-shadow(0 6px 8px rgba(0,0,0,.4))',
  }),
};

export function getPhotoFrames(templateId: string): FrameFor | null {
  return frames[templateId] ?? null;
}
