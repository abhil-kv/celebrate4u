'use client';

// Floating formatting toolbar anchored above the selected text element on the canvas.

import { useLayoutEffect, useState, type RefObject } from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';
import { patchStyle } from '@/lib/editor/commands';
import { isBold, resolveTextStyle, toggledWeight } from '@/lib/editor/textStyle';
import { toColorInput } from '@/lib/editor/color';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';
import { ToggleButton } from './controls';

const TOOLBAR_HEIGHT = 40;
const GAP = 8;

export function FloatingToolbar({
  element,
  scale,
  contentRef,
  contentHeight,
}: {
  element: InvitationElement;
  scale: number;
  contentRef: RefObject<HTMLDivElement | null>;
  contentHeight: number;
}) {
  const { s } = useEditorStrings();
  const theme = useEditor((st) => st.metadata.theme);
  const device = useEditor((st) => st.device);
  const dispatch = useEditor((st) => st.dispatch);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  const locked = !element.editable.text;
  const st = resolveTextStyle(element, theme);
  const patch = (p: Parameters<typeof patchStyle>[1]) =>
    dispatch(patchStyle(element.id, p));

  // Anchor to the element's on-screen box, relative to the (scaled) content box.
  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const target = content.querySelector<HTMLElement>(
      `[data-element-wrapper="${CSS.escape(element.id)}"]`,
    );
    if (!target) {
      setPos(null);
      return;
    }
    const c = content.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const above = r.top - c.top - TOOLBAR_HEIGHT - GAP;
    setPos({
      left: Math.max(0, r.left - c.left),
      top: above >= 0 ? above : r.bottom - c.top + GAP,
    });
  }, [element, scale, contentHeight, device, contentRef]);

  if (!pos) return null;

  return (
    <div
      role="toolbar"
      aria-label={s.elementToolbar}
      style={{ position: 'absolute', left: pos.left, top: pos.top, zIndex: 50 }}
      className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 shadow-lg dark:border-gray-700 dark:bg-gray-900"
    >
      <ToggleButton
        label={s.bold}
        pressed={isBold(st.fontWeight)}
        disabled={locked}
        onClick={() => patch({ fontWeight: toggledWeight(st.fontFamily, st.fontWeight) })}
      >
        <strong>B</strong>
      </ToggleButton>
      <ToggleButton
        label={s.italic}
        pressed={st.italic}
        disabled={locked}
        onClick={() => patch({ fontStyle: st.italic ? 'normal' : 'italic' })}
      >
        <em>I</em>
      </ToggleButton>
      <ToggleButton
        label={s.alignLeft}
        pressed={st.textAlign === 'left'}
        disabled={locked}
        onClick={() => patch({ textAlign: 'left' })}
      >
        <span aria-hidden="true">⯇</span>
      </ToggleButton>
      <ToggleButton
        label={s.alignCenter}
        pressed={st.textAlign === 'center'}
        disabled={locked}
        onClick={() => patch({ textAlign: 'center' })}
      >
        <span aria-hidden="true">≡</span>
      </ToggleButton>
      <ToggleButton
        label={s.alignRight}
        pressed={st.textAlign === 'right'}
        disabled={locked}
        onClick={() => patch({ textAlign: 'right' })}
      >
        <span aria-hidden="true">⯈</span>
      </ToggleButton>
      <input
        type="color"
        aria-label={`${s.colour}: ${s.customColour}`}
        title={s.colour}
        disabled={locked}
        value={toColorInput(st.color)}
        onChange={(e) => patch({ color: e.target.value })}
        className="h-8 w-8 cursor-pointer rounded border border-gray-300 bg-white p-0.5 disabled:opacity-50 dark:border-gray-700"
      />
    </div>
  );
}
