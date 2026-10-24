'use client';

// Theme tab: palette presets, custom colours, theme fonts, text scale, radius, pattern.

import type { Palette } from '@lets-celebrate/shared';
import { BACKGROUND_PATTERNS } from '@lets-celebrate/shared';
import {
  applyPalette,
  patchTheme,
  setPaletteColor,
  setThemeFont,
  type FontRole,
} from '@/lib/editor/commands';
import { normHex } from '@/lib/editor/color';
import { PALETTE_KEYS, PALETTE_PRESETS, PALETTE_PRESET_IDS } from '@/lib/editor/palettes';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';
import { ColorField, Group, NumberField, SelectField } from './controls';

function samePalette(a: Palette, b: Palette): boolean {
  return PALETTE_KEYS.every((k) => normHex(a[k]) === normHex(b[k]));
}

export function ThemePanel() {
  const { s } = useEditorStrings();
  const theme = useEditor((st) => st.metadata.theme);
  const defaults = useEditor((st) => st.defaults);
  const manifest = useEditor((st) => st.manifest);
  const dispatch = useEditor((st) => st.dispatch);

  const presets: { id: string; name: string; palette: Palette }[] = [
    { id: 'template', name: s.paletteTemplate, palette: defaults.theme.palette },
    ...PALETTE_PRESET_IDS.map((id) => ({
      id,
      name: s.paletteNames[id] ?? id,
      palette: PALETTE_PRESETS[id],
    })),
  ];

  const swatches = Object.values(theme.palette);
  const pattern = theme.backgroundPattern ?? { type: 'none' as const, opacity: 0.4 };
  const fontOptions = (current: string) => {
    const list = manifest.allowedFonts.includes(current)
      ? manifest.allowedFonts
      : [current, ...manifest.allowedFonts];
    return list.map((f) => ({ value: f, label: f }));
  };

  const fontRoles: { role: FontRole; label: string; family: string | undefined }[] = [
    { role: 'heading', label: s.fontHeading, family: theme.fonts.heading.family },
    { role: 'body', label: s.fontBody, family: theme.fonts.body.family },
    { role: 'script', label: s.fontScript, family: theme.fonts.script?.family },
  ];

  return (
    <div className="space-y-4">
      <Group title={s.palettes}>
        <ul className="grid grid-cols-1 gap-2">
          {presets.map((p) => {
            const active = samePalette(theme.palette, p.palette);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => dispatch(applyPalette(p.palette))}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                    active
                      ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/40'
                      : 'border-gray-200 hover:border-purple-400 dark:border-gray-700'
                  }`}
                >
                  <span className="text-gray-900 dark:text-gray-100">{p.name}</span>
                  <span aria-hidden="true" className="flex">
                    {PALETTE_KEYS.slice(0, 5).map((k) => (
                      <span
                        key={k}
                        className="-ml-1 h-5 w-5 rounded-full border border-white first:ml-0 dark:border-gray-900"
                        style={{ background: p.palette[k] }}
                      />
                    ))}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Group>

      <Group title={s.paletteColours}>
        <div className="space-y-4">
          {PALETTE_KEYS.map((key) => (
            <ColorField
              key={key}
              label={s.paletteKeys[key] ?? key}
              value={theme.palette[key]}
              swatches={swatches}
              onChange={(v) => dispatch(setPaletteColor(key, v))}
            />
          ))}
        </div>
      </Group>

      <Group title={s.themeFonts}>
        {fontRoles.map(({ role, label, family }) =>
          family ? (
            <SelectField
              key={role}
              label={label}
              value={family}
              options={fontOptions(family)}
              onChange={(v) => dispatch(setThemeFont(role, v))}
            />
          ) : null,
        )}
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label={s.textScale}
            value={theme.baseFontScale}
            min={0.5}
            max={2}
            step={0.05}
            onCommit={(v) => dispatch(patchTheme({ baseFontScale: v }))}
          />
          <NumberField
            label={s.cornerRadius}
            value={theme.radius}
            min={0}
            max={64}
            onCommit={(v) => dispatch(patchTheme({ radius: v }))}
          />
        </div>
      </Group>

      <Group title={s.pattern}>
        <SelectField
          label={s.pattern}
          value={pattern.type}
          options={BACKGROUND_PATTERNS.map((p) => ({
            value: p,
            label: s.patternTypes[p] ?? p,
          }))}
          onChange={(v) =>
            dispatch(
              patchTheme({
                backgroundPattern: {
                  type: v as (typeof BACKGROUND_PATTERNS)[number],
                  opacity: pattern.opacity,
                },
              }),
            )
          }
        />
        <NumberField
          label={s.patternStrength}
          value={pattern.opacity}
          min={0}
          max={1}
          step={0.05}
          disabled={pattern.type === 'none'}
          onCommit={(v) =>
            dispatch(
              patchTheme({ backgroundPattern: { type: pattern.type, opacity: v } }),
            )
          }
        />
      </Group>
    </div>
  );
}
