/**
 * Gallery wall layouts: the 12 presets, relayout of a gallery section, and photo deletion.
 */

import { describe, expect, it } from 'vitest';
import { validateMetadata, type InvitationMetadata } from '@lets-celebrate/shared';
import { getTemplate, listTemplates } from '@/templates/index';
import { createEditorStore } from '@/lib/editor/store';
import { deleteGalleryPhoto, setGalleryLayout } from '@/lib/editor/commands';
import {
  GALLERY_LAYOUTS,
  detectGalleryLayout,
  placeGalleryLayout,
} from '@/lib/editor/galleryLayouts';

function setup(templateId: string) {
  const entry = getTemplate(templateId);
  const defaults = entry.createDefaultMetadata('draft1');
  const store = createEditorStore({
    metadata: defaults,
    manifest: entry.manifest,
    defaults,
  });
  const gallery = () =>
    store.getState().metadata.sections.find((s) => s.type === 'gallery')!;
  const photos = () => gallery().elements.filter((e) => e.kind === 'image');
  return { store, gallery, photos, defaults };
}

const overlaps = (
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
) =>
  Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.01 &&
  Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.01;

describe('gallery layout presets', () => {
  it('has 12 distinct presets with at least 4 frames each', () => {
    expect(GALLERY_LAYOUTS).toHaveLength(12);
    expect(new Set(GALLERY_LAYOUTS.map((l) => l.id)).size).toBe(12);
    for (const l of GALLERY_LAYOUTS) expect(l.frames.length).toBeGreaterThanOrEqual(4);
  });

  it.each(GALLERY_LAYOUTS.map((l) => [l.id, l] as const))(
    '%s fits inside the section without overlapping frames',
    (_id, layout) => {
      const { aspectRatio, boxes } = placeGalleryLayout(layout, 0.12);
      expect(aspectRatio).toBeGreaterThan(0.2);
      expect(aspectRatio).toBeLessThan(10);
      expect(boxes).toHaveLength(layout.frames.length);
      for (const b of boxes) {
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.y).toBeGreaterThanOrEqual(0);
        expect(b.x + b.w).toBeLessThanOrEqual(100);
        expect(b.y + b.h).toBeLessThanOrEqual(100);
      }
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          expect(overlaps(boxes[i], boxes[j]), `${i} overlaps ${j}`).toBe(false);
        }
      }
    },
  );
});

describe('setGalleryLayout', () => {
  it.each(GALLERY_LAYOUTS.map((l) => [l.id] as const))(
    'applies %s to wedding-01 and the document stays valid',
    (id) => {
      const { store, gallery, photos } = setup('wedding-01');
      const layout = GALLERY_LAYOUTS.find((l) => l.id === id)!;
      expect(store.getState().dispatch(setGalleryLayout(gallery().id, id))).toBe(true);
      expect(photos()).toHaveLength(layout.frames.length);
      expect(detectGalleryLayout(gallery())).toBe(id);
      expect(validateMetadata(store.getState().metadata).success).toBe(true);
      expect(new Set(photos().map((p) => p.id)).size).toBe(photos().length);
    },
  );

  it('keeps existing photos in order and adds empty frames when the layout is bigger', () => {
    const { store, gallery, photos } = setup('wedding-01');
    const before = photos().map((p) => p.id);
    store.getState().dispatch(setGalleryLayout(gallery().id, 'medium-150x150')); // 9 frames
    const after = photos();
    expect(after.slice(0, 6).map((p) => p.id)).toEqual(before);
    expect(after.slice(6).every((p) => p.image!.assetId.startsWith('placeholder-'))).toBe(
      true,
    );
    expect(after.slice(6).map((p) => p.slot)).toEqual([
      'gallery.7',
      'gallery.8',
      'gallery.9',
    ]);
  });

  it('drops empty frames first and then the last photos when the layout is smaller', () => {
    const { store, gallery, photos } = setup('wedding-01');
    const before = photos().map((p) => p.id);
    store.getState().dispatch(setGalleryLayout(gallery().id, 'compact-60x42')); // 4 frames
    expect(photos().map((p) => p.id)).toEqual(before.slice(0, 4));
  });

  it('keeps the title above the photos and the section sized to the frames', () => {
    const { store, gallery, photos } = setup('wedding-01');
    store.getState().dispatch(setGalleryLayout(gallery().id, 'large-300x210'));
    const title = gallery().elements.find((e) => e.kind === 'text')!;
    const top = Math.min(...photos().map((p) => p.layout.y));
    expect(title.layout.y + title.layout.h).toBeLessThanOrEqual(top);
    const mTitle = { ...title.layout, ...title.layout.breakpoints?.mobile };
    const mTop = Math.min(...photos().map((p) => p.layout.breakpoints!.mobile!.y!));
    expect(mTitle.y + mTitle.h).toBeLessThanOrEqual(mTop);
  });

  it('can be undone', () => {
    const { store, gallery, photos, defaults } = setup('wedding-01');
    const before = JSON.stringify(gallery());
    store.getState().dispatch(setGalleryLayout(gallery().id, 'large-190x175'));
    expect(photos()).toHaveLength(10);
    store.getState().undo();
    expect(JSON.stringify(gallery())).toBe(before);
    expect(defaults).toBeDefined();
  });

  it('refuses an unknown layout or a non-gallery section', () => {
    const { store, gallery, defaults } = setup('wedding-01');
    expect(store.getState().dispatch(setGalleryLayout(gallery().id, 'nope'))).toBe(false);
    const hero = defaults.sections.find((s) => s.type === 'hero')!;
    expect(store.getState().dispatch(setGalleryLayout(hero.id, 'compact-60x42'))).toBe(
      false,
    );
  });

  it('works on every shipped template that has a gallery', () => {
    for (const entry of listTemplates()) {
      const defaults = entry.createDefaultMetadata('d');
      if (!defaults.sections.some((s) => s.type === 'gallery')) continue;
      const store = createEditorStore({
        metadata: defaults,
        manifest: entry.manifest,
        defaults,
      });
      const id = defaults.sections.find((s) => s.type === 'gallery')!.id;
      for (const layout of [
        GALLERY_LAYOUTS[0],
        GALLERY_LAYOUTS[6],
        GALLERY_LAYOUTS[11],
      ]) {
        expect(
          store.getState().dispatch(setGalleryLayout(id, layout.id)),
          entry.manifest.templateId,
        ).toBe(true);
        const next: InvitationMetadata = store.getState().metadata;
        expect(validateMetadata(next).success, entry.manifest.templateId).toBe(true);
      }
    }
  });
});

describe('deleteGalleryPhoto', () => {
  it('removes the photo and its frame, and can be undone', () => {
    const { store, photos } = setup('wedding-01');
    const target = photos()[2].id;
    expect(store.getState().dispatch(deleteGalleryPhoto(target))).toBe(true);
    expect(photos()).toHaveLength(5);
    expect(photos().some((p) => p.id === target)).toBe(false);
    store.getState().undo();
    expect(photos()).toHaveLength(6);
  });

  it('refuses elements outside a gallery', () => {
    const { store, defaults } = setup('wedding-01');
    const heroImage = defaults.sections
      .filter((s) => s.type !== 'gallery')
      .flatMap((s) => s.elements)
      .find((e) => e.kind === 'image')!;
    expect(store.getState().dispatch(deleteGalleryPhoto(heroImage.id))).toBe(false);
  });
});
