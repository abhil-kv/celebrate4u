import type { InvitationMetadata, Palette } from '@lets-celebrate/shared';
import { normHex } from '@/lib/editor/color';
import { PALETTE_KEYS } from '@/lib/editor/palettes';

const HEX_IN_TEXT = /#[0-9a-fA-F]{3,8}\b/g;

/** Calculates relative luminance of a hex color (0 = black, 1 = white). */
export function getLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  let r = 0;
  let g = 0;
  let b = 0;
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (clean.length >= 6) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  } else {
    return 0.5;
  }
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return 0.5;

  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/** Determines if a palette is predominantly dark based on background luminance. */
export function isPaletteDark(palette: Palette): boolean {
  return getLuminance(palette.background) < 0.35;
}

/** Inverts/contrasts a palette to an elegant light counterpart, or light to dark. */
export function getOppositeThemePalette(
  palette: Palette,
  targetMode: 'light' | 'dark',
): Palette {
  if (targetMode === 'light') {
    return {
      primary: palette.primary,
      secondary: palette.secondary,
      accent: palette.accent,
      background: '#FAF7F2',
      surface: '#EFE9DE',
      text: '#2D2622',
      mutedText: '#7A6F65',
    };
  }
  return {
    primary: palette.primary,
    secondary: palette.secondary,
    accent: palette.accent,
    background: '#121110',
    surface: '#22201E',
    text: '#F5EFE6',
    mutedText: '#B5ADA1',
  };
}

/**
 * Remaps hardcoded template colors across section backgrounds, gradients, and element styles.
 */
export function remapMetadataColors(
  metadata: InvitationMetadata,
  oldPalette: Palette,
  newPalette: Palette,
): InvitationMetadata {
  const colors = new Map<string, string>();
  for (const key of PALETTE_KEYS) {
    if (!oldPalette[key] || !newPalette[key]) continue;
    const from = normHex(oldPalette[key]);
    const to = newPalette[key];
    if (from !== normHex(to) && !colors.has(from)) {
      colors.set(from, to);
    }
  }

  if (colors.size === 0) return metadata;

  const color = (value: string) => colors.get(normHex(value));

  const sections = metadata.sections.map((section) => {
    let sectionChanged = false;

    let background = section.background;
    if (background.type === 'color') {
      const next = color(background.value);
      if (next) {
        background = { ...background, value: next };
        sectionChanged = true;
      }
    } else if (background.type === 'gradient') {
      const value = background.value.replace(HEX_IN_TEXT, (hit) => color(hit) ?? hit);
      if (value !== background.value) {
        background = { ...background, value };
        sectionChanged = true;
      }
    }

    const elements = section.elements.map((el) => {
      if (!el.style || !el.style.color) return el;
      const nextColor = color(el.style.color);
      if (!nextColor) return el;
      sectionChanged = true;
      return {
        ...el,
        style: {
          ...el.style,
          color: nextColor,
        },
      };
    });

    return sectionChanged ? { ...section, background, elements } : section;
  });

  return {
    ...metadata,
    theme: {
      ...metadata.theme,
      palette: newPalette,
    },
    sections,
  };
}

/**
 * Adapts invitation metadata for the visitor's selected theme ('light' or 'dark').
 */
export function adaptMetadataForTheme(
  metadata: InvitationMetadata,
  targetTheme: 'light' | 'dark',
): InvitationMetadata {
  const currentPalette = metadata.theme.palette;
  const isCurrentDark = isPaletteDark(currentPalette);
  const targetIsDark = targetTheme === 'dark';

  if (isCurrentDark === targetIsDark) {
    return metadata;
  }

  const oppositePalette = getOppositeThemePalette(currentPalette, targetTheme);
  return remapMetadataColors(metadata, currentPalette, oppositePalette);
}
