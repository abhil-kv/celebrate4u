'use client';

// PublicInvitationShell — wraps the TemplateRenderer on the public page.
// Adds the envelope reveal animation, background music player, share strip, and
// fires the fire-and-forget view POST once on mount.
// The TemplateRenderer itself is heavy with its font loader, so this is a thin
// client component that defers to the server-rendered content wherever possible.

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Device, InvitationMetadata } from '@lets-celebrate/shared';
import { TemplateRenderer } from '@/components/template/TemplateRenderer';
import { TopNav } from './TopNav';
import { adaptMetadataForTheme } from '@/lib/theme/adaptInviteTheme';
import { EnvelopeReveal } from './EnvelopeReveal';
import { MusicPlayer } from './MusicPlayer';
import { ShareStrip } from './ShareStrip';
import { Countdown } from './Countdown';
import { AddToCalendar } from './AddToCalendar';
import { MapsLinks } from './MapsLinks';
import { zonedDateTimeToIso } from '@/lib/zonedTime';
import { useInviteLocale } from './InviteLocaleProvider';

interface PublicInvitationShellProps {
  metadata: InvitationMetadata;
  hash: string;
  appBaseUrl: string;
}

/** Detect the real device from the browser UA — used to pick the right layout breakpoint. */
function detectDevice(): Device {
  const ua = navigator.userAgent;
  const isTablet =
    /iPad|Android(?!.*Mobile)|Tablet/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isTablet) return 'tablet';
  if (/Mobi|iPhone|iPod|Android.*Mobile/i.test(ua)) return 'mobile';
  return 'desktop';
}

export function PublicInvitationShell({
  metadata,
  hash,
  appBaseUrl,
}: PublicInvitationShellProps) {
  const { s, theme: inviteTheme } = useInviteLocale();
  const [revealed, setRevealed] = useState(false);
  // Start as 'desktop' (SSR-safe); swap to real device after hydration.
  const [device, setDevice] = useState<Device>('desktop');
  const viewFired = useRef(false);

  useEffect(() => {
    setDevice(detectDevice());
  }, []);

  // Fire-and-forget view POST once the component mounts (never blocks render).
  useEffect(() => {
    if (viewFired.current) return;
    viewFired.current = true;
    fetch(`/api/public/invitations/${hash}/view`, {
      method: 'POST',
      credentials: 'same-origin',
    }).catch(() => undefined);
  }, [hash]);

  const adaptedMetadata = useMemo(
    () => adaptMetadataForTheme(metadata, inviteTheme),
    [metadata, inviteTheme],
  );

  const invUrl = `${appBaseUrl}/i/${hash}`;
  const { eventData, music, meta } = adaptedMetadata;

  const targetIso = eventData.date
    ? zonedDateTimeToIso(eventData.date, eventData.time ?? '00:00', eventData.timezone)
    : undefined;

  return (
    <>
      {!revealed && <EnvelopeReveal onDone={() => setRevealed(true)} />}

      {/* Top Navigation */}
      {revealed && <TopNav metadata={adaptedMetadata} />}

      {/* Main invitation content */}
      <main
        id="invitation-content"
        className={`transition-opacity duration-700 pt-14 md:pt-16 ${revealed ? 'opacity-100' : 'opacity-0'}`}
        aria-label={meta.title || s.invitation}
      >
        {/*
         * TemplateRenderer applies maxWidth + margin:0 auto via inline style on ThemeProvider.
         * We override both here so the invitation fills the full viewport width.
         * The template CSS inside is already responsive — device prop just activates
         * the correct mobile/tablet/desktop breakpoint overrides.
         */}
        <div style={{ display: 'contents' }}>
          <TemplateRenderer
            metadata={adaptedMetadata}
            mode="view"
            device={device}
            fitToViewport
            style={{ maxWidth: '100%', width: '100%', margin: 0 }}
          />
        </div>

        {/* ── Extras strip ───────────────────────────────────────────────── */}
        <section
          aria-label={s.eventActions}
          className="mx-auto max-w-xl space-y-5 px-4 py-8"
        >
          {/* Countdown */}
          {targetIso && (
            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
                {s.countingDown}
              </h2>
              <Countdown targetIso={targetIso} />
            </div>
          )}

          {/* Add to Calendar */}
          {eventData.date && (
            <div>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-500">
                {s.saveTheDate}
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
                {s.venue}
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
              {s.shareInvitation}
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
