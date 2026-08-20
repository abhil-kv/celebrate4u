import { notFound } from "next/navigation";
import { getSiteBySlug } from "@/lib/services/sites.service";
import { labelsFor } from "@/lib/constants";
import RenderTemplate from "@/components/templates/RenderTemplate";
import PublicSiteChrome from "@/components/PublicSiteChrome";

// Read-heavy, write-once pages — cache aggressively (spec section 3.2.5).
// Revalidate hourly; a real deploy could also invalidate on publish.
export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const site = await getSiteBySlug(params.slug);
  if (!site) return {};
  const heroImage = site.items?.[0]?.imageUrl;
  return {
    title: `${site.meta.title || "A celebration"} — Let's Celebrate`,
    description: site.meta.venue || "You're invited — take a look.",
    openGraph: {
      title: site.meta.title || "A celebration",
      description: site.meta.venue || "You're invited — take a look.",
      images: heroImage ? [heroImage] : [],
    },
  };
}

export default async function PublicSitePage({ params }) {
  const site = await getSiteBySlug(params.slug);
  if (!site) notFound();

  const labels = labelsFor(site.eventType);
  const images = [...(site.items || [])].sort((a, b) => a.order - b.order);

  return (
    <div>
      <PublicSiteChrome slug={params.slug} />
      <RenderTemplate templateId={site.templateId} meta={site.meta} images={images} labels={labels} />
    </div>
  );
}
