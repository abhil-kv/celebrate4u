import { EXTRA_FONT_FAMILIES } from '@lets-celebrate/shared';

// Curated Google Fonts: which weights each family really ships, and a lazy loader.
// Requesting a weight a family does not have makes Google Fonts reject the whole stylesheet,
// so every request is clamped to a weight from this table.

const W_100_900 = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
const W_400_700 = [400, 500, 600, 700] as const;

export const FONT_CATALOG: Readonly<Record<string, readonly number[]>> = {
  'Abril Fatface': [400],
  Allura: [400],
  'Amatic SC': [400, 700],
  'Baloo 2': [400, 500, 600, 700, 800],
  'Bebas Neue': [400],
  'Bodoni Moda': [400, 500, 600, 700, 800, 900],
  Caveat: [400, 500, 600, 700],
  Cinzel: [400, 500, 600, 700, 800, 900],
  'Cinzel Decorative': [400, 700, 900],
  'Cormorant Garamond': [300, 400, 500, 600, 700],
  'DM Sans': [100, 200, 300, 400, 500, 600, 700, 800, 900],
  'DM Serif Display': [400],
  'Dancing Script': [400, 500, 600, 700],
  'EB Garamond': [400, 500, 600, 700, 800],
  Fraunces: W_100_900,
  'Great Vibes': [400],
  'Homemade Apple': [400],
  'IBM Plex Mono': [100, 200, 300, 400, 500, 600, 700],
  'Instrument Serif': [400],
  Inter: W_100_900,
  'Josefin Sans': [100, 200, 300, 400, 500, 600, 700],
  Jost: W_100_900,
  Kalam: [300, 400, 700],
  Lato: [100, 300, 400, 700, 900],
  'Libre Baskerville': [400, 700],
  'Libre Caslon Display': [400],
  Lora: W_400_700,
  Marcellus: [400],
  Montserrat: W_100_900,
  'Noto Sans': W_100_900,
  'Noto Sans Devanagari': W_100_900,
  'Noto Serif': W_100_900,
  'Noto Serif Devanagari': W_100_900,
  Nunito: [200, 300, 400, 500, 600, 700, 800, 900],
  Orbitron: [400, 500, 600, 700, 800, 900],
  Oswald: [200, 300, 400, 500, 600, 700],
  Pacifico: [400],
  Parisienne: [400],
  'Patrick Hand': [400],
  'Pinyon Script': [400],
  'Playfair Display': [400, 500, 600, 700, 800, 900],
  Poppins: W_100_900,
  Quicksand: [300, 400, 500, 600, 700],
  Righteous: [400],
  Rubik: [300, 400, 500, 600, 700, 800, 900],
  Sacramento: [400],
  Satisfy: [400],
  Sora: [100, 200, 300, 400, 500, 600, 700, 800],
  'Source Serif 4': [200, 300, 400, 500, 600, 700, 800, 900],
  'Space Grotesk': [300, 400, 500, 600, 700],
  'Space Mono': [400, 700],
  Syne: [400, 500, 600, 700, 800],
  'Tiro Devanagari Hindi': [400],
  'Yatra One': [400],
  Yellowtail: [400],
  // Shared editor fonts (see EXTRA_FONT_FAMILIES). Only weights the family really ships.
  'Albert Sans': W_100_900,
  Alegreya: [400, 500, 600, 700, 800, 900],
  'Alex Brush': [400],
  Anton: [400],
  Archivo: W_100_900,
  Barlow: W_100_900,
  Birthstone: [400],
  Bitter: W_100_900,
  'Bricolage Grotesque': [200, 300, 400, 500, 600, 700, 800],
  Cabin: W_400_700,
  Cardo: [400, 700],
  Comfortaa: [300, 400, 500, 600, 700],
  Cookie: [400],
  Cormorant: [300, 400, 500, 600, 700],
  Courgette: [400],
  'Crimson Text': [400, 600, 700],
  'DM Mono': [300, 400, 500],
  Figtree: [300, 400, 500, 600, 700, 800, 900],
  Fredoka: [300, 400, 500, 600, 700],
  'Gilda Display': [400],
  Gloock: [400],
  'Indie Flower': [400],
  Italianno: [400],
  Italiana: [400],
  'JetBrains Mono': [100, 200, 300, 400, 500, 600, 700, 800],
  'Josefin Slab': [100, 200, 300, 400, 500, 600, 700],
  Karla: [200, 300, 400, 500, 600, 700, 800],
  'Kaushan Script': [400],
  Lexend: W_100_900,
  'Libre Bodoni': W_400_700,
  'Libre Caslon Text': [400, 700],
  'Lilita One': [400],
  'Lobster Two': [400, 700],
  Manrope: [200, 300, 400, 500, 600, 700, 800],
  Merriweather: [300, 400, 700, 900],
  Mulish: W_100_900.slice(1),
  'Old Standard TT': [400, 700],
  Outfit: W_100_900,
  Playball: [400],
  'Playfair Display SC': [400, 700, 900],
  'Plus Jakarta Sans': [200, 300, 400, 500, 600, 700, 800],
  'Poiret One': [400],
  Prata: [400],
  Raleway: W_100_900,
  'Red Hat Display': [300, 400, 500, 600, 700, 800, 900],
  Roboto: W_100_900,
  'Roboto Mono': [100, 200, 300, 400, 500, 600, 700],
  Rufina: [400, 700],
  'Shadows Into Light': [400],
  Shrikhand: [400],
  Spectral: [200, 300, 400, 500, 600, 700, 800],
  Tangerine: [400, 700],
  Unbounded: [200, 300, 400, 500, 600, 700, 800, 900],
  Urbanist: W_100_900,
  Vollkorn: [400, 500, 600, 700, 800, 900],
  WindSong: [400, 500],
  'Work Sans': W_100_900,
  'Zilla Slab': [300, 400, 500, 600, 700],
};

/** Template fonts first, then the shared editor fonts the template does not already list. */
export function editorFontFamilies(allowed: readonly string[]): string[] {
  return [...allowed, ...EXTRA_FONT_FAMILIES.filter((f) => !allowed.includes(f))];
}

/** Family names offered in the theme panel, alphabetical. */
export const THEME_FONT_FAMILIES: readonly string[] = Object.keys(FONT_CATALOG).sort();

/** Weights to offer for a family; unknown families get the full range. */
export function fontWeights(family: string | undefined): readonly number[] {
  return (family && FONT_CATALOG[family]) || W_100_900;
}

/** Closest weight the family actually has. */
export function nearestWeight(family: string | undefined, weight: number): number {
  return fontWeights(family).reduce((best, w) =>
    Math.abs(w - weight) < Math.abs(best - weight) ? w : best,
  );
}

/** Families already requested in this page session (avoids duplicate <link> tags). */
const requested = new Set<string>();

/**
 * Loads the regular weight of many families for the font picker previews, 20 families per
 * stylesheet request. Families already requested are skipped.
 */
export function loadFontPreviews(families: readonly string[]): void {
  if (typeof document === 'undefined') return;
  // Only catalogued families are batched: one unknown family would make Google reject the lot.
  const batch: string[] = [];
  for (const f of families) {
    if (!FONT_CATALOG[f]) loadGoogleFont(f, 400);
    else if (!requested.has(`${f}:${nearestWeight(f, 400)}`)) {
      requested.add(`${f}:${nearestWeight(f, 400)}`);
      batch.push(f);
    }
  }
  batch.sort();
  for (let i = 0; i < batch.length; i += 20) {
    const params = batch
      .slice(i, i + 20)
      .map((f) => `family=${encodeURIComponent(f)}:wght@${nearestWeight(f, 400)}`)
      .join('&');
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${params}&display=swap`;
    document.head.appendChild(link);
  }
}

/** Lazily adds a Google Fonts stylesheet for `family` at (the nearest available) `weight`. */
export function loadGoogleFont(family: string, weight: number = 400): void {
  if (typeof document === 'undefined') return;
  const w = nearestWeight(family, weight);
  const key = `${family}:${w}`;
  if (requested.has(key)) return;
  requested.add(key);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${w}&display=swap`;
  document.head.appendChild(link);
}
