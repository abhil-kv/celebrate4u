#!/usr/bin/env node
/**
 * Generates royalty-free SVG placeholder images for wedding sample assets.
 * These are bundled under /public/samples/wedding/ and are referenced by
 * the defaultMetadata factories. In production they're swapped for real photos.
 *
 * Run:  node scripts/gen-wedding-samples.mjs
 */

import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const OUT = new URL('../apps/server/web/public/samples/wedding', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

function svgRect(w, h, bg, label, textColor = '#fff') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${bg}"/>
  <text x="${w / 2}" y="${h / 2 + 6}" font-family="Georgia,serif" font-size="18" fill="${textColor}" text-anchor="middle">${label}</text>
</svg>`;
}

const files = [
  // wedding-01
  ['couple-portrait.jpg', 800, 1100, '#5a1a2a', 'Aarav & Meera'],
  ['couple-portrait-thumb.jpg', 200, 275, '#5a1a2a', 'Aarav & Meera'],
  ['groom-portrait.jpg', 600, 800, '#3b0910', 'Aarav'],
  ['groom-portrait-thumb.jpg', 150, 200, '#3b0910', 'Aarav'],
  ['bride-portrait.jpg', 600, 800, '#6b0f1a', 'Meera'],
  ['bride-portrait-thumb.jpg', 150, 200, '#6b0f1a', 'Meera'],
  ['gallery-1.jpg', 600, 800, '#4a0e15', 'Photo 1'],
  ['gallery-1-thumb.jpg', 150, 200, '#4a0e15', 'Photo 1'],
  ['gallery-2.jpg', 600, 800, '#5a1820', 'Photo 2'],
  ['gallery-2-thumb.jpg', 150, 200, '#5a1820', 'Photo 2'],
  ['gallery-3.jpg', 600, 800, '#3b0d10', 'Photo 3'],
  ['gallery-3-thumb.jpg', 150, 200, '#3b0d10', 'Photo 3'],
  ['gallery-4.jpg', 600, 800, '#600f18', 'Photo 4'],
  ['gallery-4-thumb.jpg', 150, 200, '#600f18', 'Photo 4'],
  ['gallery-5.jpg', 600, 800, '#4e1016', 'Photo 5'],
  ['gallery-5-thumb.jpg', 150, 200, '#4e1016', 'Photo 5'],
  ['gallery-6.jpg', 600, 800, '#55121c', 'Photo 6'],
  ['gallery-6-thumb.jpg', 150, 200, '#55121c', 'Photo 6'],
  // wedding-02
  ['couple-botanical.jpg', 800, 1100, '#5f7a61', 'Priya & Rohan', '#fff'],
  ['couple-botanical-thumb.jpg', 200, 275, '#5f7a61', 'Priya & Rohan', '#fff'],
  ['venue-botanical.jpg', 1200, 600, '#a8b8a0', 'The Leela Palace', '#2b2f2a'],
  ['venue-botanical-thumb.jpg', 300, 150, '#a8b8a0', 'The Leela Palace', '#2b2f2a'],
  ['story-1.jpg', 600, 800, '#c97b63', 'First met', '#fff'],
  ['story-1-thumb.jpg', 150, 200, '#c97b63', 'First met', '#fff'],
  ['story-2.jpg', 600, 800, '#7a9e7e', 'First trip', '#fff'],
  ['story-2-thumb.jpg', 150, 200, '#7a9e7e', 'First trip', '#fff'],
  ['story-3.jpg', 600, 800, '#5f7a61', 'The proposal', '#fff'],
  ['story-3-thumb.jpg', 150, 200, '#5f7a61', 'The proposal', '#fff'],
  ['story-4.jpg', 600, 800, '#a8b8a0', 'Forever', '#2b2f2a'],
  ['story-4-thumb.jpg', 150, 200, '#a8b8a0', 'Forever', '#2b2f2a'],
];

for (const [name, w, h, bg, label, textColor] of files) {
  // Note: we save as .jpg extension but the content is SVG.
  // Browsers render SVG served with image/* MIME; Next.js static serving detects by extension.
  // For CI/tests this is fine; replace with real WebP in production.
  writeFileSync(join(OUT, name), svgRect(w, h, bg, label, textColor));
  console.log('wrote', name);
}

console.log(`\n✅  ${files.length} sample images written to ${OUT}`);
