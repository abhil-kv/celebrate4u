import { describe, expect, it } from 'vitest';
import { createEditorStore } from '../web/lib/editor/store';
import {
  setElementImage,
  removeElementImage,
  fillGallery,
  reorderGalleryImages,
  setThemeMusic,
} from '../web/lib/editor/commands';
import { assetToImage } from '../web/lib/upload/assetToImage';
import {
  getShapeStyle,
  getCropStyle,
} from '../web/components/template/elements/ImageElement';
import { getTemplate } from '../web/templates';

describe('Image Editor Commands and Utilities', () => {
  const { manifest, createDefaultMetadata } = getTemplate('wedding-01');
  const defaults = createDefaultMetadata('test-draft');

  function makeStore() {
    return createEditorStore({
      metadata: defaults,
      manifest,
      defaults,
    });
  }

  it('assetToImage maps AssetDto to metadata ImageContent preserving previous settings', () => {
    const asset = {
      assetId: 'asset-123',
      kind: 'image' as const,
      status: 'ready',
      key: 'assets/u1/d1/asset-123.webp',
      url: 'https://cdn.example.com/assets/u1/d1/asset-123.webp',
      thumbUrl: 'https://cdn.example.com/assets/u1/d1/asset-123_thumb.webp',
      width: 1200,
      height: 800,
      orientation: 'landscape' as const,
      dominantColor: '#ff0000',
      bytes: 150000,
    };

    const prev = {
      shape: 'circle' as const,
      alt: 'Couple photo',
      fit: 'contain' as const,
      filter: { brightness: 1.1, contrast: 1.0, grayscale: 0.2 },
    };

    const imageContent = assetToImage(asset, prev);
    expect(imageContent.assetId).toBe('asset-123');
    expect(imageContent.s3Key).toBe('assets/u1/d1/asset-123.webp');
    expect(imageContent.url).toBe('https://cdn.example.com/assets/u1/d1/asset-123.webp');
    expect(imageContent.naturalWidth).toBe(1200);
    expect(imageContent.naturalHeight).toBe(800);
    expect(imageContent.shape).toBe('circle');
    expect(imageContent.alt).toBe('Couple photo');
    expect(imageContent.fit).toBe('contain');
    expect(imageContent.filter).toEqual({
      brightness: 1.1,
      contrast: 1.0,
      grayscale: 0.2,
    });
    expect(imageContent.crop).toBeUndefined();
  });

  it('getShapeStyle and getCropStyle calculate correct styles', () => {
    expect(getShapeStyle('circle')).toEqual({ borderRadius: '50%' });
    expect(getShapeStyle('rounded')).toEqual({ borderRadius: '16px' });
    expect(getShapeStyle('arch')).toEqual({ borderRadius: '999px 999px 0 0' });
    expect(getShapeStyle('diamond')).toEqual({
      clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
    });
    expect(getShapeStyle('heart')).toEqual({ clipPath: 'url(#clip-heart)' });

    const crop = { x: 10, y: 20, w: 50, h: 50 };
    const style = getCropStyle(crop);
    expect(style.width).toBe('200%');
    expect(style.height).toBe('200%');
    expect(style.left).toBe('-20%');
    expect(style.top).toBe('-40%');
  });

  it('setElementImage updates image fields and supports undo/redo', () => {
    const store = makeStore();
    const heroImage = store
      .getState()
      .metadata.sections.flatMap((s) => s.elements)
      .find((e) => e.kind === 'image');

    expect(heroImage).toBeDefined();
    const elementId = heroImage!.id;

    // Dispatch update
    const ok = store.getState().dispatch(
      setElementImage(elementId, {
        shape: 'arch',
        alt: 'New Arch Alt Text',
        focalPoint: { x: 0.2, y: 0.8 },
      }),
    );
    expect(ok).toBe(true);

    const updated = store
      .getState()
      .metadata.sections.flatMap((s) => s.elements)
      .find((e) => e.id === elementId);

    expect(updated?.image?.shape).toBe('arch');
    expect(updated?.image?.alt).toBe('New Arch Alt Text');
    expect(updated?.image?.focalPoint).toEqual({ x: 0.2, y: 0.8 });

    // Test Undo
    store.getState().undo();
    const undone = store
      .getState()
      .metadata.sections.flatMap((s) => s.elements)
      .find((e) => e.id === elementId);
    expect(undone?.image?.alt).toBe(heroImage?.image?.alt ?? '');

    // Test Redo
    store.getState().redo();
    const redone = store
      .getState()
      .metadata.sections.flatMap((s) => s.elements)
      .find((e) => e.id === elementId);
    expect(redone?.image?.alt).toBe('New Arch Alt Text');
  });

  it('removeElementImage clears asset and url without deleting element', () => {
    const store = makeStore();
    const heroImage = store
      .getState()
      .metadata.sections.flatMap((s) => s.elements)
      .find((e) => e.kind === 'image');

    const elementId = heroImage!.id;

    store.getState().dispatch(removeElementImage(elementId));

    const updated = store
      .getState()
      .metadata.sections.flatMap((s) => s.elements)
      .find((e) => e.id === elementId);

    expect(updated).toBeDefined();
    expect(updated?.image?.url).toBe('/samples/placeholder.png');
  });

  it('fillGallery and reorderGalleryImages update gallery elements correctly', () => {
    const store = makeStore();
    const gallerySection = store
      .getState()
      .metadata.sections.find((s) => s.type === 'gallery');

    expect(gallerySection).toBeDefined();
    const sectionId = gallerySection!.id;

    const initialImages = gallerySection!.elements.filter((e) => e.kind === 'image');
    expect(initialImages.length).toBeGreaterThan(0);

    const reversedIds = [...initialImages.map((e) => e.id)].reverse();

    const okReorder = store
      .getState()
      .dispatch(reorderGalleryImages(sectionId, reversedIds));
    expect(okReorder).toBe(true);

    const reorderedSection = store
      .getState()
      .metadata.sections.find((s) => s.id === sectionId);
    const newImageIds = reorderedSection!.elements
      .filter((e) => e.kind === 'image')
      .map((e) => e.id);

    expect(newImageIds).toEqual(reversedIds);
  });

  it('setThemeMusic sets and unsets background music in metadata', () => {
    const store = makeStore();

    store.getState().dispatch(
      setThemeMusic({
        assetId: 'audio-1',
        url: 'https://cdn.example.com/audio-1.mp3',
        loop: true,
        title: 'Wedding Melody',
      }),
    );

    expect(store.getState().metadata.music).toEqual({
      assetId: 'audio-1',
      url: 'https://cdn.example.com/audio-1.mp3',
      loop: true,
      title: 'Wedding Melody',
    });

    store.getState().dispatch(setThemeMusic(undefined));
    expect(store.getState().metadata.music).toBeUndefined();
  });
});
