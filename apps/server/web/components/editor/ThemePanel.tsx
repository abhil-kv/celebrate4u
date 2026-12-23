'use client';

// Theme tab: palette presets, custom colours, theme fonts, text scale, radius, pattern.

import type { Palette } from '@lets-celebrate/shared';
import { BACKGROUND_PATTERNS } from '@lets-celebrate/shared';
import {
  applyPalette,
  patchTheme,
  setPaletteColor,
  setThemeFont,
  setThemeMusic,
  type FontRole,
} from '@/lib/editor/commands';
import { useRef, useState } from 'react';
import { editorFontFamilies } from '@/lib/fonts';
import { useAssetUpload } from '@/lib/upload/useAssetUpload';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { normHex } from '@/lib/editor/color';
import {
  EVENT_PALETTES,
  PALETTE_KEYS,
  PALETTE_PRESETS,
  PALETTE_PRESET_IDS,
} from '@/lib/editor/palettes';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';
import { ColorField, FontSelectField, Group, NumberField, SelectField } from './controls';

function samePalette(a: Palette, b: Palette): boolean {
  return PALETTE_KEYS.every((k) => normHex(a[k]) === normHex(b[k]));
}

export function ThemePanel() {
  const { s } = useEditorStrings();
  const theme = useEditor((st) => st.metadata.theme);
  const music = useEditor((st) => st.metadata.music);
  const draftId = useEditor((st) => st.metadata.meta.draftId);
  const eventType = useEditor((st) => st.metadata.meta.eventType);
  const defaults = useEditor((st) => st.defaults);
  const manifest = useEditor((st) => st.manifest);
  const dispatch = useEditor((st) => st.dispatch);

  const { upload } = useAssetUpload(draftId);
  const { toast } = useToast();
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingAudio(true);
      const asset = await upload(file, { kind: 'audio' });
      if (asset) {
        dispatch(
          setThemeMusic({
            assetId: asset.assetId,
            url: asset.url,
            loop: true,
            title: file.name.slice(0, 100),
          }),
        );
        toast('Background music updated', 'success');
      }
    } catch (err: unknown) {
      toast((err as Error)?.message || 'Audio upload failed', 'error');
    } finally {
      setUploadingAudio(false);
      if (audioInputRef.current) audioInputRef.current.value = '';
    }
  };

  const presets: { id: string; name: string; palette: Palette }[] = [
    { id: 'template', name: s.paletteTemplate, palette: defaults.theme.palette },
    ...PALETTE_PRESET_IDS.map((id) => ({
      id,
      name: s.paletteNames[id] ?? id,
      palette: PALETTE_PRESETS[id],
    })),
    ...(EVENT_PALETTES[eventType] ?? []),
  ];

  const renderPreset = (p: { id: string; name: string; palette: Palette }) => {
    const active = samePalette(theme.palette, p.palette);
    return (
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
    );
  };

  const swatches = Object.values(theme.palette);
  const pattern = theme.backgroundPattern ?? { type: 'none' as const, opacity: 0.4 };
  const fontOptions = (current: string) => {
    const all = editorFontFamilies(manifest.allowedFonts);
    const list = all.includes(current) ? all : [current, ...all];
    return list;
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
          {presets.map((p) => (
            <li key={p.id}>{renderPreset(p)}</li>
          ))}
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
            <FontSelectField
              key={role}
              label={label}
              value={family}
              families={fontOptions(family)}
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

      <Group title="Background Music">
        <div className="space-y-3">
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/mpeg,audio/mp4,audio/x-m4a"
            onChange={handleAudioUpload}
            className="hidden"
          />
          {music?.url ? (
            <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-800/50">
              <div className="flex items-center justify-between text-xs font-medium text-gray-900 dark:text-gray-100">
                <span className="truncate">{music.title || 'Background Music'}</span>
                <button
                  type="button"
                  onClick={() => dispatch(setThemeMusic(undefined))}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
              <audio controls src={music.url} className="h-8 w-full" preload="none" />
              <p className="text-[10px] text-gray-400">
                Music plays via a player button on the public invitation page (autoplay
                disabled).
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Button
                variant="secondary"
                disabled={uploadingAudio}
                onClick={() => audioInputRef.current?.click()}
                className="w-full py-2 text-xs"
              >
                {uploadingAudio
                  ? 'Uploading audio…'
                  : 'Upload background music (.mp3/.m4a)'}
              </Button>
              <p className="text-[10px] text-gray-400">
                Optional audio track (max 10 MB) played for guests with an unobtrusive
                toggle.
              </p>
            </div>
          )}
        </div>
      </Group>
    </div>
  );
}
