import { notFound } from "next/navigation";

import { publishedCanonicalUrl } from "@/lib/sites/seo";
import { renderShareImage, siteLabelFromUrl } from "@/lib/sites/share-image";
import { getPublishedBySlug } from "@/lib/tenant";

export const instant = false;

type RouteProps = {
  params: Promise<{ slug: string }>;
};

/** Arte de compartilhamento do site publicado no endereço da plataforma. */
export async function GET(request: Request, { params }: RouteProps) {
  const { slug } = await params;
  const published = await getPublishedBySlug(slug);
  if (!published) {
    notFound();
  }
  return renderShareImage(published.document, {
    origin: new URL(request.url).origin,
    siteLabel: siteLabelFromUrl(publishedCanonicalUrl(published, "/")),
  });
}
