import { notFound } from "next/navigation";

import { publishedCanonicalUrl } from "@/lib/sites/seo";
import { renderShareImage, siteLabelFromUrl } from "@/lib/sites/share-image";
import { getPublishedByHost } from "@/lib/tenant";

export const instant = false;

type RouteProps = {
  params: Promise<{ host: string }>;
};

/** Arte de compartilhamento do site publicado (domínio próprio ou subdomínio). */
export async function GET(request: Request, { params }: RouteProps) {
  const { host } = await params;
  const published = await getPublishedByHost(host);
  if (!published) {
    notFound();
  }
  return renderShareImage(published.document, {
    origin: new URL(request.url).origin,
    siteLabel: siteLabelFromUrl(publishedCanonicalUrl(published, "/")),
  });
}
