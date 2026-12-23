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
  const { music, meta } = adaptedMetadata;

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
            shareUrl={invUrl}
            style={{ maxWidth: '100%', width: '100%', margin: 0 }}
          />
        </div>
      </main>

      {/* Background music (fixed overlay button, never autoplay) */}
      {music && revealed && (
        <MusicPlayer url={music.url} title={music.title} loop={music.loop} />
      )}
    </>
  );
}
