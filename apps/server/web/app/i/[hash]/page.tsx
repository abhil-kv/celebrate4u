// apps/server/web/app/i/[hash]/page.tsx
//
// PUBLIC INVITATION PAGE — Next.js 14 Server Component (App Router).
//
// Data flow:
//   1. Express resolves /i/:hash → falls through to Next.js (server.ts).
//   2. Next calls this Server Component at request time (dynamic SSR).
//   3. We call the internal public API (`/api/public/invitations/:hash`), which
//      returns the metadata or a status string explaining why it can't be shown.
//   4. The metadata is passed to <PublicInvitationShell>, a thin client boundary
//      that mounts the TemplateRenderer, adds the envelope animation, countdown,
//      calendar links, music player and share strip.
//   5. View counting and passcode cookie verification happen entirely server-side
//      (via the API), so the public page has zero authenticated surface area.
//
// Caching:
//   • The API sets ETag + Cache-Control headers; Next's fetch() revalidates by
//     tag (`inv:<hash>`) whenever the invitation is updated or unpublished.
//   • `revalidateTag` is called from the invitations API route on update/unpublish.

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { InvitationMetadata } from '@lets-celebrate/shared';
import { PublicInvitationShell } from '@/components/public/PublicInvitationShell';
import { PasscodeGate } from '@/components/public/PasscodeGate';
import { InviteLocaleProvider } from '@/components/public/InviteLocaleProvider';
import { resolveInviteLanguage, resolveInviteTheme } from '@/lib/i18n/inviteParams';
import { inviteStrings, formatInvite } from '@/lib/i18n/inviteStrings';

// ── Types ────────────────────────────────────────────────────────────────────

type PublicApiResponse =
  | {
      status: 'ok';
      metadata: Omit<InvitationMetadata, 'privacy'> & {
        privacy: { noIndex: boolean; expiresAt?: string };
      };
      version: number;
    }
  | { status: 'not_found' | 'unpublished' | 'expired' | 'locked' | 'error' };

// ── Helpers ──────────────────────────────────────────────────────────────────

const APP_BASE_URL =
  process.env.APP_BASE_URL?.replace(/\/+$/, '') ?? 'http://localhost:3000';

async function fetchInvitation(hash: string): Promise<PublicApiResponse> {
  const url = `${APP_BASE_URL}/api/public/invitations/${hash}`;
  try {
    const res = await fetch(url, {
      // Tag for on-demand cache invalidation via revalidateTag().
      next: { tags: [`inv:${hash}`] },
      // The API sets its own Cache-Control; Next will honour it.
      cache: 'no-store',
    });
    if (!res.ok) return { status: 'not_found' };
    return (await res.json()) as PublicApiResponse;
  } catch {
    return { status: 'not_found' };
  }
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// ── generateMetadata ─────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ hash: string }>;
  searchParams: SearchParams;
}): Promise<Metadata> {
  const { hash } = await params;
  const sp = await searchParams;
  const s = inviteStrings[resolveInviteLanguage(sp.lang)];
  const data = await fetchInvitation(hash);

  if (data.status !== 'ok') {
    return { title: "Let's Celebrate", robots: { index: false } };
  }

  const { metadata } = data;
  const title = metadata.seo?.ogTitle || metadata.meta.title || s.youreInvited;
  const description =
    metadata.seo?.ogDescription ||
    (metadata.eventData.venue
      ? formatInvite(s.joinUsAt, { venue: metadata.eventData.venue.name })
      : s.specialInvitation);
  const ogImage = metadata.seo?.ogImage?.url;
  // lang/theme are presentation-only; every variant shares one canonical URL.
  const canonical = `${APP_BASE_URL}/i/${hash}`;
  const noIndex = metadata.privacy?.noIndex ?? false;

  return {
    title,
    description,
    alternates: { canonical },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      ...(ogImage
        ? { images: [{ url: ogImage, width: 1200, height: 630, alt: title }] }
        : {}),
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function PublicInvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ hash: string }>;
  searchParams: SearchParams;
}) {
  const { hash } = await params;
  const sp = await searchParams;
  // Missing or unsupported values fall back to English / light.
  const lang = resolveInviteLanguage(sp.lang);
  const theme = resolveInviteTheme(sp.theme);
  const s = inviteStrings[lang];
  const data = await fetchInvitation(hash);

  // ── Edge states ─────────────────────────────────────────────────────────────
  if (data.status === 'not_found') {
    notFound();
  }

  if (data.status === 'unpublished' || data.status === 'expired') {
    return (
      <InviteLocaleProvider lang={lang} theme={theme}>
        <main className="flex min-h-dvh flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
          <div className="max-w-sm text-center">
            <span className="text-5xl" aria-hidden="true">
              {data.status === 'expired' ? '⌛' : '📭'}
            </span>
            <h1 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
              {data.status === 'expired' ? s.expiredTitle : s.unavailableTitle}
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {data.status === 'expired' ? s.expiredBody : s.unavailableBody}
            </p>
          </div>
        </main>
      </InviteLocaleProvider>
    );
  }

  if (data.status === 'locked') {
    return (
      <InviteLocaleProvider lang={lang} theme={theme}>
        <PasscodeGate hash={hash} />
      </InviteLocaleProvider>
    );
  }

  if (data.status === 'error') {
    return (
      <InviteLocaleProvider lang={lang} theme={theme}>
        <main className="flex min-h-dvh flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
          <p className="text-sm text-gray-600 dark:text-gray-400">{s.loadError}</p>
        </main>
      </InviteLocaleProvider>
    );
  }

  // ── Happy path ───────────────────────────────────────────────────────────────
  // TypeScript narrowing: after all the non-'ok' branches above, data must be 'ok'.
  if (data.status !== 'ok') return null;
  const { metadata } = data;

  // Hero image: first image element in the first visible section (for link preload).
  const heroSection = metadata.sections.find((s: { visible: boolean }) => s.visible);
  const heroImage = (
    heroSection?.elements as Array<{ kind: string; image?: { url?: string } }> | undefined
  )?.find((el) => el.kind === 'image' && el.image?.url)?.image?.url;

  return (
    <InviteLocaleProvider lang={lang} theme={theme}>
      {/* Preload the hero image so LCP fires early */}
      {heroImage && (
        // eslint-disable-next-line @next/next/no-head-element
        <link rel="preload" as="image" href={heroImage} />
      )}

      <PublicInvitationShell
        metadata={metadata as InvitationMetadata}
        hash={hash}
        appBaseUrl={APP_BASE_URL}
      />
    </InviteLocaleProvider>
  );
}

// Force dynamic rendering — invitation content changes; we do not want stale ISR pages.
export const dynamic = 'force-dynamic';
