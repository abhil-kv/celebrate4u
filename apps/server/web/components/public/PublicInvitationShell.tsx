'use client';

// PublicInvitationShell — wraps the TemplateRenderer on the public page.
// Adds the envelope reveal animation, background music player, share strip, and
// fires the fire-and-forget view POST once on mount.
// The TemplateRenderer itself is heavy with its font loader, so this is a thin
// client component that defers to the server-rendered content wherever possible.

import { useEffect, useRef, useState } from 'react';
import type { InvitationMetadata } from '@lets-celebrate/shared';
import { TemplateRenderer } from '@/components/template/TemplateRenderer';
import { EnvelopeReveal } from './EnvelopeReveal';
import { MusicPlayer } from './MusicPlayer';
import { ShareStrip } from './ShareStrip';
import { Countdown } from './Countdown';
import { AddToCalendar } from './AddToCalendar';
import { MapsLinks } from './MapsLinks';
import { zonedDateTimeToIso } from '@/lib/zonedTime';

interface PublicInvitationShellProps {
  metadata: InvitationMetadata;
  hash: string;
  appBaseUrl: string;
}

export function PublicInvitationShell({
  metadata,
  hash,
  appBaseUrl,
}: PublicInvitationShellProps) {
  const [revealed, setRevealed] = useState(false);
  const viewFired = useRef(false);

  // Fire-and-forget view POST once the component mounts (never blocks render).
  useEffect(() => {
    if (viewFired.current) return;
    viewFired.current = true;
    fetch(`/api/public/invitations/${hash}/view`, {
      method: 'POST',
      credentials: 'same-origin',
    }).catch(() => undefined);
  }, [hash]);

  const invUrl = `${appBaseUrl}/i/${hash}`;
  const { eventData, music, meta } = metadata;

  const targetIso = eventData.date
    ? zonedDateTimeToIso(eventData.date, eventData.time ?? '00:00', eventData.timezone)
    : undefined;

  return (
    <>
      {!revealed && <EnvelopeReveal onDone={() => setRevealed(true)} />}

      {/* Main invitation content */}
      <main
        id="invitation-content"
        className={`transition-opacity duration-700 ${revealed ? 'opacity-100' : 'opacity-0'}`}
        aria-label={meta.title || 'Invitation'}
      >
        <TemplateRenderer metadata={metadata} mode="view" device="mobile" />

        {/* ── Extras strip ───────────────────────────────────────────────── */}
        <section
          aria-label="Event actions"
          className="mx-auto max-w-xl space-y-5 px-4 py-8"
        >
          {/* Countdown */}
          {targetIso && (
            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
                Counting down
              </h2>
              <Countdown targetIso={targetIso} />
            </div>
          )}

          {/* Add to Calendar */}
          {eventData.date && (
            <div>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-500">
                Save the date
              </h2>
              <AddToCalendar
                event={{
                  title: meta.title || 'Event',
                  date: eventData.date,
                  time: eventData.time,
                  timezone: eventData.timezone,
                  location: eventData.venue
                    ? `${eventData.venue.name}, ${eventData.venue.address}`
                    : undefined,
                }}
              />
            </div>
          )}

          {/* Venue / Maps */}
          {eventData.venue && (
            <div>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-500">
                Venue
              </h2>
              <p className="mb-2 text-sm text-gray-700 dark:text-gray-300">
                {eventData.venue.name}
                {eventData.venue.address && (
                  <>
                    <br />
                    <span className="text-gray-500 dark:text-gray-400">
                      {eventData.venue.address}
                    </span>
                  </>
                )}
              </p>
              <MapsLinks
                venueName={eventData.venue.name}
                address={eventData.venue.address}
                lat={eventData.venue.lat}
                lng={eventData.venue.lng}
                mapUrl={eventData.venue.mapUrl}
              />
            </div>
          )}

          {/* Share */}
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-500">
              Share this invitation
            </h2>
            <ShareStrip url={invUrl} title={meta.title} />
          </div>
        </section>
      </main>

      {/* Background music (fixed overlay button, never autoplay) */}
      {music && revealed && (
        <MusicPlayer url={music.url} title={music.title} loop={music.loop} />
      )}
    </>
  );
}
