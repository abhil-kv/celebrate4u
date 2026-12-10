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
};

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
