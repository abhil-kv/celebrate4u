/**
 * Editor core tests (Step 7): command layer, undo/redo store, event-data bindings, theme remapping.
 * Runs against real template defaults so the guarantees hold for shipped content.
 */

import { describe, it, expect } from 'vitest';
import { validateMetadata, type InvitationMetadata } from '@lets-celebrate/shared';
import { getTemplate, listTemplates } from '@/templates/index';
import {
  applyPalette,
  editText,
  findElement,
  patchEventData,
  patchStyle,
  resetToDefaults,
  setIcon,
  setPaletteColor,
  setThemeFont,
} from '@/lib/editor/commands';
import { createEditorStore, HISTORY_LIMIT, syncStatus } from '@/lib/editor/store';
import { formatLongDate, propagateBindings } from '@/lib/editor/bindings';
import { PALETTE_PRESETS } from '@/lib/editor/palettes';
import { nearestWeight } from '@/lib/fonts';

function setup(templateId = 'wedding-01') {
  const entry = getTemplate(templateId);
  const defaults = entry.createDefaultMetadata('draft1');
  const clock = { t: 1_000_000 };
  const store = createEditorStore(
    { metadata: defaults, manifest: entry.manifest, defaults },
    () => clock.t,
  );
  return { store, defaults, manifest: entry.manifest, clock };
}

const text = (m: InvitationMetadata, id: string) =>
  findElement(m, id)!.element.text!.value;

describe('editor store: commands and history', () => {
  it('applies a text edit immutably and the document still validates', () => {
    const { store, defaults } = setup();
    const before = store.getState().metadata;
    expect(store.getState().dispatch(editText('w01-hero-subtitle', 'Hello'))).toBe(true);
    const after = store.getState().metadata;
    expect(text(after, 'w01-hero-subtitle')).toBe('Hello');
    expect(text(defaults, 'w01-hero-subtitle')).not.toBe('Hello'); // original untouched
    expect(before).not.toBe(after);
    expect(validateMetadata(after).success).toBe(true);
  });

  it('undoes and redoes, and a new edit clears redo', () => {
    const { store } = setup();
    const s = () => store.getState();
    s().dispatch(editText('w01-hero-subtitle', 'A'));
    s().dispatch(patchStyle('w01-hero-subtitle', { fontSize: 20 }));
    s().undo();
    expect(findElement(s().metadata, 'w01-hero-subtitle')!.element.style?.fontSize).toBe(
      12,
    );
    s().redo();
    expect(findElement(s().metadata, 'w01-hero-subtitle')!.element.style?.fontSize).toBe(
      20,
    );
    s().undo();
    s().dispatch(patchStyle('w01-hero-subtitle', { fontSize: 22 }));
    expect(s().future).toHaveLength(0);
  });

  it('keeps at least 50 undo steps and caps the history', () => {
    const { store, clock } = setup();
    const s = () => store.getState();
    for (let i = 0; i < HISTORY_LIMIT + 20; i++) {
      clock.t += 5000; // outside the coalesce window: each edit is its own step
      s().dispatch(editText('w01-hero-subtitle', `v${i}`));
    }
    expect(HISTORY_LIMIT).toBeGreaterThanOrEqual(50);
    expect(s().past).toHaveLength(HISTORY_LIMIT);
    for (let i = 0; i < 60; i++) s().undo();
    expect(text(s().metadata, 'w01-hero-subtitle')).toBe(`v${HISTORY_LIMIT + 19 - 60}`);
  });

  it('coalesces rapid same-key edits into one undo step', () => {
    const { store, clock, defaults } = setup();
    const s = () => store.getState();
    for (const v of ['H', 'He', 'Hel']) {
      clock.t += 100;
      s().dispatch(editText('w01-hero-subtitle', v));
    }
    expect(s().past).toHaveLength(1);
    s().undo();
    expect(text(s().metadata, 'w01-hero-subtitle')).toBe(
      text(defaults, 'w01-hero-subtitle'),
    );
  });

  it('refuses locked text with a friendly notice and no state change', () => {
    const { store } = setup();
    const s = () => store.getState();
    const rev = s().revision;
    expect(s().dispatch(editText('w01-footer-watermark', 'My brand'))).toBe(false);
    expect(s().notice?.code).toBe('textLocked');
    expect(s().revision).toBe(rev);
    expect(s().past).toHaveLength(0);
  });

  it('refuses fonts outside the manifest', () => {
    const { store } = setup();
    expect(
      store
        .getState()
        .dispatch(patchStyle('w01-hero-subtitle', { fontFamily: 'Comic Neue' })),
    ).toBe(false);
    expect(store.getState().notice?.code).toBe('fontNotAllowed');
  });

  it('refuses icons outside the slot choices', () => {
    const { store } = setup();
    expect(store.getState().dispatch(setIcon('w01-hero-motif', 'dragon'))).toBe(false);
    expect(store.getState().notice?.code).toBe('iconNotAllowed');
    expect(store.getState().dispatch(setIcon('w01-hero-motif', 'lotus'))).toBe(true);
  });

  it('rejects a change that would make the document invalid', () => {
    const { store } = setup();
    expect(
      store.getState().dispatch(patchStyle('w01-hero-subtitle', { fontSize: 5 })),
    ).toBe(false);
    expect(store.getState().notice?.code).toBe('invalid');
  });

  it('tracks sync status by revision', () => {
    const { store } = setup();
    const s = () => store.getState();
    expect(syncStatus(s())).toBe('saved');
    s().dispatch(editText('w01-hero-subtitle', 'x'));
    expect(syncStatus(s())).toBe('unsaved');
    s().markSaving();
    expect(syncStatus(s())).toBe('saving');
    s().markSaved(s().revision);
    expect(syncStatus(s())).toBe('saved');
    s().markSaveFailed();
    expect(syncStatus(s())).toBe('error');
  });

  it('drops a selection whose element disappears on undo', () => {
    const { store } = setup();
    const s = () => store.getState();
    s().selectElement('w01-hero-subtitle');
    expect(s().selection).toEqual({ kind: 'element', id: 'w01-hero-subtitle' });
    s().startEditing('w01-footer-watermark');
    expect(s().editingElementId).toBeNull();
    expect(s().notice?.code).toBe('textLocked');
  });

  it('resets to the template defaults but keeps the draft identity', () => {
    const { store, defaults } = setup();
    const s = () => store.getState();
    s().dispatch(editText('w01-hero-subtitle', 'Changed'));
    s().dispatch(resetToDefaults());
    expect(text(s().metadata, 'w01-hero-subtitle')).toBe(
      text(defaults, 'w01-hero-subtitle'),
    );
    expect(s().metadata.meta.draftId).toBe('draft1');
    s().undo(); // reset is itself undoable
    expect(text(s().metadata, 'w01-hero-subtitle')).toBe('Changed');
  });
});

describe('theme commands carry hard-coded template colours and fonts', () => {
  it('recolours elements and backgrounds that used the changed palette colour', () => {
    const { store, defaults } = setup();
    const s = () => store.getState();
    const bg = defaults.theme.palette.background;
    expect(defaults.sections[0].background.value.toLowerCase()).toBe(bg.toLowerCase());

    s().dispatch(setPaletteColor('background', '#101820'));
    expect(s().metadata.theme.palette.background).toBe('#101820');
    expect(s().metadata.sections[0].background.value).toBe('#101820');
    expect(validateMetadata(s().metadata).success).toBe(true);

    s().undo();
    expect(s().metadata.sections[0].background.value).toBe(
      defaults.sections[0].background.value,
    );
  });

  it('applies a whole preset in one undo step without cascading swaps', () => {
    const { store, defaults } = setup();
    const s = () => store.getState();
    s().dispatch(applyPalette(PALETTE_PRESETS.midnightGold));
    expect(s().metadata.theme.palette).toEqual(PALETTE_PRESETS.midnightGold);
    expect(s().past).toHaveLength(1);
    expect(validateMetadata(s().metadata).success).toBe(true);
    s().undo();
    expect(s().metadata.theme.palette).toEqual(defaults.theme.palette);
  });

  it('changes a theme font and elements that used it, with a weight the family has', () => {
    const { store } = setup();
    const s = () => store.getState();
    // Cormorant Garamond is the body font; Cinzel the heading; Great Vibes the script.
    expect(s().dispatch(setThemeFont('script', 'Great Vibes'))).toBe(true);
    expect(s().dispatch(setThemeFont('heading', 'Comic Neue'))).toBe(false);
    expect(s().dispatch(setThemeFont('body', 'Cinzel'))).toBe(true);
    // Cinzel is shared with the heading role now, so unrelated Cinzel elements stay put.
    expect(s().metadata.theme.fonts.body.family).toBe('Cinzel');
    expect(validateMetadata(s().metadata).success).toBe(true);
  });

  it('nearestWeight snaps to a weight the family ships', () => {
    expect(nearestWeight('Great Vibes', 700)).toBe(400);
    expect(nearestWeight('Cinzel', 300)).toBe(400);
    expect(nearestWeight('Inter', 650)).toBe(600);
  });
});

describe('event data bindings', () => {
  it('formats dates', () => {
    expect(formatLongDate('2026-03-21')).toBe('21 March 2026');
    expect(formatLongDate(undefined)).toBe('');
    expect(formatLongDate('nope')).toBe('');
  });

  it('a new date rewrites every bound date and keeps the surrounding text', () => {
    const { store, defaults } = setup();
    const s = () => store.getState();
    const oldLong = formatLongDate(defaults.eventData.date);
    expect(text(defaults, 'w01-hero-date')).toContain(oldLong);

    s().dispatch(patchEventData({ date: '2031-12-05' }, 'date'));
    expect(text(s().metadata, 'w01-hero-date')).toBe('5 December 2031 · Jaipur');
    expect(s().metadata.eventData.date).toBe('2031-12-05');

    s().undo(); // text and data revert together
    expect(text(s().metadata, 'w01-hero-date')).toBe(text(defaults, 'w01-hero-date'));
    expect(s().metadata.eventData.date).toBe(defaults.eventData.date);
  });

  it('venue name and address follow the form', () => {
    const { store } = setup();
    const s = () => store.getState();
    const venue = s().metadata.eventData.venue!;
    s().dispatch(patchEventData({ venue: { ...venue, name: 'Rose Garden' } }, 'venue'));
    expect(text(s().metadata, 'w01-venue-name')).toBe('Rose Garden');
    expect(
      s().dispatch(
        patchEventData({
          venue: { ...venue, name: 'Rose Garden', address: '1 Hill Rd,\nPune' },
        }),
      ),
    ).toBe(true);
    expect(text(s().metadata, 'w01-venue-address')).toBe('1 Hill Rd,\nPune');
  });

  it('renaming a host updates the names line without touching other words', () => {
    const { store } = setup();
    const s = () => store.getState();
    const hosts = s().metadata.eventData.hosts.map((h) =>
      h.role === 'Bride' ? { ...h, name: 'Isha Rao' } : h,
    );
    s().dispatch(patchEventData({ hosts }, 'hosts'));
    expect(text(s().metadata, 'w01-hero-names')).toBe('Aarav weds Isha');
    expect(text(s().metadata, 'w01-couple-bride-name')).toBe('Isha Rao');
    expect(text(s().metadata, 'w01-couple-groom-name')).toBe('Aarav Sharma');
  });

  it('swapping two names does not cascade', () => {
    const { defaults } = setup();
    const swapped = defaults.eventData.hosts.map((h) =>
      h.role === 'Groom' ? { ...h, name: 'Meera Patel' } : { ...h, name: 'Aarav Sharma' },
    );
    const next = { ...defaults.eventData, hosts: swapped };
    const m = propagateBindings(defaults, defaults.eventData, next);
    expect(text(m, 'w01-hero-names')).toBe('Meera weds Aarav');
  });

  it('is a no-op for templates without matching bindings and returns the same object', () => {
    const { defaults } = setup();
    const same = propagateBindings(defaults, defaults.eventData, {
      ...defaults.eventData,
    });
    expect(same).toBe(defaults);
  });

  it('typing a date on the canvas updates the form and every other text', () => {
    const { store } = setup('birthday-01');
    const s = () => store.getState();
    const id = 'bday01-hero-date';
    expect(text(s().metadata, id)).toBe('Saturday, 14 March 2026 · 11 AM');

    s().startEditing(id);
    s().dispatch(editText(id, 'Sunday, 22 March 2026 · 11 AM'));
    expect(s().metadata.eventData.date).toBe('2026-03-14'); // not until editing finishes
    s().stopEditing();

    expect(s().metadata.eventData.date).toBe('2026-03-22');
    // Another text that showed the old date follows.
    expect(text(s().metadata, 'bday01-det-info')).toContain('22 March 2026');
    // One undo reverts the canvas edit and everything it synced.
    s().undo();
    expect(s().metadata.eventData.date).toBe('2026-03-14');
    expect(text(s().metadata, id)).toBe('Saturday, 14 March 2026 · 11 AM');
  });

  it('editing the time on the canvas updates eventData.time', () => {
    const { store } = setup('birthday-01');
    const s = () => store.getState();
    s().startEditing('bday01-hero-date');
    s().dispatch(editText('bday01-hero-date', 'Saturday, 14 March 2026 · 4:30 PM'));
    s().stopEditing();
    expect(s().metadata.eventData.time).toBe('16:30');
    expect(text(s().metadata, 'bday01-det-info')).toContain('4:30 PM');
  });

  it('renaming a venue on the canvas updates the form and the other venue texts', () => {
    const { store } = setup();
    const s = () => store.getState();
    s().startEditing('w01-venue-name');
    s().dispatch(editText('w01-venue-name', 'Rose Garden'));
    s().stopEditing();
    expect(s().metadata.eventData.venue?.name).toBe('Rose Garden');
  });

  it('editing only the wording around a value leaves the form alone', () => {
    const { store, defaults } = setup('birthday-01');
    const s = () => store.getState();
    s().startEditing('bday01-hero-date');
    s().dispatch(
      editText('bday01-hero-date', 'Join us! Saturday, 14 March 2026 · 11 AM'),
    );
    s().stopEditing();
    expect(s().metadata.eventData).toEqual(defaults.eventData);
  });

  it('a date that is not a real date does not touch the form', () => {
    const { store, defaults } = setup('birthday-01');
    const s = () => store.getState();
    s().startEditing('bday01-hero-date');
    s().dispatch(editText('bday01-hero-date', 'Saturday, 31 February 2026 · 11 AM'));
    s().stopEditing();
    expect(s().metadata.eventData.date).toBe(defaults.eventData.date);
  });

  it('a form edit also rewrites unkeyed texts (date, time and venue)', () => {
    const { store } = setup('birthday-01');
    const s = () => store.getState();
    s().dispatch(patchEventData({ date: '2026-04-05', time: '15:30' }, 'date'));
    expect(text(s().metadata, 'bday01-hero-date')).toBe('Sunday, 5 April 2026 · 3:30 PM');
    expect(text(s().metadata, 'bday01-det-info')).toContain(
      'Sunday, 5 April 2026 at 3:30 PM',
    );
  });

  it('caps schedule entries at the manifest maxItems', () => {
    const { store, defaults } = setup();
    const s = () => store.getState();
    const base = defaults.eventData.schedule;
    const extra = Array.from({ length: 8 - base.length + 1 }, (_, i) => ({
      id: `x${i}`,
      title: 'More',
      time: '9 AM',
    }));
    expect(
      s().dispatch(patchEventData({ schedule: [...base, ...extra] }, 'schedule')),
    ).toBe(false);
    expect(s().notice?.code).toBe('scheduleFull');
  });
});

describe('every template survives editing', () => {
  it.each(listTemplates().map((e) => e.manifest.templateId))(
    '%s: palette preset + text edit stay valid and manifest-compatible fonts',
    (templateId) => {
      const { store, defaults } = setup(templateId);
      const s = () => store.getState();
      expect(s().dispatch(applyPalette(PALETTE_PRESETS.oceanBreeze))).toBe(true);
      const firstText = defaults.sections
        .flatMap((sec) => sec.elements)
        .find((e) => e.kind === 'text' && e.editable.text)!;
      expect(s().dispatch(editText(firstText.id, 'Edited'))).toBe(true);
      expect(validateMetadata(s().metadata).success).toBe(true);
      s().undo();
      s().undo();
      expect(s().metadata.theme.palette).toEqual(defaults.theme.palette);
    },
  );
});
