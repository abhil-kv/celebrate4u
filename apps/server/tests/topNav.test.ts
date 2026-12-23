import { describe, it, expect } from 'vitest';
import { getParticipantMonogram, hexToRgba } from '../web/components/public/TopNav';
import { adaptMetadataForTheme, isPaletteDark } from '../web/lib/theme/adaptInviteTheme';
import type { InvitationMetadata } from '@lets-celebrate/shared';

function createMockMetadata(partial?: Partial<InvitationMetadata>): InvitationMetadata {
  return {
    schemaVersion: 1,
    meta: {
      title: "Aarav & Meera's Wedding",
      templateId: 'wedding-01',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    theme: {
      palette: {
        primary: '#3B0910',
        secondary: '#C9A227',
        accent: '#F4E2B8',
        background: '#3B0910',
        surface: '#4E0E17',
        text: '#FBEFD0',
        mutedText: '#D9C089',
      },
      fontHeading: { family: 'Cinzel Decorative', source: 'google' },
      fontBody: { family: 'EB Garamond', source: 'google' },
    },
    eventData: {
      hosts: [
        { name: 'Aarav Sharma', role: 'Groom' },
        { name: 'Meera Patel', role: 'Bride' },
      ],
      schedule: [],
      rsvp: { enabled: true, fields: ['name', 'attending'] },
    },
    sections: [
      {
        id: 'sec-hero',
        type: 'hero',
        visible: true,
        aspectRatio: 1.2,
        background: { type: 'color', value: '#3B0910', overlayOpacity: 0 },
        elements: [],
      },
      {
        id: 'sec-story',
        type: 'story',
        visible: true,
        aspectRatio: 1.2,
        background: { type: 'color', value: '#3B0910', overlayOpacity: 0 },
        elements: [],
      },
    ],
    ...partial,
  };
}

describe('getParticipantMonogram', () => {
  it('extracts initials of participants from eventData.hosts separated by &', () => {
    const meta = createMockMetadata({
      eventData: {
        hosts: [
          { name: 'Aarav Sharma', role: 'Groom' },
          { name: 'Meera Patel', role: 'Bride' },
        ],
        schedule: [],
        rsvp: { enabled: true, fields: ['name'] },
      },
    });

    const result = getParticipantMonogram(meta);
    expect(result.initials).toEqual(['A', 'M']);
    expect(result.text).toBe('A & M');
  });

  it('supports 3 or more participants', () => {
    const meta = createMockMetadata({
      eventData: {
        hosts: [
          { name: 'Priya', role: 'Host' },
          { name: 'Rahul', role: 'Host' },
          { name: 'Siddharth', role: 'Host' },
        ],
        schedule: [],
        rsvp: { enabled: true, fields: ['name'] },
      },
    });

    const result = getParticipantMonogram(meta);
    expect(result.initials).toEqual(['P', 'R', 'S']);
    expect(result.text).toBe('P & R & S');
  });

  it('supports a single participant', () => {
    const meta = createMockMetadata({
      eventData: {
        hosts: [{ name: 'Rohan Verma', role: 'Celebrant' }],
        schedule: [],
        rsvp: { enabled: true, fields: ['name'] },
      },
    });

    const result = getParticipantMonogram(meta);
    expect(result.initials).toEqual(['R']);
    expect(result.text).toBe('R');
  });

  it('falls back to parsing title with & or weds or and when hosts is empty', () => {
    const metaWithAmp = createMockMetadata({
      meta: {
        title: 'Kavya & Ishan Wedding',
        templateId: 'wedding-02',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      eventData: {
        hosts: [],
        schedule: [],
        rsvp: { enabled: true, fields: ['name'] },
      },
    });

    const res1 = getParticipantMonogram(metaWithAmp);
    expect(res1.initials).toEqual(['K', 'I']);
    expect(res1.text).toBe('K & I');

    const metaWithWeds = createMockMetadata({
      meta: {
        title: 'Deepak weds Ananya',
        templateId: 'wedding-02',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      eventData: {
        hosts: [],
        schedule: [],
        rsvp: { enabled: true, fields: ['name'] },
      },
    });

    const res2 = getParticipantMonogram(metaWithWeds);
    expect(res2.initials).toEqual(['D', 'A']);
    expect(res2.text).toBe('D & A');
  });

  it('falls back to default monogram when title and hosts are empty', () => {
    const emptyMeta = createMockMetadata({
      meta: {
        title: '',
        templateId: 'wedding-01',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      eventData: {
        hosts: [],
        schedule: [],
        rsvp: { enabled: true, fields: ['name'] },
      },
    });

    const res = getParticipantMonogram(emptyMeta);
    expect(res.initials).toEqual(['L', 'C']);
    expect(res.text).toBe('L & C');
  });
});

describe('hexToRgba', () => {
  it('converts 6-digit hex colors to rgba with opacity', () => {
    expect(hexToRgba('#3B0910', 0.85)).toBe('rgba(59, 9, 16, 0.85)');
    expect(hexToRgba('#C9A227', 0.25)).toBe('rgba(201, 162, 39, 0.25)');
    expect(hexToRgba('#FFFFFF', 1)).toBe('rgba(255, 255, 255, 1)');
  });

  it('converts 3-digit hex colors to rgba with opacity', () => {
    expect(hexToRgba('#FFF', 0.5)).toBe('rgba(255, 255, 255, 0.5)');
    expect(hexToRgba('#000', 0.8)).toBe('rgba(0, 0, 0, 0.8)');
  });

  it('safely handles missing or invalid hex inputs', () => {
    expect(hexToRgba(undefined, 0.8)).toBe('rgba(255, 255, 255, 0.8)');
    expect(hexToRgba('invalid', 0.5)).toBe('invalid');
  });
});

describe('adaptMetadataForTheme', () => {
  it('correctly detects dark vs light palettes', () => {
    expect(isPaletteDark({ background: '#3B0910' } as any)).toBe(true);
    expect(isPaletteDark({ background: '#0F1B3D' } as any)).toBe(true);
    expect(isPaletteDark({ background: '#FAF7F2' } as any)).toBe(false);
    expect(isPaletteDark({ background: '#FFFFFF' } as any)).toBe(false);
  });

  it('keeps dark metadata unchanged when target theme is dark', () => {
    const meta = createMockMetadata();
    const adapted = adaptMetadataForTheme(meta, 'dark');
    expect(adapted).toBe(meta);
    expect(adapted.theme.palette.background).toBe('#3B0910');
  });

  it('adapts dark metadata into light palette when target theme is light', () => {
    const meta = createMockMetadata();
    const adapted = adaptMetadataForTheme(meta, 'light');
    expect(adapted.theme.palette.background).toBe('#FAF7F2');
    expect(adapted.theme.palette.text).toBe('#2D2622');
    expect(adapted.sections[0].background.value).toBe('#FAF7F2');
  });

  it('adapts light metadata into dark palette when target theme is dark', () => {
    const lightMeta = createMockMetadata({
      theme: {
        palette: {
          primary: '#5F7A61',
          secondary: '#A3B899',
          accent: '#C9A66B',
          background: '#FAF7F0',
          surface: '#F0ECE0',
          text: '#2F3A30',
          mutedText: '#6B7468',
        },
        fonts: {
          heading: { family: 'Cinzel Decorative', source: 'google' } as any,
          body: { family: 'EB Garamond', source: 'google' } as any,
        },
      },
      sections: [
        {
          id: 'sec-hero',
          type: 'hero',
          visible: true,
          aspectRatio: 1.2,
          background: { type: 'color', value: '#FAF7F0', overlayOpacity: 0 },
          elements: [
            {
              id: 'el-title',
              kind: 'text',
              slot: 'hero.title',
              layout: { x: 0, y: 0, width: 100, height: 20 },
              style: { color: '#2F3A30' },
              editable: { text: true },
              text: { value: 'Welcome' },
            },
          ],
        },
      ],
    });

    const adapted = adaptMetadataForTheme(lightMeta, 'dark');
    expect(adapted.theme.palette.background).toBe('#121110');
    expect(adapted.theme.palette.text).toBe('#F5EFE6');
    expect(adapted.sections[0].background.value).toBe('#121110');
    expect(adapted.sections[0].elements[0].style?.color).toBe('#F5EFE6');
  });
});
