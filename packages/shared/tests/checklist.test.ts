import { describe, expect, it } from 'vitest';
import {
  buildChecklist,
  contrastRatio,
  imageAlt,
  looksLikePlaceholder,
  parseHexColor,
  requiredContrast,
  summarizeChecklist,
  type InvitationMetadata,
} from '../src';
import { makeMetadata } from './fixtures';

describe('contrast', () => {
  it('parses hex colours of every length', () => {
    expect(parseHexColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseHexColor('#000000')).toEqual({ r: 0, g: 0, b: 0, a: 1 });
    expect(parseHexColor('#ff000080')?.a).toBeCloseTo(0.5, 1);
    expect(parseHexColor('red')).toBeNull();
    expect(parseHexColor('#12345')).toBeNull();
  });

  it('matches the WCAG reference ratios', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    // #777 on white is the classic ~4.48:1 borderline case.
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 1);
  });

  it('accounts for element opacity and a dark overlay', () => {
    const solid = contrastRatio('#000000', '#ffffff') as number;
    expect(contrastRatio('#000000', '#ffffff', 0.5) as number).toBeLessThan(solid);
    // White text on a white section is unreadable until a dark overlay is applied.
    expect(contrastRatio('#ffffff', '#ffffff', 1, 0) as number).toBeCloseTo(1, 5);
    expect(contrastRatio('#ffffff', '#ffffff', 1, 0.8) as number).toBeGreaterThan(7);
  });

  it('returns null for colours it cannot read', () => {
    expect(contrastRatio('nope', '#fff')).toBeNull();
  });

  it('uses the relaxed threshold only for large text', () => {
    expect(requiredContrast(16, 400)).toBe(4.5);
    expect(requiredContrast(24, 400)).toBe(3);
    expect(requiredContrast(19, 700)).toBe(3);
    expect(requiredContrast(19, 400)).toBe(4.5);
  });
});

describe('looksLikePlaceholder', () => {
  it.each([
    'Your Name Here',
    'your name here',
    'Enter name here',
    'Lorem ipsum dolor sit amet',
    '[Name]',
    '[Your Venue]',
    '{{hostName}}',
    'TBD',
    'xxx',
  ])('flags %s', (text) => {
    expect(looksLikePlaceholder(text)).toBe(true);
  });

  it.each([
    'Priya & Rahul',
    'Join us here at the garden',
    'The venue is TBD by the lake', // only a bare "TBD" counts
    'Rahul Name',
    'Save the date',
  ])('leaves %s alone', (text) => {
    expect(looksLikePlaceholder(text)).toBe(false);
  });
});

/** A fixture with everything filled in properly. */
function clean(): InvitationMetadata {
  const m = makeMetadata();
  m.eventData.date = '2999-01-01';
  return m;
}

const codes = (m: InvitationMetadata, opts = {}) =>
  buildChecklist(m, { today: '2026-01-01', ...opts }).map((i) => i.code);

describe('buildChecklist', () => {
  it('passes a complete invitation', () => {
    const items = buildChecklist(clean(), { today: '2026-01-01' });
    expect(items).toEqual([]);
    expect(summarizeChecklist(items)).toEqual({
      errors: 0,
      warnings: 0,
      canPublish: true,
    });
  });

  it('requires a title, a host and a date, pointing at the event tab', () => {
    const m = clean();
    m.meta.title = '  ';
    m.eventData.hosts = [{ name: ' ' }];
    delete m.eventData.date;
    const items = buildChecklist(m, { today: '2026-01-01' });
    expect(items.map((i) => i.code).sort()).toEqual(['date', 'hosts', 'title']);
    expect(items.every((i) => i.severity === 'error' && i.target?.tab === 'event')).toBe(
      true,
    );
    expect(summarizeChecklist(items).canPublish).toBe(false);
  });

  it('only asks for a venue when a venue section is shown', () => {
    const m = clean();
    m.eventData.venue = { name: '', address: '' };
    expect(codes(m)).toEqual([]);
    m.sections.push({
      ...m.sections[1],
      id: 'sec_venue',
      type: 'venue',
      elements: [],
    });
    expect(codes(m)).toEqual(['venue']);
    m.sections[m.sections.length - 1].visible = false;
    expect(codes(m)).toEqual([]);
  });

  it('warns, without blocking, when the date has passed', () => {
    const m = clean();
    m.eventData.date = '2025-12-31';
    const items = buildChecklist(m, { today: '2026-01-01' });
    expect(items.map((i) => i.code)).toEqual(['datePast']);
    expect(summarizeChecklist(items)).toMatchObject({ canPublish: true, warnings: 1 });
  });

  it('does not flag photos without alt text', () => {
    const m = clean();
    m.sections[0].elements[1].image!.alt = '   ';
    expect(codes(m)).toEqual([]);
    m.sections[0].elements[1].image!.alt = '';
    expect(codes(m)).toEqual([]);
  });

  it('falls back to the default alt text "image" when a photo has no description', () => {
    expect(imageAlt('')).toBe('image');
    expect(imageAlt('   ')).toBe('image');
    expect(imageAlt(undefined)).toBe('image');
    expect(imageAlt(null)).toBe('image');
    expect(imageAlt(' The couple ')).toBe('The couple');
  });

  it('flags placeholder text on the canvas and in event data', () => {
    const m = clean();
    m.sections[0].elements[0].text!.value = 'Your Name Here';
    m.eventData.venue = { name: '[Venue]', address: '1 MG Road' };
    const found = buildChecklist(m, { today: '2026-01-01' }).filter(
      (i) => i.code === 'placeholder',
    );
    expect(found.map((i) => i.id).sort()).toEqual([
      'placeholder:el_title',
      'placeholder:venueName',
    ]);
  });

  describe('against the template defaults', () => {
    it('reports sample hosts and venue that were never replaced', () => {
      const m = clean();
      const found = codes(m, { defaults: makeMetadata() });
      expect(found).toContain('sampleHosts');
      expect(found).toContain('sampleVenue');
    });

    it('is satisfied once the hosts and venue are replaced', () => {
      const m = clean();
      m.eventData.hosts = [{ name: 'Asha' }, { name: 'Dev' }];
      m.eventData.venue = { name: 'Rose Garden', address: '5 Lake Road' };
      m.sections[0].elements[0].text!.value = 'Asha & Dev';
      m.meta.title = 'Asha & Dev';
      expect(codes(m, { defaults: makeMetadata() })).toEqual([]);
    });

    it('finds sample names left behind in unbound text', () => {
      const m = clean();
      m.eventData.hosts = [{ name: 'Asha' }, { name: 'Dev' }];
      m.eventData.venue = { name: 'Rose Garden', address: '5 Lake Road' };
      m.meta.title = 'Asha & Dev';
      m.sections[0].elements[0].text!.value = 'Priya and Dev invite you to Grand Palace';
      const found = buildChecklist(m, {
        today: '2026-01-01',
        defaults: makeMetadata(),
      }).filter((i) => i.code === 'sampleText');
      expect(found).toHaveLength(1);
      expect(found[0].severity).toBe('warning');
      expect(found[0].target).toEqual({ sectionId: 'sec_hero', elementId: 'el_title' });
    });

    it('does not mistake a longer venue name for the sample venue', () => {
      const m = clean();
      m.eventData.hosts = [{ name: 'Asha' }, { name: 'Dev' }];
      m.eventData.venue = { name: 'Grand Palace Annexe', address: '5 Lake Road' };
      m.meta.title = 'Asha & Dev';
      m.sections[0].elements[0].text!.value = 'Join us at Grand Palace Annexe';
      expect(codes(m, { defaults: makeMetadata() })).toEqual([]);
    });

    it('does not flag a name the user chose that happens to match a sample name', () => {
      const m = clean();
      m.eventData.hosts = [{ name: 'Priya Rao' }, { name: 'Dev' }];
      m.eventData.venue = { name: 'Rose Garden', address: '5 Lake Road' };
      m.meta.title = 'Priya & Dev';
      m.sections[0].elements[0].text!.value = 'Priya & Dev';
      expect(codes(m, { defaults: makeMetadata() })).toEqual([]);
    });
  });

  describe('readability', () => {
    it('warns about low-contrast text on a solid section', () => {
      const m = clean();
      m.sections[0].elements[0].style!.color = '#7a1f2b'; // same as the section colour
      const found = buildChecklist(m, { today: '2026-01-01' }).filter(
        (i) => i.code === 'contrast',
      );
      expect(found).toHaveLength(1);
      expect(found[0]).toMatchObject({
        severity: 'warning',
        target: { sectionId: 'sec_hero', elementId: 'el_title' },
      });
    });

    it('judges gradients by their worst colour stop', () => {
      const m = clean();
      const footer = m.sections[1];
      footer.elements = [
        {
          ...m.sections[0].elements[0],
          id: 'el_foot',
          layout: { ...m.sections[0].elements[0].layout, y: 5 },
          style: { color: '#3d0f15', fontSize: 16 },
        },
      ];
      expect(codes(m)).toContain('contrast');
    });

    it('accepts the 3:1 threshold for large text', () => {
      const m = clean();
      // #777 on white is ~4.5:1 in the borderline; use a colour that is ~3.5:1.
      m.sections[0].background = { type: 'color', value: '#ffffff', overlayOpacity: 0 };
      m.sections[0].elements[0].style = { color: '#949494', fontSize: 48 };
      expect(codes(m)).toEqual([]);
      m.sections[0].elements[0].style = { color: '#949494', fontSize: 14 };
      expect(codes(m)).toEqual(['contrast']);
    });

    it('does not judge text that sits on a photo', () => {
      const m = clean();
      m.sections[0].elements[0].style!.color = '#7a1f2b';
      m.sections[0].elements[0].layout = {
        x: 25,
        y: 10,
        w: 50,
        h: 45,
        z: 2,
        rotation: 0,
      };
      expect(codes(m)).toEqual([]);
    });

    it('skips the "Made with" watermark and hidden text', () => {
      const m = clean();
      const el = m.sections[0].elements[0];
      el.style!.color = '#7a1f2b';
      el.slot = 'footer.watermark';
      expect(codes(m)).toEqual([]);
      delete el.slot;
      el.style!.opacity = 0;
      expect(codes(m)).toEqual([]);
    });
  });
});
