'use client';

// Left panel: every section of the invitation. Clicking one selects it and scrolls the canvas.

import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';
import { scrollCanvasToSection } from './Canvas';
import { sectionLabel } from './labels';

export function SectionsPanel() {
  const { s } = useEditorStrings();
  const sections = useEditor((st) => st.metadata.sections);
  const selection = useEditor((st) => st.selection);
  const selectSection = useEditor((st) => st.selectSection);

  return (
    <nav aria-labelledby="editor-sections-title" data-tour="sections" className="p-3">
      <h2
        id="editor-sections-title"
        className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
      >
        {s.sectionsTitle}
      </h2>
      <ol className="space-y-1">
        {sections.map((section, i) => {
          const active = selection?.kind === 'section' && selection.id === section.id;
          return (
            <li key={section.id}>
              <button
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => {
                  selectSection(section.id);
                  scrollCanvasToSection(section.id);
                }}
                className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                  active
                    ? 'border-purple-600 bg-purple-50 text-purple-900 dark:bg-purple-950/40 dark:text-purple-100'
                    : 'border-transparent text-gray-800 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-5 text-xs tabular-nums text-gray-500 dark:text-gray-400"
                >
                  {i + 1}
                </span>
                <span className="flex-1 truncate">{sectionLabel(section, s)}</span>
                {!section.visible && (
                  <span className="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                    {s.sectionHidden}
                  </span>
                )}
                {section.locked && (
                  <span role="img" aria-label={s.sectionLocked} title={s.sectionLocked}>
                    🔒
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
