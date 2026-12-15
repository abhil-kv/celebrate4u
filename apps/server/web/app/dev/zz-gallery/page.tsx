// TEMPORARY visual check; deleted after use.
import { getTemplate } from '@/templates';
import { TemplateRenderer } from '@/components/template';
import { setGalleryLayout } from '@/lib/editor/commands';

export default async function P({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const q = await searchParams;
  const entry = getTemplate(q.id ?? 'wedding-01');
  const d = entry.createDefaultMetadata('x');
  const g = d.sections.find((s) => s.type === 'gallery')!;
  const r = setGalleryLayout(g.id, q.layout ?? 'medium-150x150').run(d, {
    manifest: entry.manifest,
    defaults: d,
  });
  const m = r.ok ? r.metadata : d;
  const only = { ...m, sections: m.sections.filter((s) => s.type === 'gallery') };
  const dev = (q.device ?? 'desktop') as 'desktop' | 'mobile';
  return (
    <div style={{ width: dev === 'mobile' ? 390 : 1200, margin: '0 auto' }}>
      <TemplateRenderer
        metadata={only}
        mode={(q.mode ?? 'view') as 'view' | 'edit'}
        device={dev}
      />
    </div>
  );
}
