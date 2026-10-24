// Generic palette presets offered next to the template's own palette.

import type { Palette } from '@lets-celebrate/shared';

export const PALETTE_PRESET_IDS = [
  'ivorySage',
  'midnightGold',
  'blushRose',
  'oceanBreeze',
  'forestNight',
] as const;
export type PalettePresetId = (typeof PALETTE_PRESET_IDS)[number];

export const PALETTE_PRESETS: Readonly<Record<PalettePresetId, Palette>> = {
  ivorySage: {
    primary: '#5F7A61',
    secondary: '#A3B899',
    accent: '#C9A66B',
    background: '#FAF7F0',
    surface: '#F0ECE0',
    text: '#2F3A30',
    mutedText: '#6B7468',
  },
  midnightGold: {
    primary: '#C9A227',
    secondary: '#E3C567',
    accent: '#F4E2B8',
    background: '#0F1B3D',
    surface: '#182654',
    text: '#F5EFD9',
    mutedText: '#B9B49A',
  },
  blushRose: {
    primary: '#C2587A',
    secondary: '#E8A5B8',
    accent: '#D4A373',
    background: '#FFF5F6',
    surface: '#FCE4EA',
    text: '#4A2530',
    mutedText: '#8C5F6B',
  },
  oceanBreeze: {
    primary: '#0E7C86',
    secondary: '#5BC0BE',
    accent: '#F2B880',
    background: '#F2FAFB',
    surface: '#DCEFF1',
    text: '#12343B',
    mutedText: '#4F7077',
  },
  forestNight: {
    primary: '#7FB069',
    secondary: '#B7D7A8',
    accent: '#E6C27A',
    background: '#14231A',
    surface: '#1E3326',
    text: '#EAF3E4',
    mutedText: '#A3B8A0',
  },
};

export const PALETTE_KEYS = [
  'primary',
  'secondary',
  'accent',
  'background',
  'surface',
  'text',
  'mutedText',
] as const satisfies readonly (keyof Palette)[];
