'use client';

// Properties for the current selection: text styling, button label, icon, section background,
// layout (position, size, rotation, z-order, alignment) and mobile override.

import { useId, useMemo, useState } from 'react';
import type { InvitationElement, LayoutBox } from '@lets-celebrate/shared';
import {
  editText,
  findElement,
  findSection,
  patchStyle,
  setButtonLabel,
  setIcon,
  setSectionBackgroundColor,
  moveElement,
  resizeElement,
  rotateElement,
  setElementZ,
  alignElement,
  copyDesktopToMobile,
  isElementMovable,
  type AlignTarget,
} from '@/lib/editor/commands';
import { editorFontFamilies, fontWeights } from '@/lib/fonts';
import {
  FONT_SIZE_RANGE,
  LETTER_SPACING_RANGE,
  LINE_HEIGHT_RANGE,
  isBold,
  resolveTextStyle,
  toggledWeight,
} from '@/lib/editor/textStyle';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor, useEditorApi } from './EditorContext';
import { resolveLayout } from '../template/SectionRenderer';
import {
  ColorField,
  Field,
  FontSelectField,
  Group,
  NumberField,
  SelectField,
  TextField,
  ToggleButton,
  fieldInputClass,
} from './controls';
import { sectionLabel } from './labels';
import { ImageProperties } from './ImageProperties';
import { GalleryUploader } from './GalleryUploader';
import { GalleryLayoutPicker } from './GalleryLayoutPicker';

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
    <div className="space-y-6">
      <div>
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
          {sectionLabel(section, s)}
        </h2>
      </div>

      {section.type === 'gallery' && (
        <div className="space-y-6 border-b border-gray-200 pb-4 dark:border-gray-800">
          <GalleryLayoutPicker sectionId={section.id} />
          <GalleryUploader sectionId={section.id} />
        </div>
      )}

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

// ---------------------------------------------------------------------------
// Layout panel (position / size / rotation / z-order / align / mobile)
// ---------------------------------------------------------------------------

function LayoutPanel({
  element,
  canMove,
}: {
  element: InvitationElement;
  canMove: boolean;
}) {
  const { s } = useEditorStrings();
  const api = useEditorApi();
  const device = useEditor((st) => st.device);
  const isMobile = device === 'mobile';

  const layout: LayoutBox = resolveLayout(element, isMobile);
  const manifest = useEditor((st) => st.manifest);

  const canResize = element.editable.resize;

  const limits =
    (element.slot && manifest.slotSizeLimits?.[element.slot]) ||
    manifest.sizeLimits[element.kind];

  const [copyDone, setCopyDone] = useState(false);

  function dispatch(cmd: Parameters<ReturnType<typeof api.getState>['dispatch']>[0]) {
    api.getState().dispatch(cmd);
  }

  const alignButtons: { target: AlignTarget; label: string; glyph: string }[] = [
    { target: 'left', label: s.layoutAlignLeft, glyph: '⬤' },
    { target: 'hcenter', label: s.layoutAlignHCenter, glyph: '◎' },
    { target: 'right', label: s.layoutAlignRight, glyph: '◉' },
    { target: 'top', label: s.layoutAlignTop, glyph: '⬆' },
    { target: 'vcenter', label: s.layoutAlignVCenter, glyph: '⬕' },
    { target: 'bottom', label: s.layoutAlignBottom, glyph: '⬇' },
  ];

  return (
    <>
      {/* Position + Size */}
      {(canMove || canResize) && (
        <Group title={`${s.layoutPosition} / ${s.layoutSize}`}>
          <div className="grid grid-cols-4 gap-2">
            <NumberField
              label={s.posX}
              value={Math.round(layout.x * 10) / 10}
              min={-50}
              max={150}
              step={0.5}
              disabled={!canMove}
              onCommit={(v) => dispatch(moveElement(element.id, v, layout.y, isMobile))}
            />
            <NumberField
              label={s.posY}
              value={Math.round(layout.y * 10) / 10}
              min={-50}
              max={150}
              step={0.5}
              disabled={!canMove}
              onCommit={(v) => dispatch(moveElement(element.id, layout.x, v, isMobile))}
            />
            <NumberField
              label={s.posW}
              value={Math.round(layout.w * 10) / 10}
              min={limits?.minW ?? 1}
              max={limits?.maxW ?? 200}
              step={0.5}
              disabled={!canResize}
              onCommit={(v) =>
                dispatch(
                  resizeElement(element.id, layout.x, layout.y, v, layout.h, isMobile),
                )
              }
            />
            <NumberField
              label={s.posH}
              value={Math.round(layout.h * 10) / 10}
              min={limits?.minH ?? 1}
              max={limits?.maxH ?? 200}
              step={0.5}
              disabled={!canResize}
              onCommit={(v) =>
                dispatch(
                  resizeElement(element.id, layout.x, layout.y, layout.w, v, isMobile),
                )
              }
            />
          </div>
          {!canMove && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {s.layoutMoveLocked}
            </p>
          )}
          {!canResize && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {s.layoutResizeLocked}
            </p>
          )}
        </Group>
      )}

      {/* Rotation */}
      {canMove && (
        <Group title={s.layoutRotation}>
          <NumberField
            label={s.layoutRotation}
            value={Math.round(layout.rotation)}
            min={-360}
            max={360}
            step={1}
            onCommit={(v) => dispatch(rotateElement(element.id, v, isMobile))}
          />
        </Group>
      )}

      {/* Z-order */}
      <Group title={s.layoutZOrder}>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => dispatch(setElementZ(element.id, layout.z + 1))}
            className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          >
            {s.layoutBringForward}
          </button>
          <button
            type="button"
            onClick={() => dispatch(setElementZ(element.id, Math.max(0, layout.z - 1)))}
            className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          >
            {s.layoutSendBackward}
          </button>
        </div>
      </Group>

      {/* Alignment */}
      {canMove && (
        <Group title={s.layoutAlignTitle}>
          <div
            role="group"
            aria-label={s.layoutAlignTitle}
            className="flex flex-wrap gap-1"
          >
            {alignButtons.map((a) => (
              <button
                key={a.target}
                type="button"
                aria-label={a.label}
                title={a.label}
                onClick={() => dispatch(alignElement(element.id, a.target, isMobile))}
                className="flex h-7 w-7 items-center justify-center rounded border border-gray-300 bg-white text-sm hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
              >
                {a.glyph}
              </button>
            ))}
          </div>
        </Group>
      )}

      {/* Mobile override */}
      {manifest.supportsMobileLayout && (
        <Group title={s.layoutMobileOverride}>
          {isMobile ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {s.layoutMobileOverride}
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  dispatch(copyDesktopToMobile(element.id));
                  setCopyDone(true);
                  setTimeout(() => setCopyDone(false), 2500);
                }}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:bg-gray-800"
              >
                {s.layoutCopyDesktop}
              </button>
              {copyDone && (
                <p className="text-xs text-green-700 dark:text-green-400" role="status">
                  {s.layoutCopyDesktopDone}
                </p>
              )}
            </>
          )}
        </Group>
      )}
    </>
  );
}

function ElementProps({ element }: { element: InvitationElement }) {
  const { s } = useEditorStrings();
  const manifest = useEditor((st) => st.manifest);
  const theme = useEditor((st) => st.metadata.theme);
  const dispatch = useEditor((st) => st.dispatch);
  const startEditing = useEditor((st) => st.startEditing);
  const beginTextEdit = useEditor((st) => st.beginTextEdit);
  const commitTextEdit = useEditor((st) => st.commitTextEdit);
  const valueId = useId();

  const kindLabel = s.elementKinds[element.kind] ?? element.kind;
  const locked = !element.editable.text;
  const canMove = isElementMovable(element);

  const isStyled =
    element.kind === 'text' || element.kind === 'button' || element.kind === 'countdown';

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
              onFocus={() => beginTextEdit(element.id)}
              onBlur={commitTextEdit}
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

      {element.kind === 'image' && <ImageProperties element={element} />}

      {isStyled && (
        <StyleControls
          element={element}
          disabled={locked}
          allowedFonts={manifest.allowedFonts}
          swatches={Object.values(theme.palette)}
        />
      )}

      {/* Layout panel for moveable / resizable elements */}
      {(canMove || element.editable.resize) && (
        <LayoutPanel element={element} canMove={canMove} />
      )}

      {!isStyled && element.kind !== 'icon' && !canMove && !element.editable.resize && (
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

  const allFonts = editorFontFamilies(allowedFonts);
  const families = allFonts.includes(st.fontFamily)
    ? allFonts
    : [st.fontFamily, ...allFonts];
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
        <FontSelectField
          label={s.fontFamily}
          value={st.fontFamily}
          disabled={disabled}
          families={families}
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
