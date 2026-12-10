'use client';

/**
 * Gallery decor for wedding-01 ("Our Moments").
 *  - View mode, any device: clicking a photo opens a modal with prev/next arrows.
 *  - View mode, mobile: the 2 x 3 grid is replaced by the shared wheel carousel.
 *  - Edit mode: untouched, so the editor can still select and move the photos.
 * The carousel and modal are the shared components in components/template/PhotoGallery.
 * This file only finds the section's photos and wires them to the rendered DOM (the section
 * box carries data-section-id, photo wrappers data-element-wrapper, photos data-element-id).
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Section } from '@lets-celebrate/shared';
import {
  PhotoLightbox,
  WheelCarousel,
  type GalleryPhoto,
} from '@/components/template/PhotoGallery';
import { MarigoldGarland } from './MarigoldGarland';
import { ImageFrames } from './ImageFrames';
import { W01Scene } from './Motion';

const GOLD = '#C9A227';
const MAROON = 'rgba(59, 9, 16, 0.75)';
const GALLERY_SLOT = /^gallery\.(\d+)$/;

function galleryPhotos(section: Section): GalleryPhoto[] {
  return section.elements
    .filter((el) => el.kind === 'image' && el.image && GALLERY_SLOT.test(el.slot ?? ''))
    .sort(
      (a, b) =>
        Number(GALLERY_SLOT.exec(a.slot ?? '')?.[1]) -
        Number(GALLERY_SLOT.exec(b.slot ?? '')?.[1]),
    )
    .map((el) => ({
      id: el.id,
      url: el.image!.url || el.image!.thumbUrl || '',
      alt: el.image!.alt ?? '',
    }))
    .filter((p) => p.url);
}

export function GalleryDecor({
  section,
  device,
}: {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
}) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [isView, setIsView] = useState(false);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const photos = galleryPhotos(section);
  const ids = photos.map((p) => p.id).join('|');
  const carousel = isView && device === 'mobile' && photos.length > 0;

  // The carousel replaces the grid photos, so the scene must not draw glare (or any other
  // follower) for them. Memoised: the scene restarts its engine whenever `section` changes.
  const sceneSection = useMemo(() => {
    if (!carousel) return section;
    const hidden = new Set(ids.split('|'));
    return { ...section, elements: section.elements.filter((e) => !hidden.has(e.id)) };
  }, [section, carousel, ids]);

  // The renderer root declares edit / view mode; the decor only receives section + device.
  useEffect(() => {
    const root = anchorRef.current?.closest('[data-template-mode]');
    setIsView(root?.getAttribute('data-template-mode') === 'view');
  }, []);

  // Mobile carousel: hide the grid photos. Desktop: make them clickable.
  useEffect(() => {
    if (!isView) return;
    const sectionEl = anchorRef.current?.closest('[data-section-id]');
    if (!sectionEl) return;
    const idList = ids.split('|').filter(Boolean);
    const touched: [HTMLElement, string][] = [];
    for (const id of idList) {
      const wrapper = sectionEl.querySelector<HTMLElement>(
        `[data-element-wrapper="${CSS.escape(id)}"]`,
      );
      if (!wrapper) continue;
      if (carousel) {
        touched.push([wrapper, wrapper.style.display]);
        wrapper.style.display = 'none';
      } else {
        const tile = wrapper.querySelector<HTMLElement>('[data-kind="image"]');
        if (tile) {
          touched.push([tile, tile.style.cursor]);
          tile.style.cursor = 'pointer';
        }
      }
    }
    const onClick = (e: Event) => {
      if (carousel) return;
      const { clientX, clientY } = e as MouseEvent;
      for (const hit of document.elementsFromPoint(clientX, clientY)) {
        const found = idList.indexOf(hit.getAttribute('data-element-id') ?? '');
        if (found >= 0) {
          setIndex(found);
          setOpen(true);
          return;
        }
      }
    };
    sectionEl.addEventListener('click', onClick);
    return () => {
      sectionEl.removeEventListener('click', onClick);
      for (const [el, prev] of touched) {
        if (carousel) el.style.display = prev;
        else el.style.cursor = prev;
      }
    };
  }, [isView, carousel, ids]);

  return (
    <>
      <span ref={anchorRef} aria-hidden="true" style={{ display: 'none' }} />
      <MarigoldGarland />
      {!carousel && <ImageFrames section={section} device={device} />}
      <W01Scene section={sceneSection} device={device} />
      {carousel && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '13%',
            bottom: '4%',
            zIndex: 5,
          }}
        >
          <WheelCarousel
            photos={photos}
            index={index}
            onIndexChange={setIndex}
            onOpen={() => setOpen(true)}
            ariaLabel="Our Moments"
          />
        </div>
      )}
      {open && photos.length > 0 && (
        <PhotoLightbox
          photos={photos}
          index={Math.min(index, photos.length - 1)}
          onIndexChange={setIndex}
          onClose={() => setOpen(false)}
          accent={GOLD}
          panel={MAROON}
          backdrop="rgba(20, 3, 6, 0.94)"
          showArrows={device !== 'mobile'}
        />
      )}
    </>
  );
}
