import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { TemplatesGallery } from '@/components/dev/TemplatesGallery';
import { isDevMode } from '@/lib/devMode';

export const metadata: Metadata = { title: 'Dev — Templates', robots: 'noindex' };

export default function TemplatesPage() {
  if (!isDevMode()) notFound();
  return <TemplatesGallery />;
}
