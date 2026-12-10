/**
 * Shared motion types (wedding-3d-animation.md §6).
 *
 * Effects are data: every template declares an `EffectConfig[]` in `motionPresets.ts` and the
 * shared engine and scene parts read it. Levels follow §3: `full` = everything, `low` = fades
 * and one-time draw-ins only, `off` = fully static.
 */

export type MotionLevel = 'off' | 'low' | 'full';

export interface EffectConfig {
  /** e.g. "stage", "depth", "motes". */
  id: string;
  /** Levels where this effect runs. */
  levels: MotionLevel[];
  params?: Record<string, number | string | boolean>;
  /** Element slots that must never receive this effect. Entries ending in "." or "*" are prefixes. */
  forbiddenOn?: string[];
}

/** Sacred content rules for one template (§3). */
export interface SacredRules {
  /** Slots that stay flat. Entries ending in "." or "*" match as prefixes. */
  slots: string[];
  /** Section ids where every depth effect is off (verses, vows, Anand Karaj, Gurdwara info). */
  sections?: string[];
  /** Sections with zero animation, not even a fade (e.g. the Shabad block in wedding-10). */
  still?: string[];
}

/** Resolved view of a preset for the current motion level. */
export interface Fx {
  level: MotionLevel;
  /** True when the effect is configured and allowed at the current level. */
  on: (id: string) => boolean;
  /** False when `slot` is listed in the effect's `forbiddenOn`. */
  allows: (id: string, slot: string | undefined) => boolean;
  num: (id: string, key: string, fallback: number) => number;
  str: (id: string, key: string, fallback: string) => string;
  bool: (id: string, key: string, fallback: boolean) => boolean;
}

/** A group of elements that move together as one card, plus an optional backing panel. */
export interface CardDef {
  key: string;
  /** Element ids that belong to the card. */
  ids: string[];
  /** Backing panel drawn behind the members (shown at every level as the static fallback). */
  panel?: 'glass' | 'paper' | 'patch' | 'plain' | 'none';
  /**
   * `tilt`  follows the pointer
   * `peel`  recedes as it moves away from screen centre (stacked cards)
   * `flow`  cover-flow item (rotates away from the focus along x)
   * `wheel` cylinder item (rotates away from the focus along y)
   * `none`  static
   */
  mode?: 'tilt' | 'peel' | 'flow' | 'wheel' | 'none';
  /** Max tilt in degrees (`tilt` mode). */
  max?: number;
  /** Panel padding in % of the section box [x, y]. */
  pad?: [number, number];
  /** Light glass for pale templates. */
  light?: boolean;
  /** Playful beat pulse on the panel (100 bpm). Full only. */
  pulse?: boolean;
}
