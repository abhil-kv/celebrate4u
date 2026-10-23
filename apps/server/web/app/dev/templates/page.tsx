/**
 * /dev/templates — visual preview route for checking all registered templates
 * with their default metadata in Desktop and Mobile viewports.
 *
 * This route is only available in development (NODE_ENV !== "production").
 * In production it redirects to the home page.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dev — Template Gallery',
  robots: 'noindex',
};

export default function DevTemplatesPage() {
  if (process.env.NODE_ENV === 'production') {
    redirect('/');
  }

  // Only the registered template IDs (Step 4: Wedding only)
  const templateIds = ['wedding-01', 'wedding-02'];

  return (
    <main
      style={{
        fontFamily: 'system-ui',
        padding: '2rem',
        background: '#111',
        minHeight: '100vh',
      }}
    >
      <h1 style={{ color: '#fff', marginBottom: '0.5rem', fontSize: '1.5rem' }}>
        Dev: Template Gallery
      </h1>
      <p style={{ color: '#aaa', marginBottom: '2rem', fontSize: '0.875rem' }}>
        Renders each registered template with its <code>createDefaultMetadata()</code>{' '}
        sample data. This page is only visible in development.
      </p>

      {templateIds.map((id) => (
        <section key={id} style={{ marginBottom: '3rem' }}>
          <h2 style={{ color: '#e5e7eb', marginBottom: '1rem' }}>
            <code
              style={{ background: '#222', padding: '0.2em 0.5em', borderRadius: '4px' }}
            >
              {id}
            </code>
          </h2>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <FrameLink templateId={id} device="desktop" />
            <FrameLink templateId={id} device="mobile" />
          </div>
        </section>
      ))}
    </main>
  );
}

function FrameLink({
  templateId,
  device,
}: {
  templateId: string;
  device: 'desktop' | 'mobile';
}) {
  const width = device === 'mobile' ? 390 : 1200;
  const label = device === 'mobile' ? `📱 Mobile (${width}px)` : `🖥 Desktop (${width}px)`;

  return (
    <div>
      <p style={{ color: '#9ca3af', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
        {label}
      </p>
      <Link
        href={`/dev/template-preview?id=${templateId}&device=${device}`}
        target="_blank"
        style={{
          display: 'inline-block',
          padding: '0.4em 0.9em',
          background: '#1d4ed8',
          color: '#fff',
          borderRadius: '4px',
          fontSize: '0.85rem',
          textDecoration: 'none',
        }}
      >
        Open preview ↗
      </Link>
    </div>
  );
}
