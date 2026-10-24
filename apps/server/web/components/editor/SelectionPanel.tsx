'use client';

// Properties for the current selection: text styling, button label, icon, section background.

import { useId, useMemo } from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';
import {
  editText,
  findElement,
  findSection,
  patchStyle,
  setButtonLabel,
  setIcon,
  setSectionBackgroundColor,
} from '@/lib/editor/commands';
import { fontWeights } from '@/lib/fonts';
import {
  FONT_SIZE_RANGE,
  LETTER_SPACING_RANGE,
  LINE_HEIGHT_RANGE,
  isBold,
  resolveTextStyle,
  toggledWeight,
} from '@/lib/editor/textStyle';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';
import {
  ColorField,
  Field,
  Group,
  NumberField,
  SelectField,
  TextField,
  ToggleButton,
  fieldInputClass,
} from './controls';
import { sectionLabel } from './labels';

export function SelectionPanel() {
  const { s } = useEditorStrings();
  const selection = useEditor((st) => st.selection);
  const metadata = useEditor((st) => st.metadata);

  if (!selection) {
    return <p className="text-sm text-gray-600 dark:text-gray-400">{s.noSelection}</p>;
  }
  if (selection.kind === 'section') {
    const section = findSection(metadata, selection.id);
    return section ? <SectionProps sectionId={section.id} /> : null;
  }
  const found = findElement(metadata, selection.id);
  if (!found) return null;
  return <ElementProps key={found.element.id} element={found.element} />;
}

function SectionProps({ sectionId }: { sectionId: string }) {
  const { s } = useEditorStrings();
  const metadata = useEditor((st) => st.metadata);
  const dispatch = useEditor((st) => st.dispatch);
  const section = findSection(metadata, sectionId);
  if (!section) return null;
  const swatches = Object.values(metadata.theme.palette);

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
        {sectionLabel(section, s)}
      </h2>
      <Group title={s.sectionBackground}>
        {section.background.type === 'color' ? (
          <ColorField
            label={s.colour}
            value={section.background.value}
            swatches={swatches}
            onChange={(v) => dispatch(setSectionBackgroundColor(section.id, v))}
          />
        ) : (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {s.sectionBackgroundFixed}
          </p>
        )}
      </Group>
    </div>
  );
}

function ElementProps({ element }: { element: InvitationElement }) {
  const { s } = useEditorStrings();
  const manifest = useEditor((st) => st.manifest);
  const theme = useEditor((st) => st.metadata.theme);
  const dispatch = useEditor((st) => st.dispatch);
  const startEditing = useEditor((st) => st.startEditing);
  const valueId = useId();

  const kindLabel = s.elementKinds[element.kind] ?? element.kind;
  const locked = !element.editable.text;
  const isStyled = element.kind === 'text' || element.kind === 'button';

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-gray-900 dark:text-white">{kindLabel}</h2>

      {element.kind === 'text' && element.text && (
        <Group title={s.textValue}>
          <Field label={s.textValue} htmlFor={valueId}>
            <textarea
              id={valueId}
              rows={3}
              value={element.text.value}
              maxLength={5000}
              disabled={locked}
              onChange={(e) => dispatch(editText(element.id, e.target.value))}
              className={fieldInputClass}
            />
          </Field>
          {locked ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">{s.textLockedHint}</p>
          ) : (
            <button
              type="button"
              onClick={() => startEditing(element.id)}
              className="text-xs font-medium text-purple-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-purple-400"
            >
              {s.editOnCanvas}
            </button>
          )}
        </Group>
      )}

      {element.kind === 'button' && element.button && (
        <Group title={s.buttonLabel}>
          <TextField
            label={s.buttonLabel}
            value={element.button.label}
            maxLength={100}
            disabled={locked}
            onChange={(v) => dispatch(setButtonLabel(element.id, v))}
          />
          {locked && (
            <p className="text-xs text-gray-500 dark:text-gray-400">{s.textLockedHint}</p>
          )}
        </Group>
      )}

      {element.kind === 'icon' && element.icon && <IconProps element={element} />}

      {isStyled && (
        <StyleControls
          element={element}
          disabled={locked}
          allowedFonts={manifest.allowedFonts}
          swatches={Object.values(theme.palette)}
        />
      )}

      {!isStyled && element.kind !== 'icon' && (
        <p className="text-sm text-gray-600 dark:text-gray-400">{s.otherElementHint}</p>
      )}
    </div>
  );
}

function IconProps({ element }: { element: InvitationElement }) {
  const { s } = useEditorStrings();
  const manifest = useEditor((st) => st.manifest);
  const dispatch = useEditor((st) => st.dispatch);
  const choices = useMemo(
    () => (element.slot ? manifest.iconChoices?.[element.slot] : undefined),
    [element.slot, manifest.iconChoices],
  );
  const name = element.icon?.name ?? '';

  return (
    <Group title={s.iconChoice}>
      {choices && choices.length > 1 ? (
        <SelectField
          label={s.iconChoice}
          value={name}
          options={choices.map((c) => ({ value: c, label: c }))}
          onChange={(v) => dispatch(setIcon(element.id, v))}
        />
      ) : (
        <p className="text-sm text-gray-600 dark:text-gray-400">{s.iconFixed}</p>
      )}
    </Group>
  );
}

function StyleControls({
  element,
  disabled,
  allowedFonts,
  swatches,
}: {
  element: InvitationElement;
  disabled: boolean;
  allowedFonts: readonly string[];
  swatches: readonly string[];
}) {
  const { s } = useEditorStrings();
  const theme = useEditor((st) => st.metadata.theme);
  const dispatch = useEditor((st) => st.dispatch);
  const st = resolveTextStyle(element, theme);
  const patch = (p: Parameters<typeof patchStyle>[1]) =>
    dispatch(patchStyle(element.id, p));

  const families = allowedFonts.includes(st.fontFamily)
    ? allowedFonts
    : [st.fontFamily, ...allowedFonts];
  const weights = fontWeights(st.fontFamily);

  const aligns = [
    { value: 'left', label: s.alignLeft, glyph: '⯇' },
    { value: 'center', label: s.alignCenter, glyph: '≡' },
    { value: 'right', label: s.alignRight, glyph: '⯈' },
    { value: 'justify', label: s.alignJustify, glyph: '☰' },
  ] as const;

  return (
    <>
      <Group title={s.fontFamily}>
        <SelectField
          label={s.fontFamily}
          value={st.fontFamily}
          disabled={disabled}
          options={families.map((f) => ({ value: f, label: f }))}
          onChange={(v) => patch({ fontFamily: v })}
        />
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label={s.fontSize}
            value={st.fontSize}
            min={FONT_SIZE_RANGE.min}
            max={FONT_SIZE_RANGE.max}
            disabled={disabled}
            onCommit={(v) => patch({ fontSize: v })}
          />
          <SelectField
            label={s.fontWeight}
            value={String(st.fontWeight)}
            disabled={disabled}
            options={weights.map((w) => ({ value: String(w), label: String(w) }))}
            onChange={(v) => patch({ fontWeight: Number(v) })}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <ToggleButton
            label={s.bold}
            pressed={isBold(st.fontWeight)}
            disabled={disabled}
            onClick={() =>
              patch({ fontWeight: toggledWeight(st.fontFamily, st.fontWeight) })
            }
          >
            <strong>B</strong>
          </ToggleButton>
          <ToggleButton
            label={s.italic}
            pressed={st.italic}
            disabled={disabled}
            onClick={() => patch({ fontStyle: st.italic ? 'normal' : 'italic' })}
          >
            <em>I</em>
          </ToggleButton>
          <ToggleButton
            label={s.uppercase}
            pressed={st.uppercase}
            disabled={disabled}
            onClick={() => patch({ textTransform: st.uppercase ? 'none' : 'uppercase' })}
          >
            AA
          </ToggleButton>
        </div>
      </Group>

      <Group title={s.colour}>
        <ColorField
          label={s.colour}
          value={st.color}
          swatches={swatches}
          disabled={disabled}
          onChange={(v) => patch({ color: v })}
        />
      </Group>

      <Group title={s.alignment}>
        <div role="group" aria-label={s.alignment} className="flex gap-2">
          {aligns.map((a) => (
            <ToggleButton
              key={a.value}
              label={a.label}
              pressed={st.textAlign === a.value}
              disabled={disabled}
              onClick={() => patch({ textAlign: a.value })}
            >
              <span aria-hidden="true">{a.glyph}</span>
            </ToggleButton>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label={s.letterSpacing}
            value={st.letterSpacing}
            min={LETTER_SPACING_RANGE.min}
            max={LETTER_SPACING_RANGE.max}
            step={0.01}
            disabled={disabled}
            onCommit={(v) => patch({ letterSpacing: v })}
          />
          <NumberField
            label={s.lineHeight}
            value={st.lineHeight}
            min={LINE_HEIGHT_RANGE.min}
            max={LINE_HEIGHT_RANGE.max}
            step={0.05}
            disabled={disabled}
            onCommit={(v) => patch({ lineHeight: v })}
          />
        </div>
      </Group>

      {disabled && (
        <p className="text-xs text-gray-500 dark:text-gray-400">{s.textLockedHint}</p>
      )}
    </>
  );
}
