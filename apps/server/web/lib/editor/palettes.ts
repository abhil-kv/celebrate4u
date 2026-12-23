// Generic palette presets offered next to the template's own palette.

import type { EventType, Palette } from '@lets-celebrate/shared';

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

// ---------------------------------------------------------------------------
// Occasion palettes, grouped by event type. Each entry is
// [name, primary, secondary, accent, background, text]; `surface` and
// `mutedText` are derived from background/text so light and dark both work.
// ---------------------------------------------------------------------------

type Swatches = readonly [string, string, string, string, string, string];

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(from: string, to: string, t: number): string {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  return (
    '#' +
    a
      .map((v, i) =>
        Math.round(v + (b[i]! - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()
  );
}

function isDark(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
}

function makePalette([
  ,
  primary,
  secondary,
  accent,
  background,
  text,
]: Swatches): Palette {
  return {
    primary,
    secondary,
    accent,
    background,
    surface: mix(background, text, isDark(background) ? 0.1 : 0.06),
    text,
    mutedText: mix(text, background, 0.38),
  };
}

export interface PaletteCollectionItem {
  id: string;
  name: string;
  palette: Palette;
}

function items(eventType: EventType, rows: readonly Swatches[]): PaletteCollectionItem[] {
  return rows.map((row) => ({
    id: `${eventType}-${row[0]
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')}`,
    name: row[0],
    palette: makePalette(row),
  }));
}

/** Five extra palettes per event type; the editor shows only the open invitation's event. */
export const EVENT_PALETTES: Readonly<Record<EventType, PaletteCollectionItem[]>> = {
  wedding: items('wedding', [
    ['Temple Silk & Turmeric', '#8C2D19', '#C85A32', '#E2B743', '#FDF7EC', '#2B100A'],
    ['Peony & Pewter', '#B85D79', '#E2A8BA', '#6D7F8F', '#FAF7F8', '#24292E'],
    ['Botanical Courtyard', '#4A6B53', '#7E9E87', '#C7A667', '#F6F8F5', '#1B2920'],
    ['Velvet Bordeaux', '#5E192D', '#963B54', '#D6B26E', '#FBF6F7', '#240911'],
    ['Celadon & Gilt', '#689A8B', '#A6C9BE', '#C98A5B', '#F7FAF8', '#1D302A'],
    ['Mandap Brass', '#6E161B', '#A63A3F', '#D8AE43', '#FAF4E8', '#2B080A'],
    ['Ivory & Sage', '#5F735E', '#9BAE98', '#C9A46B', '#FAF9F4', '#232E22'],
    ['Midnight Gold', '#D4AF37', '#EAD07C', '#F5E6B8', '#141B30', '#F8F5EC'],
    ['Blush Atelier', '#B85C76', '#E3A2B3', '#CFA06B', '#FDF6F7', '#381722'],
    ['Dusty Blue & Sand', '#4B6B88', '#8FA9BF', '#C9A97E', '#F7F9FB', '#1D2C3A'],
  ]),
  engagement: items('engagement', [
    ['Rosewood & Pearl', '#7D3B46', '#B8727D', '#DFC8A6', '#FCF8F6', '#2B1418'],
    ['Sapphire Halo', '#274C77', '#6096BA', '#D8B872', '#F5F8FB', '#102136'],
    ['Apricot Quartz', '#D17A5C', '#EBB39E', '#5E8A9C', '#FFF9F6', '#331E17'],
    ['Fig & Brass', '#5A364C', '#946982', '#C9A452', '#FAF6F8', '#21121B'],
    ['Frost & Champagne', '#6B7A85', '#AAB7C0', '#D9BC7C', '#F9FAFB', '#1C242B'],
    ['Champagne Diamond', '#4B6B88', '#94AEC4', '#D9B675', '#F8FAFC', '#1E2C3A'],
    ['Rose Quartz & Slate', '#C26B7E', '#E5A9B6', '#7A8A9E', '#FAF8F9', '#2A232B'],
    ['Emerald Promise', '#1E5B46', '#528C77', '#D9B86C', '#F5F9F7', '#0E2920'],
    ['Plum Velvet', '#5E2C59', '#9B6C96', '#D4AE5F', '#FBF7FA', '#241023'],
    ['Alabaster & Pearl', '#7D746D', '#B5ADA6', '#C9A36B', '#FCFBF9', '#262320'],
  ]),
  birthday: items('birthday', [
    ['Berry Macaron', '#C94A7C', '#F29BB8', '#F6C667', '#FFF7FA', '#361322'],
    ['Retro Arcade', '#2563EB', '#EC4899', '#FACC15', '#121324', '#F8FAFC'],
    ['Pistachio Gelato', '#739E6B', '#B4D1AE', '#E07A8A', '#F8FBF6', '#20301D'],
    ['Golden Piñata', '#E07A22', '#F5B747', '#3B82A6', '#FFF9F0', '#2E1A09'],
    ['Velvet Confetti', '#A855F7', '#2DD4BF', '#FB7185', '#141221', '#F5F3FF'],
    ['Confetti Sorbet', '#E05A7A', '#F5A65B', '#4CC9B0', '#FFF9F5', '#2B192E'],
    ['Electric Violet', '#7C3AED', '#A78BFA', '#F472B6', '#12101C', '#F5F3FF'],
    ['Citrus Fiesta', '#F97316', '#FBBF24', '#0EA5E9', '#FFFBEB', '#2B180A'],
    ['Matcha & Berry', '#6B8E5E', '#A8C49C', '#D15B78', '#F9FBF7', '#1F2D1A'],
    ['Champagne Toast', '#D4A359', '#E9C98E', '#F6E6C5', '#18161A', '#F9F6F0'],
  ]),
  anniversary: items('anniversary', [
    ['Garnet & Cream', '#6E1F2A', '#A84B58', '#D9B06A', '#FCF7F4', '#290B10'],
    ['Platinum Dusk', '#5A657A', '#939EB3', '#C4A47C', '#F7F8FA', '#1C212B'],
    ['Amber Memory', '#A85C28', '#D6945E', '#E5C57B', '#FDF7F0', '#2E1809'],
    ['Mulberry & Linen', '#7A355C', '#B5789B', '#88A694', '#FAF7F8', '#29111E'],
    ['Obsidian & Rose-Gold', '#C97E72', '#E3ABA2', '#EBD2C8', '#171314', '#F9F2F0'],
    ['Velvet Rose & Gilt', '#8C2D4B', '#C97A92', '#D4A34A', '#FDF6F7', '#30101A'],
    ['Silver Jubilee', '#5E6C7A', '#9AA6B2', '#C5CFD8', '#F7F9FB', '#1C242B'],
    ['Ruby Keepsake', '#7F1D1D', '#B91C1C', '#D9A648', '#FDF6F4', '#2E0B0B'],
    ['Golden Milestone', '#B8860B', '#DFB85A', '#F2E0B3', '#1A1614', '#FAF6EE'],
    ['Lavender Dusk', '#6B5B8E', '#A699C2', '#D8B48A', '#F9F7FC', '#261F38'],
  ]),
  'bride-to-be': items('bride-to-be', [
    ['Peony Sorbet', '#D46A8A', '#F2AEC2', '#E5C17A', '#FFF7F9', '#381722'],
    ['Lavender Mist', '#8C72B5', '#C4B3DE', '#D9B382', '#FAF8FD', '#281F38'],
    ['Coral Prosecco', '#D96B52', '#F2A896', '#6BA3A8', '#FFF8F6', '#361913'],
    ['Ivory Lace', '#8A7968', '#C2B3A3', '#D4AF6A', '#FCFBF8', '#2B241E'],
    ['Mauve Satin', '#7D4460', '#B57A96', '#DFC08B', '#FBF6F8', '#29141E'],
    ['Blush Atelier', '#C96A8B', '#E8A8BE', '#DFB57A', '#FFF7F9', '#3B1D2A'],
    ['Champagne Spritz', '#D97C5E', '#F2B49B', '#E5C36E', '#FFF9F5', '#381E15'],
    ['Lilac Soirée', '#8E6CA8', '#C3AED6', '#E6C27A', '#FAF7FD', '#2B1D36'],
    ['Berry & Silk', '#9E2A55', '#D9799B', '#E5B66E', '#FDF6F8', '#330D1B'],
    ['Coastal Bridal', '#3B82A0', '#86BDD1', '#E8C48B', '#F6FBFD', '#142F3B'],
  ]),
  'groom-to-be': items('groom-to-be', [
    ['Bourbon & Ash', '#9E5326', '#C98457', '#D8B37A', '#F7F4F0', '#26160C'],
    ['Steel & Copper', '#3B4D5E', '#738799', '#C46D3B', '#F5F7F9', '#131B22'],
    ['Pine & Leather', '#2A4738', '#5B7A69', '#A65A38', '#F5F7F5', '#111E17'],
    ['Charcoal & Silver', '#333A45', '#6B7482', '#B8C2CC', '#F6F7F9', '#0F1217'],
    ['Indigo Malt', '#D49B4B', '#6E8CB8', '#E5C38A', '#121824', '#F4F6FA'],
    ['Whiskey & Slate', '#364958', '#6B8299', '#C9822B', '#F5F3EF', '#151D24'],
    ['Espresso & Amber', '#B87333', '#D9A26B', '#E8C89E', '#1A1412', '#F7F1EB'],
    ['Forest Club', '#234232', '#4A705C', '#C9A455', '#F4F7F5', '#101F17'],
    ['Obsidian Tuxedo', '#C8A96A', '#8E929B', '#E6D5B3', '#111216', '#F4F5F7'],
    ['Denim & Rust', '#2B4C7E', '#5E81B0', '#C25934', '#F5F7FA', '#132238'],
  ]),
  'baby-shower': items('baby-shower', [
    ['Sunbeam & Oat', '#D4A24C', '#EBC783', '#8FB39C', '#FCF9F2', '#332712'],
    ['Sky & Daisy', '#6B9EC4', '#AECDE3', '#E8C55A', '#F8FBFE', '#1E3242'],
    ['Rosewater & Cloud', '#C97D8E', '#EABAC4', '#D8C39E', '#FFF8F9', '#361E24'],
    ['Meadow Fern', '#5E876B', '#9DC0A7', '#DEC078', '#F6FAF7', '#1C2E22'],
    ['Cocoa & Vanilla', '#8C6249', '#C49E87', '#E3CCA9', '#FBF8F4', '#2E1E15'],
    ['Cloud & Buttercream', '#78A6C8', '#B8D4E8', '#E9C97B', '#FCFBF7', '#243746'],
    ['Peach Blossom', '#E08C79', '#F5C2B5', '#9BB89F', '#FFF9F7', '#3D231D'],
    ['Mint & Honey', '#6EB5A2', '#B0DED1', '#E8BF6B', '#F7FCF9', '#1D3B33'],
    ['Soft Sage & Linen', '#7A917D', '#B8C7B9', '#D6A987', '#FAF8F4', '#263027'],
    ['Teddy & Cream', '#A67C5B', '#D4B499', '#E8D0A9', '#FBF8F3', '#362519'],
  ]),
  'gender-reveal': items('gender-reveal', [
    ['Pastel Triplet', '#E07A9F', '#6BA4D6', '#E5BE5C', '#FAF9FC', '#262433'],
    ['Berry & Breeze', '#B84A77', '#4A90B8', '#F0C674', '#FAF7FA', '#241726'],
    ['Sunset & Tide', '#D97954', '#5296A5', '#E8C478', '#FAF8F5', '#22292E'],
    ['Velvet Mystery', '#E879F9', '#60A5FA', '#FACC15', '#141326', '#F8FAFC'],
    ['Sand & Slate', '#64748B', '#A68A64', '#CBD5E1', '#F8F7F4', '#1E242B'],
    ['Prism Dusk', '#7C6FD6', '#E38BB0', '#69B8D6', '#FAF8FF', '#25213D'],
    ['Cotton Candy', '#E87EA1', '#69B3E7', '#F4D06F', '#FFFBFD', '#2A2033'],
    ['Sage & Rose', '#D17D8E', '#7BA393', '#DFB775', '#FAF8F6', '#282C2A'],
    ['Midnight Spark', '#F472B6', '#38BDF8', '#FBBF24', '#141526', '#F8FAFC'],
    ['Terracotta & Sky', '#C97A5C', '#7CA3BE', '#E5C17B', '#FAF8F5', '#2B2320'],
  ]),
  'naming-ceremony': items('naming-ceremony', [
    ['Kumkum & Brass', '#9E2A2B', '#D46A6A', '#DFB246', '#FDF6EE', '#2E0B0C'],
    ['Camphor & Jade', '#3B7A6B', '#7BB0A3', '#D6B46C', '#F6FAF8', '#142B26'],
    ['Haldi & Ivory', '#D99B26', '#F0C465', '#B85A3A', '#FFFBF2', '#332208'],
    ['Peacock Plume', '#1F5E73', '#4D94A8', '#D4AF37', '#F4F9FA', '#0E242E'],
    ['Chandan & Rose', '#B56576', '#E0A8B4', '#C99E5C', '#FCF7F6', '#30181E'],
    ['Lotus & Sandalwood', '#C86D51', '#E8A98C', '#D9B15F', '#FFF8F1', '#3A2018'],
    ['Marigold & Cream', '#D9822B', '#F2B96E', '#A64B2A', '#FFFBF2', '#38200B'],
    ['Tulsi & Gilt', '#4F7358', '#8FAF96', '#CFA44A', '#F6F9F5', '#1A2B1E'],
    ['Kasavu Gold', '#C9A03D', '#E5C97E', '#8C5E2A', '#FCF9F0', '#2B200B'],
    ['Saffron & Indigo', '#3B4D7A', '#7989B0', '#E09F3E', '#F8F7FA', '#171F33'],
  ]),
  housewarming: items('housewarming', [
    ['Cedar & Stone', '#7D5A44', '#B59179', '#C9A46B', '#F7F5F1', '#261C15'],
    ['Sunlit Veranda', '#4F7D68', '#8FB8A5', '#D98A4E', '#F9FAF7', '#1B2E26'],
    ['Terracotta & Lime', '#C46243', '#8EA876', '#E5C37A', '#FAF7F2', '#2E1912'],
    ['Nordic Hearth', '#5C6670', '#9AA3AD', '#C98B5B', '#F6F5F3', '#1B2026'],
    ['Clay & Indigo', '#364F73', '#6E88AD', '#C97A52', '#F7F8FA', '#142030'],
    ['Olive Threshold', '#5D7348', '#9BB084', '#C88A55', '#F8F5EE', '#242E1B'],
    ['Saffron & Clay', '#D97724', '#F2B463', '#8C3B2B', '#FFF9F0', '#381B12'],
    ['Architectural Slate', '#4A5568', '#9AA5B4', '#B88E5A', '#F6F5F2', '#1A202C'],
    ['Pistachio & Espresso', '#7B9669', '#BFD0B1', '#C89D66', '#FAF8F3', '#2E211B'],
    ['Terracotta Courtyard', '#B85A3A', '#DF9578', '#D4AF6A', '#FBF6F1', '#361910'],
  ]),
  'religious-ceremony': items('religious-ceremony', [
    ['Brass & Sandal', '#B8862D', '#DFB565', '#7A3E26', '#FCF8F0', '#2B1D09'],
    ['Sacred Crimson', '#8C1D24', '#C44D54', '#E0B84B', '#FDF6F4', '#2B080B'],
    ['Morning Temple', '#4E6E58', '#8BA894', '#D9822B', '#F8FAF6', '#1A291F'],
    ['Incense & Ash', '#5E5863', '#9A93A1', '#C9A66B', '#F8F7F9', '#211E24'],
    ['Lotus Dawn', '#C45B76', '#E69EB0', '#E2B95B', '#FFF8F9', '#36141E'],
    ['Diya & Vermilion', '#B8431B', '#E07A47', '#E5B53B', '#FFF8EE', '#331208'],
    ['Sandalwood & Saffron', '#C7771E', '#E6AF65', '#8F3D24', '#FDF8F0', '#301C07'],
    ['Temple Maroon', '#7A1C1C', '#B04842', '#D9AE43', '#FAF4E8', '#290909'],
    ['Peaceful Ivory', '#6E7F91', '#AAB8C7', '#C9A76A', '#F9FAFC', '#1F2833'],
    ['Sacred Lotus', '#B04A6E', '#DE94AE', '#D9A74A', '#FDF7F9', '#33141F'],
  ]),
  graduation: items('graduation', [
    ["Dean's Slate", '#2B3A4A', '#5E7287', '#C9A24A', '#F6F8FA', '#111820'],
    ['Maroon & Parchment', '#6E232B', '#A64D57', '#D4B475', '#FAF6EE', '#260B0E'],
    ['Cobalt Honor', '#1D4ED8', '#60A5FA', '#E2E8F0', '#F8FAFC', '#0F172A'],
    ['Forest Commencement', '#244E3D', '#568270', '#D9B45A', '#F4F8F6', '#0F241B'],
    ['Midnight Convocation', '#E2C068', '#94A3B8', '#F8FAFC', '#111622', '#F1F5F9'],
    ['Honor Roll', '#1F3A60', '#52739E', '#D4AF37', '#F6F8FB', '#101D30'],
    ['Crimson Scholar', '#7C1D25', '#B04B54', '#D4A94A', '#FAF6F5', '#2B0A0D'],
    ['Emerald Laureate', '#1B4D3E', '#4A806E', '#C9A24A', '#F4F8F6', '#0C241D'],
    ['Cap & Tassel', '#D4AF37', '#EAD07C', '#94A3B8', '#111827', '#F9FAFB'],
    ['Modern Alumni', '#2563EB', '#60A5FA', '#F59E0B', '#F8FAFC', '#0F172A'],
  ]),
  retirement: items('retirement', [
    ['Warm Harbor', '#3F6A7A', '#7FA3B0', '#D4A359', '#F6F9FA', '#15262E'],
    ['Teak & Cream', '#7A5230', '#B3855D', '#DFC394', '#FAF6F0', '#291A0E'],
    ['Sage Chapter', '#557362', '#8FABA0', '#C99E67', '#F6F9F7', '#1B2B22'],
    ['Burgundy Encore', '#6E2639', '#A6566B', '#C9A45B', '#FAF6F7', '#260C13'],
    ['Dusk Gold', '#D9A441', '#E8C37A', '#94A3B8', '#16141A', '#F7F5FA'],
    ['Golden Horizon', '#B5654D', '#D99B78', '#C9A25B', '#FAF6F1', '#2E221D'],
    ['Evergreen Legacy', '#2E5947', '#6B9482', '#C9A055', '#F5F8F6', '#14261E'],
    ['Navy & Brass', '#243B53', '#627D98', '#D4A359', '#F7F9FB', '#102A43'],
    ['Autumn Ochre', '#A66D2E', '#D9A96C', '#6E4B3A', '#FBF7F2', '#2E1E0D'],
    ['Twilight Tribute', '#C9A46B', '#8C9BAE', '#E8D4AE', '#141A24', '#F5F7FA'],
  ]),
  'corporate-event': items('corporate-event', [
    ['Nordic Cyan', '#0E7490', '#67E8F9', '#475569', '#F8FAFC', '#0F172A'],
    ['Slate & Bronze', '#334155', '#64748B', '#B47B44', '#F8FAFC', '#0F172A'],
    ['Royal Navy & Ice', '#1E3A8A', '#93C5FD', '#CBD5E1', '#F8FAFC', '#0F172A'],
    ['Obsidian Signal', '#38BDF8', '#818CF8', '#E2E8F0', '#0B1120', '#F1F5F9'],
    ['Sandstone Summit', '#6B5E53', '#A3968A', '#2563EB', '#FAF9F7', '#1C1917'],
    ['Executive Cobalt', '#1D4ED8', '#64748B', '#38BDF8', '#F8FAFC', '#0F172A'],
    ['Carbon & Teal', '#14B8A6', '#5EEAD4', '#94A3B8', '#0F172A', '#F1F5F9'],
    ['Graphite & Amber', '#334155', '#64748B', '#D97706', '#F8FAFC', '#0F172A'],
    ['Summit Indigo', '#4338CA', '#818CF8', '#22D3EE', '#F8F9FC', '#1E1B4B'],
    ['Boardroom Ivory', '#1F2937', '#6B7280', '#B48A4A', '#FAF9F6', '#111827'],
  ]),
  'party-get-together': items('party-get-together', [
    ['Electric Coral', '#E14B64', '#F58E5B', '#FACC15', '#FFF7F5', '#2B1218'],
    ['Cyber Mint', '#10B981', '#EC4899', '#FBBF24', '#101518', '#F2FBF7'],
    ['Sangria Lounge', '#8C2D4B', '#D97757', '#4CC9B0', '#1B1016', '#FDF6F8'],
    ['Citrus Club', '#EAB308', '#06B6D4', '#D946EF', '#F8FAFC', '#141622'],
    ['Terracotta Social', '#C85A32', '#E89978', '#3B6E8C', '#FAF5F0', '#26150E'],
    ['Midnight Neon', '#8B5CF6', '#EC4899', '#F59E0B', '#13111C', '#F8F7FC'],
    ['Sunset Rooftop', '#E15B47', '#F59E0B', '#8B5CF6', '#FFF8F3', '#2B1410'],
    ['Tropical Punch', '#0D9488', '#F43F5E', '#FBBF24', '#F5FCFA', '#0F2926'],
    ['Velvet Disco', '#D946EF', '#818CF8', '#FCD34D', '#14111D', '#FAF5FF'],
    ['Garden Brunch', '#4D7C5F', '#94BA9E', '#E68A5C', '#F9FBF7', '#1E2E24'],
  ]),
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
