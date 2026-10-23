#!/usr/bin/env node
/**
 * Renders the ORIGINAL vector illustrations used by wedding-01 "Royal Mandap" into real JPEG
 * files (plus -thumb variants) under apps/server/web/public/samples/wedding/.
 *
 * All artwork is drawn from primitive shapes in this file (no third-party assets), so it is
 * free to use. See apps/server/web/templates/wedding/wedding-01-royal-mandap/assets/LICENSE.md.
 *
 * Run:  node scripts/gen-wedding01-samples.mjs
 */

import { mkdirSync, statSync } from 'fs';
import { join } from 'path';
import sharp from 'sharp';

const OUT = new URL('../apps/server/web/public/samples/wedding', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const GOLD = '#C9A227';
const CREAM = '#F4E2B8';
const MAROON_D = '#3B0910';
const MAROON = '#6B0F1A';
const SKIN = '#C98F6B';

const svg = (w, h, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;

const bgGrad = (id, c1, c2, vertical = true) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;

/** Concentric mandala: rings + rotated petals. */
function mandala(cx, cy, r, color, opacity = 0.35) {
  let s = `<g fill="none" stroke="${color}" opacity="${opacity}">`;
  for (const k of [1, 0.82, 0.62, 0.4]) s += `<circle cx="${cx}" cy="${cy}" r="${r * k}" stroke-width="2"/>`;
  for (let i = 0; i < 16; i++) {
    s += `<ellipse cx="${cx}" cy="${cy - r * 0.72}" rx="${r * 0.07}" ry="${r * 0.16}" stroke-width="2" transform="rotate(${i * 22.5} ${cx} ${cy})"/>`;
  }
  return s + '</g>';
}

function marigold(cx, cy, r) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#D98A1F"/><circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="#F2B632"/><circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="${CREAM}"/>`;
}

function garland(x1, y1, x2, y2, sag, n, r) {
  const mx = (x1 + x2) / 2;
  let s = `<path d="M${x1} ${y1} Q${mx} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t ** 2 * x2;
    const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag * 2) + t ** 2 * y2;
    s += marigold(x, y, r);
  }
  return s;
}

function person({ cx, base, scale, outfit, accent, hair, head }) {
  const s = scale;
  return `<g transform="translate(${cx} ${base}) scale(${s})">
    <path d="M-60 0 L-46 -230 Q0 -262 46 -230 L60 0Z" fill="${outfit}"/>
    <path d="M-12 -232 L0 -190 L12 -232Z" fill="${accent}"/>
    <rect x="-9" y="-262" width="18" height="34" fill="${SKIN}"/>
    <ellipse cx="0" cy="-292" rx="30" ry="35" fill="${SKIN}"/>
    ${head}
    <path d="M-30 -300 Q0 -345 30 -300 Q18 -322 0 -322 Q-18 -322 -30 -300Z" fill="${hair}"/>
  </g>`;
}

const portraits = {
  'couple-portrait': () => {
    const w = 800, h = 1100;
    const groom = person({
      cx: 290, base: 1010, scale: 1.45, outfit: '#E9D3A0', accent: GOLD, hair: '#1b0f0c',
      head: `<path d="M-34 -312 Q0 -372 34 -312 L34 -330 Q0 -386 -34 -330Z" fill="#B3262F"/><circle cx="0" cy="-352" r="5" fill="${GOLD}"/>`,
    });
    const bride = `<g transform="translate(520 1010) scale(1.4)">
      <path d="M-95 0 Q-70 -120 -44 -200 L44 -200 Q70 -120 95 0Z" fill="#A81C2C"/>
      <path d="M-95 0 Q-92 -30 -88 -40 L88 -40 Q92 -30 95 0Z" fill="${GOLD}" opacity="0.85"/>
      <path d="M-46 -200 L-40 -250 Q0 -270 40 -250 L46 -200Z" fill="#C7283A"/>
      <rect x="-9" y="-262" width="18" height="34" fill="${SKIN}"/>
      <ellipse cx="0" cy="-292" rx="29" ry="34" fill="${SKIN}"/>
      <path d="M-42 -296 Q0 -366 42 -296 L56 -150 Q0 -190 -56 -150Z" fill="#B3262F" opacity="0.95"/>
      <path d="M-26 -300 Q0 -332 26 -300 Q10 -318 0 -318 Q-10 -318 -26 -300Z" fill="#1b0f0c"/>
      <circle cx="0" cy="-322" r="4" fill="${GOLD}"/>
    </g>`;
    return svg(
      w, h,
      `<rect width="${w}" height="${h}" fill="url(#bg)"/>
       <circle cx="400" cy="420" r="300" fill="url(#glow)"/>
       ${mandala(400, 380, 330, GOLD, 0.4)}
       ${garland(0, 80, 800, 80, 70, 14, 18)}
       ${groom}${bride}`,
      `${bgGrad('bg', '#7A1A28', MAROON_D)}<radialGradient id="glow"><stop offset="0" stop-color="#F2B632" stop-opacity="0.55"/><stop offset="1" stop-color="#F2B632" stop-opacity="0"/></radialGradient>`,
    );
  },
  'groom-portrait': () => {
    const w = 600, h = 800;
    const p = person({
      cx: 300, base: 800, scale: 2.2, outfit: '#E9D3A0', accent: GOLD, hair: '#1b0f0c',
      head: `<path d="M-34 -312 Q0 -372 34 -312 L34 -330 Q0 -386 -34 -330Z" fill="#B3262F"/><circle cx="0" cy="-352" r="5" fill="${GOLD}"/>`,
    });
    return svg(w, h, `<rect width="${w}" height="${h}" fill="url(#bg)"/>${mandala(300, 260, 280, GOLD, 0.35)}${p}`, bgGrad('bg', '#5A1220', MAROON_D));
  },
  'bride-portrait': () => {
    const w = 600, h = 800;
    const p = `<g transform="translate(300 800) scale(2.1)">
      <path d="M-70 0 L-52 -215 Q0 -250 52 -215 L70 0Z" fill="#A81C2C"/>
      <path d="M-52 -215 Q0 -190 52 -215" fill="none" stroke="${GOLD}" stroke-width="5"/>
      <rect x="-9" y="-262" width="18" height="34" fill="${SKIN}"/>
      <ellipse cx="0" cy="-292" rx="29" ry="34" fill="${SKIN}"/>
      <path d="M-46 -292 Q0 -376 46 -292 L60 -170 Q0 -215 -60 -170Z" fill="#C7283A"/>
      <path d="M-26 -300 Q0 -334 26 -300 Q10 -318 0 -318 Q-10 -318 -26 -300Z" fill="#1b0f0c"/>
      <circle cx="0" cy="-324" r="4.5" fill="${GOLD}"/><circle cx="14" cy="-282" r="3" fill="${GOLD}"/>
    </g>`;
    return svg(w, h, `<rect width="${w}" height="${h}" fill="url(#bg)"/>${mandala(300, 260, 280, GOLD, 0.35)}${p}`, bgGrad('bg', '#7A1A28', MAROON_D));
  },
};

const gallery = {
  // 1: mandap (portrait 600x800)
  'gallery-1': () => {
    const w = 600, h = 800;
    return svg(w, h,
      `<rect width="${w}" height="${h}" fill="url(#bg)"/>
       <path d="M60 210 L300 90 L540 210Z" fill="${GOLD}"/><path d="M90 210 L300 112 L510 210Z" fill="#8C6D12" opacity="0.5"/>
       ${garland(60, 215, 540, 215, 38, 12, 16)}
       ${[110, 490].map((x) => `<rect x="${x - 14}" y="215" width="28" height="470" fill="${GOLD}"/><rect x="${x - 22}" y="670" width="44" height="22" fill="#8C6D12"/>`).join('')}
       <rect x="60" y="690" width="480" height="40" fill="#8C6D12"/>
       <path d="M260 690 Q300 560 340 690Z" fill="#F2B632"/><path d="M276 690 Q300 610 324 690Z" fill="#E8741C"/>
       ${garland(110, 300, 490, 300, 30, 10, 13)}`,
      bgGrad('bg', '#5A1220', MAROON_D));
  },
  // 2: diyas (landscape 800x600)
  'gallery-2': () => {
    const w = 800, h = 600;
    let diyas = '';
    for (let i = 0; i < 5; i++) {
      const x = 110 + i * 145, y = 380 + (i % 2) * 40;
      diyas += `<circle cx="${x}" cy="${y - 40}" r="70" fill="url(#glow)"/><path d="M${x - 50} ${y} Q${x} ${y + 60} ${x + 50} ${y}Z" fill="#B5651D"/><path d="M${x} ${y - 70} Q${x + 22} ${y - 30} ${x} ${y - 8} Q${x - 22} ${y - 30} ${x} ${y - 70}Z" fill="#F2B632"/><path d="M${x} ${y - 46} Q${x + 9} ${y - 26} ${x} ${y - 14} Q${x - 9} ${y - 26} ${x} ${y - 46}Z" fill="#fff4c4"/>`;
    }
    return svg(w, h, `<rect width="${w}" height="${h}" fill="url(#bg)"/>${diyas}`,
      `${bgGrad('bg', '#2a0610', '#4E0E17')}<radialGradient id="glow"><stop offset="0" stop-color="#F2B632" stop-opacity="0.5"/><stop offset="1" stop-color="#F2B632" stop-opacity="0"/></radialGradient>`);
  },
  // 3: kalash (portrait 600x800)
  'gallery-3': () => {
    const w = 600, h = 800;
    return svg(w, h,
      `<rect width="${w}" height="${h}" fill="url(#bg)"/>${mandala(300, 400, 300, GOLD, 0.25)}
       <path d="M200 330 Q300 130 400 330Z" fill="#2f6b2a"/><path d="M230 330 Q300 170 370 330Z" fill="#3d8a36"/>
       <ellipse cx="300" cy="205" rx="48" ry="62" fill="#C9792B"/><path d="M290 150 Q300 120 310 150Z" fill="#6b3d12"/>
       <rect x="232" y="318" width="136" height="26" rx="10" fill="${GOLD}"/>
       <path d="M222 344 Q150 470 215 590 L385 590 Q450 470 378 344Z" fill="${GOLD}"/>
       <path d="M250 380 Q300 420 350 380" fill="none" stroke="#8C6D12" stroke-width="6"/>
       <ellipse cx="300" cy="470" rx="40" ry="46" fill="#B3262F"/>
       <rect x="214" y="590" width="172" height="30" rx="10" fill="#8C6D12"/>`,
      bgGrad('bg', '#5A1220', MAROON_D));
  },
  // 4: palace at dusk (landscape 800x600)
  'gallery-4': () => {
    const w = 800, h = 600;
    return svg(w, h,
      `<rect width="${w}" height="${h}" fill="url(#bg)"/><circle cx="600" cy="170" r="70" fill="#FBEFD0" opacity="0.9"/>
       <path d="M0 600 L0 430 L120 430 L120 380 Q150 330 180 380 L180 430 L260 430 L260 330 Q400 150 540 330 L540 430 L620 430 L620 380 Q650 330 680 380 L680 430 L800 430 L800 600Z" fill="#2a0610"/>
       ${[300, 360, 420, 480].map((x) => `<path d="M${x - 14} 540 L${x - 14} 470 Q${x} 440 ${x + 14} 470 L${x + 14} 540Z" fill="#F2B632" opacity="0.85"/>`).join('')}
       <rect x="396" y="150" width="8" height="40" fill="#2a0610"/>`,
      bgGrad('bg', '#E8741C', '#6B0F1A'));
  },
  // 5: marigold flowers (portrait 600x800)
  'gallery-5': () => {
    const w = 600, h = 800;
    let f = '';
    for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) {
      f += marigold(50 + c * 100 + (r % 2) * 50, 50 + r * 95, 44 + ((r * 3 + c * 5) % 4) * 3);
    }
    return svg(w, h, `<rect width="${w}" height="${h}" fill="#3d5a1e"/>${f}`);
  },
  // 6: rings (square 800x800)
  'gallery-6': () => {
    const w = 800, h = 800;
    let sparkles = '';
    for (const [x, y, s] of [[170, 190, 22], [640, 160, 16], [690, 560, 26], [120, 600, 14], [400, 110, 12]]) {
      sparkles += `<path d="M${x} ${y - s} L${x + s * 0.25} ${y - s * 0.25} L${x + s} ${y} L${x + s * 0.25} ${y + s * 0.25} L${x} ${y + s} L${x - s * 0.25} ${y + s * 0.25} L${x - s} ${y} L${x - s * 0.25} ${y - s * 0.25}Z" fill="${CREAM}"/>`;
    }
    return svg(w, h,
      `<rect width="${w}" height="${h}" fill="url(#bg)"/>${mandala(400, 400, 360, GOLD, 0.25)}
       <circle cx="330" cy="420" r="130" fill="none" stroke="${GOLD}" stroke-width="30"/>
       <circle cx="470" cy="420" r="130" fill="none" stroke="#E7C65A" stroke-width="30"/>
       <path d="M400 258 L430 214 L400 190 L370 214Z" fill="#fff"/>${sparkles}`,
      bgGrad('bg', '#6B0F1A', MAROON_D));
  },
};

async function render(name, builder) {
  const markup = builder();
  const base = sharp(Buffer.from(markup));
  await base.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(join(OUT, `${name}.jpg`));
  await base.clone().resize({ width: 200 }).jpeg({ quality: 70, mozjpeg: true }).toFile(join(OUT, `${name}-thumb.jpg`));
  const kb = (statSync(join(OUT, `${name}.jpg`)).size / 1024).toFixed(0);
  console.log(`wrote ${name}.jpg (${kb} KB)`);
}

for (const [name, fn] of Object.entries({ ...portraits, ...gallery })) await render(name, fn);
