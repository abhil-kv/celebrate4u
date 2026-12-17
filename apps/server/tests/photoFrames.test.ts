import { describe, expect, it } from 'vitest';
import { getPhotoFrames } from '@/templates/_shared/photoFrames';
import { getTemplate } from '@/templates/index';

const allElements = (id: string) =>
  getTemplate(id)
    .createDefaultMetadata('d')
    .sections.flatMap((s) => s.elements);

describe('photo frames', () => {
  it('frames only the photos each template means to frame', () => {
    const framed = (id: string) =>
      allElements(id)
        .filter((e) => getPhotoFrames(id)?.(e))
        .map((e) => e.id);

    expect(framed('wedding-01').every((x) => /hero-couple|couple/.test(x))).toBe(true);
    expect(framed('wedding-01').length).toBeGreaterThan(0);
    expect(framed('wedding-03')).toEqual(['w03-hero-couple']);
    expect(framed('wedding-05')).toEqual(['w05-hero-couple']);
    expect(framed('wedding-09')).toEqual(['w09-hero-couple']);
    // wedding-06 ships no photos; it frames any photo a user gives the arch shape.
    const photo = allElements('wedding-01').find((e) => e.kind === 'image' && e.image)!;
    const as = (shape: string) =>
      ({ ...photo, image: { ...photo.image!, shape } }) as typeof photo;
    expect(getPhotoFrames('wedding-06')!(as('arch'))).not.toBeNull();
    expect(getPhotoFrames('wedding-06')!(as('circle'))).toBeNull();
  });

  it('never frames gallery photos or non-image elements', () => {
    for (const id of [
      'wedding-01',
      'wedding-03',
      'wedding-05',
      'wedding-06',
      'wedding-09',
    ]) {
      const frame = getPhotoFrames(id)!;
      for (const el of allElements(id)) {
        if (el.kind !== 'image') expect(frame(el), `${id}/${el.id}`).toBeNull();
        if (el.slot?.startsWith('gallery.'))
          expect(frame(el), `${id}/${el.id}`).toBeNull();
      }
    }
  });

  it('has no frame for templates that do not define one', () => {
    expect(getPhotoFrames('wedding-02')).toBeNull();
  });
});
