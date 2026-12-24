'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Device } from '@lets-celebrate/shared';
import { TemplateRenderer } from '@/components/template/TemplateRenderer';
import { getTemplate } from '@/templates';
import { useAdminTemplate } from '@/lib/adminAuth';

function deviceForWidth(width: number): Device {
  if (width < 768) return 'mobile';
  if (width < 1100) return 'tablet';
  return 'desktop';
}

/**
 * Dev-mode full-page view of a template, rendered like the public invitation page.
 * Metadata is rebuilt on every render (no memoisation) so Fast Refresh reflects edits to
 * the template's text / image / layout files immediately.
 */
export function TemplateViewer({ templateId }: { templateId: string }) {
  const [device, setDevice] = useState<Device>('desktop');
  const { data: adminTemplate } = useAdminTemplate(templateId);

  useEffect(() => {
    const update = () => setDevice(deviceForWidth(window.innerWidth));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  let entry;
  try {
    entry = getTemplate(templateId);
  } catch {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p>
          Unknown template <code>{templateId}</code>
        </p>
        <Link href="/templates" className="text-purple-600 hover:underline">
          ← All templates
        </Link>
      </main>
    );
  }

  return (
    <>
      <Link
        href="/templates"
        className="fixed start-2 top-2 z-[9999] rounded-full bg-black/60 px-3 py-1 text-xs text-white opacity-60 hover:opacity-100"
      >
        ← templates
      </Link>
      <TemplateRenderer
        metadata={
          adminTemplate?.metadata ?? entry.createDefaultMetadata(`dev-${templateId}`)
        }
        mode="view"
        device={device}
        fitToViewport
        style={{ maxWidth: '100%', width: '100%', margin: 0 }}
      />
    </>
  );
}
