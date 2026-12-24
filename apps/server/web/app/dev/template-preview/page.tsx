/**
 * /dev/template-preview — renders a single template with its default metadata.
 * Query params:
 *   id     — templateId (e.g. "wedding-01")
 *   device — "desktop" | "tablet" | "mobile" (default: "desktop")
 */

import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import mongoose from 'mongoose';
import { getTemplate } from '@/templates';
import { TemplateRenderer } from '@/components/template';
import { TemplateConfig } from '../../../../src/models/TemplateConfig';

export const metadata: Metadata = {
  title: 'Dev — Template Preview',
  robots: 'noindex',
};

interface PageProps {
  searchParams: Promise<{ id?: string; device?: string }>;
}

export default async function DevTemplatePreviewPage({ searchParams }: PageProps) {
  if (process.env.NODE_ENV === 'production') {
    redirect('/');
  }

  const params = await searchParams;
  const templateId = params.id ?? 'wedding-01';
  const device = (params.device ?? 'desktop') as 'desktop' | 'tablet' | 'mobile';

  let entry;
  try {
    entry = getTemplate(templateId);
  } catch {
    notFound();
  }

  let metadata_ = entry.createDefaultMetadata(`dev-draft-${templateId}`);

  try {
    if (mongoose.connection.readyState === 1) {
      const cfg = await TemplateConfig.findOne({ templateId }).lean();
      if (cfg?.defaultMetadata) {
        metadata_ = {
          ...metadata_,
          ...(cfg.defaultMetadata as Record<string, unknown>),
          theme:
            (cfg.defaultTheme as typeof metadata_.theme) ||
            (cfg.defaultMetadata as typeof metadata_).theme ||
            metadata_.theme,
        };
      } else if (cfg?.defaultTheme) {
        metadata_ = {
          ...metadata_,
          theme: cfg.defaultTheme as typeof metadata_.theme,
        };
      }
    }
  } catch {
    // Fall back to code default metadata if DB is not connected
  }

  const containerWidth =
    device === 'mobile' ? '390px' : device === 'tablet' ? '768px' : '1200px';

  return (
    <div
      style={{
        background: '#0a0a0a',
        minHeight: '100vh',
        padding: device === 'mobile' ? '0' : '2rem',
      }}
    >
      {/* Dev toolbar */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          background: 'rgba(0,0,0,0.85)',
          color: '#e5e7eb',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.5rem 1rem',
          fontSize: '0.8rem',
          zIndex: 9999,
          borderBottom: '1px solid #333',
          backdropFilter: 'blur(4px)',
        }}
      >
        <span style={{ fontWeight: 700, color: '#facc15' }}>[DEV]</span>
        <span>
          Template: <code style={{ color: '#86efac' }}>{templateId}</code>
        </span>
        <span>
          Device: <code style={{ color: '#93c5fd' }}>{device}</code>
        </span>
        <span>
          Width: <code style={{ color: '#c4b5fd' }}>{containerWidth}</code>
        </span>
        <a
          href={`/dev/template-preview?id=${templateId}&device=${device === 'desktop' ? 'mobile' : 'desktop'}`}
          style={{ color: '#60a5fa', marginLeft: 'auto' }}
        >
          Switch to {device === 'desktop' ? 'Mobile' : 'Desktop'}
        </a>
        <a href="/dev/templates" style={{ color: '#f9a8d4' }}>
          ← All templates
        </a>
      </div>

      {/* Template canvas */}
      <div style={{ paddingTop: '2.5rem' }}>
        <div
          style={{
            maxWidth: containerWidth,
            margin: '0 auto',
            boxShadow: '0 0 60px rgba(0,0,0,0.6)',
          }}
        >
          <TemplateRenderer metadata={metadata_} mode="view" device={device} />
        </div>
      </div>
    </div>
  );
}
