import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { TemplateViewer } from '@/components/dev/TemplateViewer';
import { isDevMode } from '@/lib/devMode';

export const metadata: Metadata = { title: 'Dev — Template', robots: 'noindex' };

interface PageProps {
  params: Promise<{ templateId: string }>;
}

export default async function TemplatePage({ params }: PageProps) {
  if (!isDevMode()) notFound();
  const { templateId } = await params;
  return <TemplateViewer templateId={templateId} />;
}
