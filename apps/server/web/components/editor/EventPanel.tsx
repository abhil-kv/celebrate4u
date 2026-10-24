'use client';

// Event details tab: one structured form. Bound texts on the canvas follow these values.

import { useEffect, useId, useMemo, useState } from 'react';
import { RSVP_FIELDS, type EventData } from '@lets-celebrate/shared';
import { MAX_SCHEDULE_ITEMS, patchEventData, setTitle } from '@/lib/editor/commands';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';
import { Group, SelectField, TextField } from './controls';

const MAX_HOSTS = 20;
const MAP_URL_RE = /^https:\/\/[^\s]+$/;

const FALLBACK_ZONES = [
  'UTC',
  'Asia/Kolkata',
  'Asia/Dubai',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Los_Angeles',
];

function timeZones(current: string | undefined): string[] {
  let zones: string[] = FALLBACK_ZONES;
  try {
    const list = (
      Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf?.('timeZone');
    if (list?.length) zones = list;
  } catch {
    // Older browsers: use the short list.
  }
  return current && !zones.includes(current) ? [current, ...zones] : zones;
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-xs font-medium text-red-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-red-400"
    >
      {label}
    </button>
  );
}

function AddButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-md border border-dashed border-gray-400 px-3 py-1.5 text-sm text-gray-700 hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-200"
    >
      + {label}
    </button>
  );
}

/** Map link: commits only valid https:// links (or empty, which clears it). */
function MapUrlField({
  value,
  onCommit,
}: {
  value: string;
  onCommit: (value: string | undefined) => void;
}) {
  const { s } = useEditorStrings();
  const [draft, setDraft] = useState(value);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    setDraft(value);
    setInvalid(false);
  }, [value]);

  return (
    <TextField
      label={s.venueMapUrl}
      type="url"
      value={draft}
      maxLength={2048}
      error={invalid ? s.mapUrlInvalid : null}
      onChange={(v) => {
        setDraft(v);
        const trimmed = v.trim();
        if (trimmed === '') {
          setInvalid(false);
          onCommit(undefined);
        } else if (MAP_URL_RE.test(trimmed)) {
          setInvalid(false);
          onCommit(trimmed);
        } else {
          setInvalid(true);
        }
      }}
    />
  );
}

export function EventPanel() {
  const { s } = useEditorStrings();
  const title = useEditor((st) => st.metadata.meta.title);
  const event = useEditor((st) => st.metadata.eventData);
  const manifest = useEditor((st) => st.manifest);
  const dispatch = useEditor((st) => st.dispatch);
  const rsvpId = useId();

  const update = (patch: Partial<EventData>, key?: string) =>
    dispatch(patchEventData(patch, key));

  const zones = useMemo(() => timeZones(event.timezone), [event.timezone]);
  const scheduleCap =
    manifest.sections.find((sec) => sec.type === 'schedule')?.maxItems ??
    MAX_SCHEDULE_ITEMS;
  const venue = event.venue ?? { name: '', address: '' };
  const patchVenue = (patch: Partial<typeof venue>, key: string) => {
    const next = { ...venue, ...patch };
    if (next.mapUrl === undefined) delete next.mapUrl;
    update({ venue: next }, `venue:${key}`);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-gray-400">{s.eventBoundHint}</p>

      <Group title={s.eventTitle}>
        <TextField
          label={s.eventTitle}
          value={title}
          maxLength={200}
          hint={s.eventTitleHelp}
          onChange={(v) => dispatch(setTitle(v))}
        />
      </Group>

      <Group title={s.eventHosts}>
        <ul className="space-y-3">
          {event.hosts.map((host, i) => (
            <li
              key={i}
              className="space-y-2 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
            >
              <TextField
                label={s.hostName}
                value={host.name}
                maxLength={200}
                onChange={(v) =>
                  update(
                    {
                      hosts: event.hosts.map((h, j) => (j === i ? { ...h, name: v } : h)),
                    },
                    `host:${i}:name`,
                  )
                }
              />
              <TextField
                label={s.hostRole}
                value={host.role ?? ''}
                maxLength={100}
                onChange={(v) =>
                  update(
                    {
                      hosts: event.hosts.map((h, j) =>
                        j === i ? { name: h.name, ...(v ? { role: v } : {}) } : h,
                      ),
                    },
                    `host:${i}:role`,
                  )
                }
              />
              <RemoveButton
                label={`${s.remove}: ${host.name || s.hostName}`}
                onClick={() => update({ hosts: event.hosts.filter((_, j) => j !== i) })}
              />
            </li>
          ))}
        </ul>
        <AddButton
          label={s.addHost}
          disabled={event.hosts.length >= MAX_HOSTS}
          onClick={() => update({ hosts: [...event.hosts, { name: '' }] })}
        />
      </Group>

      <Group title={s.eventWhen}>
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label={s.eventDate}
            type="date"
            value={event.date ?? ''}
            onChange={(v) => update({ date: v || undefined }, 'date')}
          />
          <TextField
            label={s.eventTime}
            type="time"
            value={event.time ?? ''}
            onChange={(v) => update({ time: v || undefined }, 'time')}
          />
        </div>
        <SelectField
          label={s.eventTimezone}
          value={event.timezone ?? ''}
          options={[
            ...(event.timezone ? [] : [{ value: '', label: s.fontNotSet }]),
            ...zones.map((z) => ({ value: z, label: z })),
          ]}
          onChange={(v) => update({ timezone: v || undefined }, 'timezone')}
        />
      </Group>

      <Group title={s.eventVenue}>
        <TextField
          label={s.venueName}
          value={venue.name}
          maxLength={200}
          onChange={(v) => patchVenue({ name: v }, 'name')}
        />
        <TextField
          label={s.venueAddress}
          value={venue.address}
          maxLength={500}
          onChange={(v) => patchVenue({ address: v }, 'address')}
        />
        <MapUrlField
          value={venue.mapUrl ?? ''}
          onCommit={(v) => patchVenue({ mapUrl: v }, 'mapUrl')}
        />
      </Group>

      <Group title={s.eventSchedule}>
        <ul className="space-y-3">
          {event.schedule.map((item, i) => (
            <li
              key={item.id}
              className="space-y-2 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
            >
              <TextField
                label={s.scheduleTitle}
                value={item.title}
                maxLength={200}
                onChange={(v) =>
                  update(
                    {
                      schedule: event.schedule.map((it, j) =>
                        j === i ? { ...it, title: v } : it,
                      ),
                    },
                    `schedule:${item.id}:title`,
                  )
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label={s.scheduleTime}
                  value={item.time}
                  maxLength={50}
                  onChange={(v) =>
                    update(
                      {
                        schedule: event.schedule.map((it, j) =>
                          j === i ? { ...it, time: v } : it,
                        ),
                      },
                      `schedule:${item.id}:time`,
                    )
                  }
                />
                <TextField
                  label={s.scheduleLocation}
                  value={item.location ?? ''}
                  maxLength={200}
                  onChange={(v) =>
                    update(
                      {
                        schedule: event.schedule.map((it, j) => {
                          if (j !== i) return it;
                          const { location: _drop, ...rest } = it;
                          void _drop;
                          return v ? { ...rest, location: v } : rest;
                        }),
                      },
                      `schedule:${item.id}:location`,
                    )
                  }
                />
              </div>
              <RemoveButton
                label={`${s.remove}: ${item.title || s.scheduleTitle}`}
                onClick={() =>
                  update({ schedule: event.schedule.filter((_, j) => j !== i) })
                }
              />
            </li>
          ))}
        </ul>
        <AddButton
          label={s.addScheduleItem}
          disabled={event.schedule.length >= scheduleCap}
          onClick={() =>
            update({
              schedule: [
                ...event.schedule,
                { id: `item-${crypto.randomUUID()}`, title: '', time: '' },
              ],
            })
          }
        />
      </Group>

      <Group title={s.eventRsvp}>
        <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
          <input
            type="checkbox"
            checked={event.rsvp.enabled}
            onChange={(e) =>
              update({ rsvp: { ...event.rsvp, enabled: e.target.checked } })
            }
            className="h-4 w-4 accent-purple-600"
          />
          {s.rsvpEnabled}
        </label>
        <TextField
          label={s.rsvpDeadline}
          type="date"
          value={event.rsvp.deadline ?? ''}
          disabled={!event.rsvp.enabled}
          onChange={(v) => {
            const { deadline: _drop, ...rest } = event.rsvp;
            void _drop;
            update({ rsvp: v ? { ...rest, deadline: v } : rest }, 'rsvp:deadline');
          }}
        />
        <fieldset disabled={!event.rsvp.enabled} className="space-y-1.5">
          <legend id={rsvpId} className="sr-only">
            {s.eventRsvp}
          </legend>
          {RSVP_FIELDS.map((f) => (
            <label
              key={f}
              className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200"
            >
              <input
                type="checkbox"
                checked={event.rsvp.fields.includes(f)}
                onChange={(e) =>
                  update({
                    rsvp: {
                      ...event.rsvp,
                      fields: e.target.checked
                        ? [...event.rsvp.fields, f]
                        : event.rsvp.fields.filter((x) => x !== f),
                    },
                  })
                }
                className="h-4 w-4 accent-purple-600"
              />
              {s.rsvpFields[f] ?? f}
            </label>
          ))}
        </fieldset>
      </Group>
    </div>
  );
}
