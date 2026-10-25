// Vanilla Zustand store for the editor. The metadata is the single source of truth; every change
// goes through dispatch(command), which validates the result and records undo history.

import { createStore, type StoreApi } from 'zustand/vanilla';
import {
  validateMetadata,
  type Device,
  type InvitationMetadata,
  type TemplateManifest,
} from '@lets-celebrate/shared';
import {
  findElement,
  findSection,
  syncEventFromText,
  type Command,
  type NoticeCode,
} from './commands';

/** Undo depth. The spec asks for at least 50 steps. */
export const HISTORY_LIMIT = 100;
/** Edits with the same coalesce key closer together than this form one undo step. */
export const COALESCE_MS = 1000;

export type Selection =
  { kind: 'element'; id: string } | { kind: 'section'; id: string } | null;

export type Zoom = 'fit' | number;
export const ZOOM_MIN = 0.4;
export const ZOOM_MAX = 1.5;

export interface Notice {
  /** Changes on every notice so repeated identical notices still show. */
  seq: number;
  code: NoticeCode;
}

export interface EditorState {
  metadata: InvitationMetadata;
  manifest: TemplateManifest;
  defaults: InvitationMetadata;

  past: InvitationMetadata[];
  future: InvitationMetadata[];
  lastCommit: { key: string; at: number } | null;

  selection: Selection;
  editingElementId: string | null;
  device: Device;
  zoom: Zoom;
  notice: Notice | null;

  /** Bumped on every applied change; the server sync compares it with `savedRevision`. */
  revision: number;
  savedRevision: number;
  saving: boolean;
  saveFailed: boolean;
  savedLocally: boolean;
  isOffline: boolean;
}

export interface EditorActions {
  dispatch(command: Command): boolean;
  undo(): void;
  redo(): void;
  replaceMetadata(metadata: InvitationMetadata): void;
  /**
   * A text is about to be edited / the edit is finished. When the finished edit changed a value
   * that comes from the event details, the event data (and every other text showing it) follows.
   */
  beginTextEdit(elementId: string): void;
  commitTextEdit(): void;

  selectElement(id: string): void;
  selectSection(id: string): void;
  clearSelection(): void;
  startEditing(elementId: string): void;
  stopEditing(): void;
  setDevice(device: Device): void;
  setZoom(zoom: Zoom): void;
  dismissNotice(): void;

  markSaving(): void;
  markSaved(revision: number): void;
  markSaveFailed(): void;
  markSavedLocally(): void;
  setIsOffline(offline: boolean): void;
}

export type EditorStore = StoreApi<EditorState & EditorActions>;

export interface EditorInit {
  metadata: InvitationMetadata;
  manifest: TemplateManifest;
  defaults: InvitationMetadata;
}

export function createEditorStore(
  init: EditorInit,
  now: () => number = Date.now,
): EditorStore {
  let noticeSeq = 0;
  /** The text being edited and its value when the edit started. */
  let baseline: { id: string; value: string } | null = null;

  const store = createStore<EditorState & EditorActions>()((set, get) => {
    const notify = (code: NoticeCode) => set({ notice: { seq: ++noticeSeq, code } });

    /** Drops a selection / edit target that no longer exists after undo, redo or reset. */
    const prune = (metadata: InvitationMetadata) => {
      const { selection, editingElementId } = get();
      const gone =
        selection &&
        (selection.kind === 'element'
          ? !findElement(metadata, selection.id)
          : !findSection(metadata, selection.id));
      set({
        selection: gone ? null : selection,
        editingElementId:
          editingElementId && findElement(metadata, editingElementId)
            ? editingElementId
            : null,
      });
    };

    return {
      metadata: init.metadata,
      manifest: init.manifest,
      defaults: init.defaults,

      past: [],
      future: [],
      lastCommit: null,

      selection: null,
      editingElementId: null,
      device: 'desktop',
      zoom: 'fit',
      notice: null,

      revision: 0,
      savedRevision: 0,
      saving: false,
      saveFailed: false,
      savedLocally: false,
      isOffline: false,

      beginTextEdit(elementId) {
        if (baseline?.id === elementId) return;
        get().commitTextEdit();
        const found = findElement(get().metadata, elementId);
        if (found?.element.text)
          baseline = { id: elementId, value: found.element.text.value };
      },

      commitTextEdit() {
        const done = baseline;
        baseline = null;
        if (done) get().dispatch(syncEventFromText(done.id, done.value));
      },

      replaceMetadata(metadata) {
        const checked = validateMetadata(metadata);
        if (!checked.success) return;
        set({
          metadata: checked.data,
          past: [],
          future: [],
          lastCommit: null,
          revision: get().revision + 1,
          saveFailed: false,
        });
        prune(checked.data);
      },

      dispatch(command) {
        const state = get();
        const result = command.run(state.metadata, {
          manifest: state.manifest,
          defaults: state.defaults,
        });
        if (!result.ok) {
          notify(result.code);
          return false;
        }
        if (result.metadata === state.metadata) return true;

        const stamped: InvitationMetadata = {
          ...result.metadata,
          meta: { ...result.metadata.meta, updatedAt: new Date(now()).toISOString() },
        };
        // The store must never hold a document the server would reject.
        const checked = validateMetadata(stamped);
        if (!checked.success) {
          notify('invalid');
          return false;
        }

        const at = now();
        const key = command.coalesceKey;
        const merge =
          state.past.length > 0 &&
          (command.mergeIntoPrevious === true ||
            (key !== undefined &&
              state.lastCommit?.key === key &&
              at - state.lastCommit.at < COALESCE_MS));

        set({
          metadata: checked.data,
          past: merge
            ? state.past
            : [...state.past, state.metadata].slice(-HISTORY_LIMIT),
          future: [],
          lastCommit: key !== undefined ? { key, at } : null,
          revision: state.revision + 1,
          saveFailed: false,
        });
        prune(checked.data);
        return true;
      },

      undo() {
        const { past, future, metadata, revision } = get();
        const previous = past[past.length - 1];
        if (!previous) return;
        set({
          metadata: previous,
          past: past.slice(0, -1),
          future: [metadata, ...future].slice(0, HISTORY_LIMIT),
          lastCommit: null,
          revision: revision + 1,
          saveFailed: false,
        });
        prune(previous);
      },

      redo() {
        const { past, future, metadata, revision } = get();
        const next = future[0];
        if (!next) return;
        set({
          metadata: next,
          past: [...past, metadata].slice(-HISTORY_LIMIT),
          future: future.slice(1),
          lastCommit: null,
          revision: revision + 1,
          saveFailed: false,
        });
        prune(next);
      },

      selectElement(id) {
        const { selection, editingElementId, metadata } = get();
        if (!findElement(metadata, id)) return;
        if (selection?.kind === 'element' && selection.id === id) return;
        set({
          selection: { kind: 'element', id },
          editingElementId: editingElementId === id ? id : null,
        });
      },
      selectSection(id) {
        if (!findSection(get().metadata, id)) return;
        set({ selection: { kind: 'section', id }, editingElementId: null });
      },
      clearSelection() {
        set({ selection: null, editingElementId: null });
      },
      startEditing(elementId) {
        const found = findElement(get().metadata, elementId);
        if (!found || found.element.kind !== 'text') return;
        if (!found.element.editable.text) {
          notify('textLocked');
          return;
        }
        set({
          selection: { kind: 'element', id: elementId },
          editingElementId: elementId,
        });
      },
      stopEditing() {
        if (get().editingElementId !== null) set({ editingElementId: null });
      },
      setDevice(device) {
        set({ device });
      },
      setZoom(zoom) {
        set({
          zoom: zoom === 'fit' ? 'fit' : Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom)),
        });
      },
      dismissNotice() {
        set({ notice: null });
      },

      markSaving() {
        set({ saving: true });
      },
      markSaved(revision) {
        set({ saving: false, saveFailed: false, savedRevision: revision });
      },
      markSaveFailed() {
        set({ saving: false, saveFailed: true });
      },
      markSavedLocally() {
        set({ savedLocally: true });
      },
      setIsOffline(offline) {
        set({ isOffline: offline });
      },
    };
  });

  // Inline editing on the canvas: remember the text when editing starts, sync when it ends
  // (blur, Escape, or selecting something else).
  store.subscribe((state, prev) => {
    if (state.editingElementId === prev.editingElementId) return;
    if (state.editingElementId) state.beginTextEdit(state.editingElementId);
    else state.commitTextEdit();
  });

  return store;
}

export type SyncStatus =
  'saved' | 'saved_locally' | 'offline' | 'saving' | 'unsaved' | 'error';

export function syncStatus(
  s: Pick<
    EditorState,
    'revision' | 'savedRevision' | 'saving' | 'saveFailed' | 'savedLocally' | 'isOffline'
  >,
): SyncStatus {
  if (s.saving) return 'saving';
  if (s.isOffline) return 'offline';
  if (s.saveFailed) return 'error';
  if (s.revision === s.savedRevision) return 'saved';
  if (s.savedLocally) return 'saved_locally';
  return 'unsaved';
}
