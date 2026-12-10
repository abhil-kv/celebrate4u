// Generated from readmeFiles/unique.md section 3. Class H: every template differs; S: shared by at most 2;
// B: shared by at most `cap`.

export type PartClass = 'H' | 'S' | 'B';
export interface PartRule {
  cls: PartClass;
  cap?: number;
  title: string;
}

export const PART_RULES: Readonly<Record<string, PartRule>> = {
  intro: { cls: 'H', title: 'Intro / opening' },
  skeleton: { cls: 'H', title: 'Page skeleton' },
  hero: { cls: 'H', title: 'Hero composition' },
  nav: { cls: 'H', title: 'Navigation' },
  transition: { cls: 'H', title: 'Section transition' },
  heading_font: { cls: 'H', title: 'Heading typeface' },
  palette: { cls: 'H', title: 'Palette signature' },
  background: { cls: 'H', title: 'Background and texture' },
  shape: { cls: 'H', title: 'Shape language (photo mask and panels)' },
  icons: { cls: 'H', title: 'Icon style' },
  dividers: { cls: 'H', title: 'Dividers' },
  buttons: { cls: 'H', title: 'Buttons' },
  cards: { cls: 'H', title: 'Cards and containers' },
  name_reveal: { cls: 'H', title: 'Names reveal' },
  cursor: { cls: 'H', title: 'Cursor and hover (desktop pointer only)' },
  welcome: { cls: 'S', title: 'Welcome message block' },
  couple: { cls: 'S', title: 'Couple section' },
  events: { cls: 'H', title: 'Events / schedule' },
  countdown: { cls: 'H', title: 'Countdown' },
  venue: { cls: 'H', title: 'Venue and map' },
  gallery: { cls: 'H', title: 'Gallery' },
  family: { cls: 'S', title: 'Family and wedding party' },
  info_cards: { cls: 'S', title: 'Info cards (dress, food, travel)' },
  rsvp: { cls: 'H', title: 'RSVP pattern' },
  fields: { cls: 'H', title: 'Form field style' },
  success: { cls: 'H', title: 'RSVP success state' },
  footer: { cls: 'H', title: 'Footer / closing' },
  copy_voice: { cls: 'H', title: 'Copy voice (sample lines, editable)' },
  share_card: { cls: 'H', title: 'Share card (link preview and save-the-date)' },
  utility: { cls: 'S', title: 'Utility screens (expired link, 404, loading)' },
  label_style: { cls: 'S', title: 'Label and small-text style' },
  body_font: { cls: 'S', title: 'Body typeface' },
  radius: { cls: 'S', title: 'Corner radius' },
  shadow: { cls: 'S', title: 'Shadow style' },
  lightness: { cls: 'B', cap: 4, title: 'Lightness (balanced)' },
  motion_tier: { cls: 'B', cap: 5, title: 'Motion tier (balanced)' },
  depth_scroll: { cls: 'B', cap: 6, title: '3D depth and scroll use (balanced)' },
  density: { cls: 'B', cap: 4, title: 'Layout density (balanced)' },
  easing: { cls: 'B', cap: 4, title: 'Motion easing and duration (balanced)' },
  stroke: { cls: 'B', cap: 4, title: 'Line weight (balanced)' },
};
