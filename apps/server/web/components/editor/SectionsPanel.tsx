'use client';

/**
 * SectionsPanel — left sidebar
 *
 * Features (STEP 8):
 *  • DnD sortable list (@dnd-kit) with drag handles
 *  • Up / Down buttons for keyboard-accessible reordering
 *  • Show / Hide toggle
 *  • Duplicate
 *  • Delete (with a one-click inline confirm for safety)
 *  • Lock icon for locked sections (no delete / hide)
 *  • "Add section" sheet listing the manifest's addableSections
 */

import { useState, useId } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Section, SectionType } from '@lets-celebrate/shared';
import {
  reorderSection,
  toggleSectionVisibility,
  duplicateSection,
  deleteSection,
  addSection,
} from '@/lib/editor/commands';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor, useEditorApi } from './EditorContext';
import { scrollCanvasToSection } from './Canvas';
import { sectionLabel } from './labels';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SectionRowProps {
  section: Section;
  index: number;
  total: number;
  active: boolean;
  onSelect: () => void;
}

// ---------------------------------------------------------------------------
// Sortable row
// ---------------------------------------------------------------------------

function SectionRow({ section, index, total, active, onSelect }: SectionRowProps) {
  const { s } = useEditorStrings();
  const api = useEditorApi();
  const manifestSections = useEditor((st) => st.manifest.sections);
  const sections = useEditor((st) => st.metadata.sections);

  const [confirmDelete, setConfirmDelete] = useState(false);

  const spec = manifestSections.find((ms) => ms.type === section.type);
  const isLocked = section.locked || spec?.locked;
  const isFirst = index === 0;
  const isLast = index === total - 1;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.id, disabled: !!isLocked });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  function move(dir: 'up' | 'down') {
    const from = sections.findIndex((s) => s.id === section.id);
    const to = dir === 'up' ? from - 1 : from + 1;
    api.getState().dispatch(reorderSection(from, to));
  }

  function toggle() {
    api.getState().dispatch(toggleSectionVisibility(section.id));
  }

  function duplicate() {
    api.getState().dispatch(duplicateSection(section.id));
  }

  function doDelete() {
    api.getState().dispatch(deleteSection(section.id));
    setConfirmDelete(false);
  }

  return (
    <li ref={setNodeRef} style={style} className="group">
      <div
        className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 text-sm ${
          active
            ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/40'
            : 'border-transparent hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
      >
        {/* Drag handle */}
        {!isLocked && (
          <button
            type="button"
            aria-label="Drag to reorder"
            className="shrink-0 cursor-grab touch-none text-gray-400 hover:text-gray-600 focus-visible:outline-none dark:text-gray-600 dark:hover:text-gray-300"
            {...attributes}
            {...listeners}
          >
            ⠿
          </button>
        )}
        {isLocked && <span className="w-4 shrink-0" aria-hidden="true" />}

        {/* Label — clicking selects / scrolls */}
        <button
          type="button"
          aria-current={active ? 'true' : undefined}
          onClick={() => {
            onSelect();
            scrollCanvasToSection(section.id);
          }}
          className={`min-w-0 flex-1 truncate text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
            active
              ? 'font-medium text-purple-900 dark:text-purple-100'
              : 'text-gray-800 dark:text-gray-200'
          }`}
        >
          {sectionLabel(section, s)}
        </button>

        {/* Badges */}
        {!section.visible && (
          <span className="shrink-0 rounded bg-gray-200 px-1 py-0.5 text-[10px] text-gray-600 dark:bg-gray-700 dark:text-gray-300">
            {s.sectionHidden}
          </span>
        )}
        {isLocked && (
          <span role="img" aria-label={s.sectionLocked} className="shrink-0 text-[13px]">
            🔒
          </span>
        )}

        {/* Action buttons (visible on hover / focus-within) */}
        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
          <IconButton
            label={s.sectionMoveUp}
            disabled={isFirst}
            onClick={() => move('up')}
          >
            ↑
          </IconButton>
          <IconButton
            label={s.sectionMoveDown}
            disabled={isLast}
            onClick={() => move('down')}
          >
            ↓
          </IconButton>
          {!isLocked && (
            <>
              <IconButton label={s.sectionShowHide} onClick={toggle}>
                {section.visible ? '👁' : '🚫'}
              </IconButton>
              <IconButton label={s.sectionDuplicate} onClick={duplicate}>
                ⧉
              </IconButton>
              <IconButton
                label={s.sectionDelete}
                onClick={() => setConfirmDelete(true)}
                danger
              >
                ✕
              </IconButton>
            </>
          )}
        </div>
      </div>

      {/* Inline delete confirm */}
      {confirmDelete && (
        <div className="mx-2 mb-1 flex items-center gap-2 rounded bg-red-50 px-3 py-2 text-xs dark:bg-red-950/40">
          <span className="flex-1 text-red-800 dark:text-red-200">
            {s.sectionDelete}?
          </span>
          <button
            type="button"
            onClick={doDelete}
            className="font-semibold text-red-700 hover:underline dark:text-red-400"
          >
            {s.sectionDeleteConfirm}
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="text-gray-600 hover:underline dark:text-gray-300"
          >
            {s.cancel}
          </button>
        </div>
      )}
    </li>
  );
}

// ---------------------------------------------------------------------------
// Small icon button helper
// ---------------------------------------------------------------------------

function IconButton({
  label,
  disabled,
  danger,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`h-6 w-6 rounded text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 disabled:opacity-30 ${
        danger
          ? 'hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-900/30 dark:hover:text-red-400'
          : 'hover:bg-gray-200 dark:hover:bg-gray-700'
      }`}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Add-section sheet
// ---------------------------------------------------------------------------

function AddSectionSheet({
  open,
  onClose,
  afterSectionId,
}: {
  open: boolean;
  onClose: () => void;
  afterSectionId: string | null;
}) {
  const { s } = useEditorStrings();
  const api = useEditorApi();
  const manifest = useEditor((st) => st.manifest);
  const defaults = useEditor((st) => st.defaults);
  const titleId = useId();

  if (!open) return null;

  const addable: SectionType[] = manifest.addableSections as SectionType[];

  function add(type: SectionType) {
    // Find a template section of this type from defaults to use as the template
    const template = defaults.sections.find((s) => s.type === type);
    if (!template) return;
    api.getState().dispatch(addSection(type, afterSectionId, template));
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-labelledby={titleId}
      aria-modal="true"
      className="absolute inset-0 z-30 flex flex-col bg-white/95 p-4 backdrop-blur-sm dark:bg-gray-900/95"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id={titleId} className="text-sm font-semibold text-gray-900 dark:text-white">
          {s.sectionAddTitle}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={s.cancel}
          className="text-gray-500 hover:text-gray-900 dark:hover:text-white"
        >
          ✕
        </button>
      </div>
      {addable.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {s.sectionMaxInstances}
        </p>
      ) : (
        <ul className="space-y-1">
          {addable.map((type) => (
            <li key={type}>
              <button
                type="button"
                onClick={() => add(type)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-800 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                {s.sectionTypes[type] ?? type}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main panel
// ---------------------------------------------------------------------------

export function SectionsPanel() {
  const { s } = useEditorStrings();
  const api = useEditorApi();
  const sections = useEditor((st) => st.metadata.sections);
  const selection = useEditor((st) => st.selection);
  const selectSection = useEditor((st) => st.selectSection);
  const [addOpen, setAddOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = sections.findIndex((s) => s.id === active.id);
    const toIndex = sections.findIndex((s) => s.id === over.id);
    if (fromIndex < 0 || toIndex < 0) return;
    api.getState().dispatch(reorderSection(fromIndex, toIndex));
  }

  const selectedSectionId = selection?.kind === 'section' ? selection.id : null;

  return (
    <nav
      aria-labelledby="editor-sections-title"
      data-tour="sections"
      className="relative p-3"
    >
      <div className="mb-2 flex items-center justify-between">
        <h2
          id="editor-sections-title"
          className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
        >
          {s.sectionsTitle}
        </h2>
        <button
          type="button"
          aria-label={s.sectionAddTitle}
          title={s.sectionAddTitle}
          onClick={() => setAddOpen(true)}
          className="flex h-6 w-6 items-center justify-center rounded text-lg font-bold text-gray-500 hover:bg-gray-100 hover:text-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-purple-300"
        >
          +
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sections.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <ol className="space-y-0.5">
            {sections.map((section, i) => (
              <SectionRow
                key={section.id}
                section={section}
                index={i}
                total={sections.length}
                active={selectedSectionId === section.id}
                onSelect={() => selectSection(section.id)}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>

      <AddSectionSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        afterSectionId={selectedSectionId}
      />
    </nav>
  );
}
