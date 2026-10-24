// Hex colour helpers shared by the editor commands and the colour controls.

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function isHexColor(value: string): boolean {
  return HEX_RE.test(value);
}

/** Lower-cases and expands shorthand (#abc -> #aabbcc) so equal colours compare equal. */
export function normHex(value: string): string {
  const v = value.trim().toLowerCase();
  if (/^#[0-9a-f]{3,4}$/.test(v)) {
    return `#${[...v.slice(1)].map((c) => c + c).join('')}`;
  }
  return v;
}

/** `#rrggbb` for <input type="color"> (which cannot show alpha). */
export function toColorInput(value: string): string {
  const v = normHex(value);
  return /^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/.test(v) ? v.slice(0, 7) : '#000000';
}
